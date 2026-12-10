import json
import hashlib
import uuid

from collections import Counter
from backend.database import get_connection
from backend.batch_generator import verify_fairness


# ==========================================
# GENERATE UNIQUE BATCH ID
# ==========================================

def generate_batch_id():

    return f"GPB-{uuid.uuid4().hex.upper()}"


# ==========================================
# GENERATE QUESTION SIGNATURE
# ==========================================

def generate_question_signature(questions):

    question_ids = sorted(
        question["id"] for question in questions
    )

    signature_data = ",".join(
        str(question_id)
        for question_id in question_ids
    )

    return hashlib.sha256(
        signature_data.encode("utf-8")
    ).hexdigest()


# ==========================================
# VALIDATE GENERATED PAPER
# ==========================================

def validate_paper(paper):

    questions = paper["questions"]

    if len(questions) != 90:

        raise ValueError(
            "Each paper must contain 90 questions."
        )

    question_ids = [
        question["id"]
        for question in questions
    ]

    if len(set(question_ids)) != 90:

        raise ValueError(
            "Duplicate questions detected."
        )

    topic_counts = Counter(
        question["topic"]
        for question in questions
    )

    if topic_counts != Counter({
        topic: 9 for topic in range(1, 11)
    }):

        raise ValueError(
            "Invalid topic distribution."
        )

    setter_counts = Counter(
        question["setter_id"]
        for question in questions
    )

    if max(setter_counts.values()) > 6:

        raise ValueError(
            "Setter contribution limit exceeded."
        )

    if any(
        question["marks"] != 1
        for question in questions
    ):

        raise ValueError(
            "Each question must carry one mark."
        )

    return True


# ==========================================
# SAVE GENERATED EXAMINATION BATCH
# ==========================================

def save_exam_batch(
    batch_result,
    created_by,
    batch_name="Demo Examination Batch"
):

    papers = batch_result["papers"]

    total_papers = len(papers)

    if not 1 <= total_papers <= 500:

        raise ValueError(
            "Invalid batch size."
        )

    if batch_result["total_papers"] != total_papers:

        raise ValueError(
            "Batch paper count mismatch."
        )


    # VALIDATE ALL PAPERS

    signatures = set()

    for paper in papers:

        validate_paper(paper)

        signature = generate_question_signature(
            paper["questions"]
        )

        if signature in signatures:

            raise ValueError(
                "Duplicate examination paper detected."
            )

        signatures.add(signature)


    # RECHECK MATHEMATICAL FAIRNESS

    fairness = verify_fairness(papers)

    if not fairness["passed"]:

        raise ValueError(
            "Batch failed mathematical fairness verification."
        )


    batch_id = generate_batch_id()

    saved_papers = []

    conn = get_connection()

    try:

        with conn:

            # VERIFY AUTHORIZED SENDER

            sender = conn.execute("""
                SELECT id
                FROM users
                WHERE id = ?
                AND role = 'sender'
                AND is_active = 1
            """, (created_by,)).fetchone()

            if not sender:

                raise PermissionError(
                    "Only an active Sender can save papers."
                )


            # SAVE BATCH RECORD

            batch_cursor = conn.execute("""
                INSERT INTO exam_batches (
                    batch_id,
                    batch_name,
                    total_papers,
                    questions_per_paper,
                    fairness_passed,
                    fairness_results,
                    created_by
                )
                VALUES (?, ?, ?, ?, ?, ?, ?)
            """, (
                batch_id,
                batch_name,
                total_papers,
                90,
                int(fairness["passed"]),
                json.dumps(fairness["results"]),
                created_by
            ))

            database_batch_id = batch_cursor.lastrowid


            # SAVE EACH PAPER

            for paper_number, paper in enumerate(
                papers,
                start=1
            ):

                paper_id = (
                    f"{batch_id}-P{paper_number:04d}"
                )

                questions = paper["questions"]

                signature = generate_question_signature(
                    questions
                )

                total_marks = sum(
                    question["marks"]
                    for question in questions
                )


                paper_cursor = conn.execute("""
                    INSERT INTO exam_papers (
                        paper_id,
                        batch_id,
                        paper_number,
                        total_questions,
                        total_marks,
                        question_signature
                    )
                    VALUES (?, ?, ?, ?, ?, ?)
                """, (
                    paper_id,
                    database_batch_id,
                    paper_number,
                    len(questions),
                    total_marks,
                    signature
                ))

                database_paper_id = (
                    paper_cursor.lastrowid
                )


                # SAVE QUESTION MAPPINGS

                question_mappings = [

                    (
                        database_paper_id,
                        question["id"],
                        question_number
                    )

                    for question_number, question
                    in enumerate(questions, start=1)

                ]

                conn.executemany("""
                    INSERT INTO paper_questions (
                        paper_id,
                        question_id,
                        question_number
                    )
                    VALUES (?, ?, ?)
                """, question_mappings)


                # PREPARE PAPER SUMMARY

                saved_papers.append({

                    "paper_id": paper_id,

                    "paper_number": paper_number,

                    "total_questions": len(questions),

                    "total_marks": total_marks,

                    "topic_distribution": dict(
                        Counter(
                            question["topic"]
                            for question in questions
                        )
                    ),

                    "difficulty_distribution": dict(
                        Counter(
                            question["difficulty"]
                            for question in questions
                        )
                    ),

                    "maximum_setter_questions": max(
                        Counter(
                            question["setter_id"]
                            for question in questions
                        ).values()
                    ),

                    "centre_id": None,

                    "security_status": "pending"

                })


        # TRANSACTION SUCCESSFUL

        return {

            "status": "success",

            "message": "Examination batch saved successfully",

            "batch_id": batch_id,

            "batch_name": batch_name,

            "total_papers": total_papers,

            "unique_papers": len(signatures),

            "questions_per_paper": 90,

            "total_question_mappings": total_papers * 90,

            "fairness": fairness,

            "storage_status": "persisted",

            "security_status": "pending",

            "papers": saved_papers

        }

    finally:

        conn.close()
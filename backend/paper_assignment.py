import secrets

from backend.database import get_connection


# ==========================================
# AUTOMATIC EXAMINATION PAPER ASSIGNMENT
# TEAM: THE MAVERICKS
# ==========================================

TOTAL_CENTRES = 500


def assign_papers_to_centres(batch_id, assigned_by):

    conn = get_connection()

    try:

        # START ATOMIC TRANSACTION

        conn.execute("BEGIN IMMEDIATE")


        # VERIFY SENDER

        sender = conn.execute(
            """
            SELECT id
            FROM users
            WHERE id = ?
            AND role = 'sender'
            AND is_active = 1
            """,
            (assigned_by,)
        ).fetchone()

        if not sender:

            raise PermissionError(
                "Only an authorized sender can assign papers."
            )


        # VERIFY EXAMINATION BATCH

        batch = conn.execute(
            """
            SELECT
                id,
                batch_id,
                total_papers,
                fairness_passed
            FROM exam_batches
            WHERE batch_id = ?
            """,
            (batch_id,)
        ).fetchone()

        if not batch:

            raise LookupError(
                "Examination batch not found."
            )

        if not batch["fairness_passed"]:

            raise ValueError(
                "Batch has not passed fairness verification."
            )

        if batch["total_papers"] != TOTAL_CENTRES:

            raise ValueError(
                "Exactly 500 papers are required."
            )


        # CHECK EXISTING ASSIGNMENTS

        existing_count = conn.execute(
            """
            SELECT COUNT(*)
            FROM paper_assignments
            WHERE batch_id = ?
            """,
            (batch["id"],)
        ).fetchone()[0]

        if existing_count == TOTAL_CENTRES:

            conn.commit()

            return {
                "status": "success",
                "message": "Batch is already assigned.",
                "batch_id": batch_id,
                "assigned_centres": existing_count,
                "assignment_status": "already_assigned",
                "security_status": "pending"
            }

        if existing_count > 0:

            raise ValueError(
                "Partial assignments detected. "
                "Manual review is required."
            )


        # RETRIEVE GENERATED PAPERS

        papers = conn.execute(
            """
            SELECT
                id,
                paper_id,
                question_signature
            FROM exam_papers
            WHERE batch_id = ?
            ORDER BY paper_number
            """,
            (batch["id"],)
        ).fetchall()

        if len(papers) != TOTAL_CENTRES:

            raise ValueError(
                "Batch must contain exactly 500 stored papers."
            )


        # VERIFY PAPER UNIQUENESS

        signatures = {
            paper["question_signature"]
            for paper in papers
        }

        if len(signatures) != TOTAL_CENTRES:

            raise ValueError(
                "Duplicate examination papers detected."
            )


        # RETRIEVE ACTIVE EXAMINATION CENTRES

        centres = conn.execute(
            """
            SELECT
                id,
                centre_id,
                centre_name
            FROM exam_centres
            WHERE is_active = 1
            ORDER BY centre_id
            """
        ).fetchall()

        if len(centres) != TOTAL_CENTRES:

            raise ValueError(
                "Exactly 500 active examination centres "
                "are required for automatic assignment."
            )


        # RANDOMIZE PAPER ASSIGNMENT

        papers = list(papers)

        secrets.SystemRandom().shuffle(papers)


        # ASSIGN ONE UNIQUE PAPER PER CENTRE

        assignments = []

        for centre, paper in zip(centres, papers):

            conn.execute(
                """
                INSERT INTO paper_assignments (
                    batch_id,
                    paper_id,
                    centre_id,
                    assigned_by
                )
                VALUES (?, ?, ?, ?)
                """,
                (
                    batch["id"],
                    paper["id"],
                    centre["id"],
                    assigned_by
                )
            )

            assignments.append({
                "centre_id": centre["centre_id"],
                "centre_name": centre["centre_name"],
                "paper_id": paper["paper_id"],
                "assignment_status": "assigned",
                "security_status": "pending"
            })


        # VERIFY FINAL ASSIGNMENT COUNTS

        verification = conn.execute(
            """
            SELECT
                COUNT(*) AS total_assignments,
                COUNT(DISTINCT paper_id) AS unique_papers,
                COUNT(DISTINCT centre_id) AS unique_centres
            FROM paper_assignments
            WHERE batch_id = ?
            """,
            (batch["id"],)
        ).fetchone()

        if (
            verification["total_assignments"] != TOTAL_CENTRES
            or verification["unique_papers"] != TOTAL_CENTRES
            or verification["unique_centres"] != TOTAL_CENTRES
        ):

            raise ValueError(
                "Assignment verification failed."
            )


        # SAVE ALL ASSIGNMENTS

        conn.commit()


        return {

            "status": "success",

            "message": (
                "500 unique examination papers "
                "assigned successfully."
            ),

            "batch_id": batch_id,

            "total_papers": len(papers),

            "assigned_centres": len(assignments),

            "unique_papers": verification["unique_papers"],

            "unique_centres": verification["unique_centres"],

            "assignment_status": "completed",

            "security_status": "pending",

            "assignments": assignments

        }


    except Exception:

        # PREVENT PARTIAL ASSIGNMENTS

        conn.rollback()

        raise


    finally:

        conn.close()
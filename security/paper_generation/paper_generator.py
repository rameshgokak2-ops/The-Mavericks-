
import csv
import random
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent

QUESTION_FILE = BASE_DIR / "data" / "questions.csv"
OUTPUT_FILE = BASE_DIR / "data" / "generated_paper.csv"


def generate_paper():

    # Check whether the question bank exists
    if not QUESTION_FILE.exists():
        return {
            "success": False,
            "message": "Question bank not found."
        }

    # Read questions
    try:
        with open(QUESTION_FILE, "r", encoding="utf-8") as file:
            questions = list(csv.DictReader(file))

    except Exception as error:
        return {
            "success": False,
            "message": f"Unable to read question bank: {error}"
        }

    # Validate question count
    if len(questions) != 3000:
        return {
            "success": False,
            "message": f"Expected 3000 questions, found {len(questions)}."
        }

    # Validate required columns
    required_columns = {
        "question_id",
        "topic",
        "question",
        "answer",
        "difficulty",
        "setter_id"
    }

    if not questions or not required_columns.issubset(questions[0].keys()):
        return {
            "success": False,
            "message": "Question bank is missing required columns."
        }

    # Validate topics and setters
    topics = sorted(set(q["topic"] for q in questions))
    setters = set(q["setter_id"] for q in questions)

    if len(topics) != 10:
        return {
            "success": False,
            "message": "Question bank must contain exactly 10 topics."
        }

    if len(setters) != 40:
        return {
            "success": False,
            "message": "Question bank must contain exactly 40 setters."
        }

    # Shuffle all questions
    random.shuffle(questions)

    # Create output directory
    OUTPUT_FILE.parent.mkdir(parents=True, exist_ok=True)

    # Generate question paper
    try:
        with open(
            OUTPUT_FILE,
            "w",
            newline="",
            encoding="utf-8"
        ) as file:

            writer = csv.DictWriter(
                file,
                fieldnames=questions[0].keys()
            )

            writer.writeheader()
            writer.writerows(questions)

    except Exception as error:
        return {
            "success": False,
            "message": f"Paper generation failed: {error}"
        }

    return {
        "success": True,
        "message": "All 3000 questions generated successfully!",
        "total_questions": len(questions),
        "total_topics": len(topics),
        "total_setters": len(setters),
        "output_file": str(OUTPUT_FILE)
    }

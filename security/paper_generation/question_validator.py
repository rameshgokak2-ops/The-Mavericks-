
import csv
from collections import Counter
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
QUESTION_FILE = BASE_DIR / "data" / "questions.csv"

REQUIRED_FIELDS = [
    "question_id",
    "topic",
    "question",
    "answer",
    "difficulty",
    "setter_id"
]


def validate_question_bank():
    if not QUESTION_FILE.exists():
        print("Question bank file not found.")
        return

    with open(QUESTION_FILE, "r", encoding="utf-8") as file:
        reader = csv.DictReader(file)

        if reader.fieldnames != REQUIRED_FIELDS:
            print("Invalid CSV headers.")
            return

        questions = list(reader)

    errors = []

    if len(questions) != 3000:
        errors.append("Question bank must contain 3000 questions.")

    topics = Counter(q["topic"].strip() for q in questions)
    setters = Counter(q["setter_id"].strip() for q in questions)

    if len(topics) != 10:
        errors.append("Exactly 10 topics are required.")

    if len(setters) != 40:
        errors.append("Exactly 40 setters are required.")

    for setter, count in setters.items():
        if count != 75:
            errors.append(f"{setter} must have 75 questions.")

    for index, question in enumerate(questions, start=2):
        for field in REQUIRED_FIELDS:
            if not question[field].strip():
                errors.append(f"Missing {field} at CSV row {index}.")

    question_ids = [q["question_id"] for q in questions]

    if len(question_ids) != len(set(question_ids)):
        errors.append("Duplicate question IDs found.")

    if errors:
        print("\nQuestion Bank Validation Failed!")
        for error in errors:
            print("-", error)
    else:
        print("Question Bank Validation Successful!")
        print("Total Questions:", len(questions))
        print("Total Topics:", len(topics))
        print("Total Setters:", len(setters))


if __name__ == "__main__":
    validate_question_bank()

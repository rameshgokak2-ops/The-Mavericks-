
import csv
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
PAPER_FILE = BASE_DIR / "data" / "generated_paper.csv"


def preview_paper():
    if not PAPER_FILE.exists():
        print("Generated paper not found.")
        return

    with open(PAPER_FILE, "r", encoding="utf-8") as file:
        questions = list(csv.DictReader(file))

    print("\n===== GHOST PAPER PREVIEW =====")

    for number, question in enumerate(questions, start=1):
        print(f"\n{number}. {question['question']}")

    print("\nTotal Questions:", len(questions))


if __name__ == "__main__":
    preview_paper()

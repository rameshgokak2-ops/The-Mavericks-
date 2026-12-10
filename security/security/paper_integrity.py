
import hashlib
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"

PAPER_FILE = DATA_DIR / "generated_paper.csv"
HASH_FILE = DATA_DIR / "paper_hash.txt"


def generate_hash():
    DATA_DIR.mkdir(parents=True, exist_ok=True)

    if not PAPER_FILE.exists():
        return "Generated paper not found."

    try:
        paper_hash = hashlib.sha256(
            PAPER_FILE.read_bytes()
        ).hexdigest()

        HASH_FILE.write_text(
            paper_hash,
            encoding="utf-8"
        )

        return "Original paper hash saved successfully."

    except OSError as error:
        return f"Hash generation failed: {error}"


def verify_paper():
    if not PAPER_FILE.exists():
        return "Generated paper not found."

    if not HASH_FILE.exists():
        return "Original paper hash not found."

    try:
        current_hash = hashlib.sha256(
            PAPER_FILE.read_bytes()
        ).hexdigest()

        original_hash = HASH_FILE.read_text(
            encoding="utf-8"
        ).strip()

        if current_hash == original_hash:
            return "Paper is authentic. No changes detected."

        return "WARNING! Paper has been modified."

    except OSError as error:
        return f"Paper verification failed: {error}"


if __name__ == "__main__":
    print("\n===== GHOST PAPER TAMPER DETECTION =====")

    choice = input(
        "1. Save Original Hash\n"
        "2. Verify Paper\n"
        "Enter choice: "
    )

    if choice == "1":
        print(generate_hash())

    elif choice == "2":
        print(verify_paper())

    else:
        print("Invalid choice.")

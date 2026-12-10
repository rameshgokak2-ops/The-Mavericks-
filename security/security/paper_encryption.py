

from pathlib import Path
from cryptography.fernet import Fernet, InvalidToken

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"

PAPER_FILE = DATA_DIR / "generated_paper.csv"
ENCRYPTED_FILE = DATA_DIR / "encrypted_paper.bin"
KEY_FILE = DATA_DIR / "paper.key"


def generate_key():
    DATA_DIR.mkdir(parents=True, exist_ok=True)

    key = Fernet.generate_key()
    KEY_FILE.write_bytes(key)

    return key


def encrypt_paper():
    DATA_DIR.mkdir(parents=True, exist_ok=True)

    if not PAPER_FILE.exists():
        return "Generated paper not found."

    try:
        if KEY_FILE.exists():
            key = KEY_FILE.read_bytes()
        else:
            key = generate_key()

        cipher = Fernet(key)

        paper_data = PAPER_FILE.read_bytes()
        encrypted_data = cipher.encrypt(paper_data)

        ENCRYPTED_FILE.write_bytes(encrypted_data)

        return "Paper encrypted successfully."

    except (OSError, ValueError, InvalidToken) as error:
        return f"Paper encryption failed: {error}"

    except Exception as error:
        return f"Unexpected encryption error: {error}"


if __name__ == "__main__":
    print(encrypt_paper())

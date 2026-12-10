
import json
import hashlib
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
LOG_FILE = BASE_DIR / "data" / "audit_log.json"
HASH_FILE = BASE_DIR / "data" / "audit_log_hash.txt"


def calculate_hash(data):
    content = json.dumps(
        data,
        sort_keys=True
    ).encode("utf-8")

    return hashlib.sha256(content).hexdigest()


def save_audit_hash():

    if not LOG_FILE.exists():
        print("Audit log not found.")
        return

    logs = json.loads(LOG_FILE.read_text(encoding="utf-8"))

    hash_value = calculate_hash(logs)

    HASH_FILE.write_text(hash_value, encoding="utf-8")

    print("Audit log hash saved successfully.")


def verify_audit_log():

    if not LOG_FILE.exists() or not HASH_FILE.exists():
        print("Audit log or hash file not found.")
        return False

    logs = json.loads(LOG_FILE.read_text(encoding="utf-8"))

    original_hash = HASH_FILE.read_text(
        encoding="utf-8"
    ).strip()

    current_hash = calculate_hash(logs)

    if current_hash == original_hash:
        print("Audit log is authentic. No changes detected.")
        return True

    print("WARNING! Audit log has been modified.")
    return False


if __name__ == "__main__":
    save_audit_hash()
    verify_audit_log()

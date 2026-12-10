
import json
import hashlib
import shutil
from datetime import datetime
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"

LOG_FILE = DATA_DIR / "audit_log.json"
LEGACY_FILE = DATA_DIR / "audit_log_legacy.json"


def calculate_hash(data):
    content = json.dumps(
        data,
        sort_keys=True,
        separators=(",", ":")
    ).encode("utf-8")

    return hashlib.sha256(content).hexdigest()


def verify_chain(logs):
    previous_hash = "GENESIS"

    for record in logs:

        if record.get("previous_hash") != previous_hash:
            return False

        if "record_hash" not in record:
            return False

        record_data = {
            key: value
            for key, value in record.items()
            if key != "record_hash"
        }

        expected_hash = calculate_hash(record_data)

        if record["record_hash"] != expected_hash:
            return False

        previous_hash = record["record_hash"]

    return True


def load_logs():
    if not LOG_FILE.exists():
        return []

    with open(LOG_FILE, "r", encoding="utf-8") as file:
        logs = json.load(file)

    if not isinstance(logs, list):
        raise ValueError("Invalid audit log format.")

    return logs


def save_logs(logs):
    DATA_DIR.mkdir(parents=True, exist_ok=True)

    with open(LOG_FILE, "w", encoding="utf-8") as file:
        json.dump(logs, file, indent=4)


def migrate_old_logs(logs):

    if not LEGACY_FILE.exists():
        shutil.copy2(LOG_FILE, LEGACY_FILE)

    legacy_bytes = LEGACY_FILE.read_bytes()
    legacy_hash = hashlib.sha256(legacy_bytes).hexdigest()

    print("Old audit records preserved.")
    print("Historical integrity is unverified.")

    logs = []

    migration_record = {
        "timestamp": datetime.now().isoformat(),
        "activity": "Legacy Audit Migration",
        "device_id": "SYSTEM",
        "status": (
            f"Preserved {len(json.loads(legacy_bytes))} old records. "
            f"Historical records are unverified. "
            f"Legacy SHA256: {legacy_hash}"
        ),
        "previous_hash": "GENESIS"
    }

    migration_record["record_hash"] = calculate_hash(
        migration_record
    )

    logs.append(migration_record)

    save_logs(logs)

    return logs


def record_activity(activity, device_id, status):

    logs = load_logs()

    if logs and "record_hash" not in logs[0]:
        logs = migrate_old_logs(logs)

    if not verify_chain(logs):
        raise ValueError(
            "Audit integrity failed. Activity was not recorded."
        )

    previous_hash = (
        logs[-1]["record_hash"] if logs else "GENESIS"
    )

    new_record = {
        "timestamp": datetime.now().isoformat(),
        "activity": str(activity),
        "device_id": str(device_id),
        "status": str(status),
        "previous_hash": previous_hash
    }

    new_record["record_hash"] = calculate_hash(new_record)

    logs.append(new_record)

    save_logs(logs)

    return new_record


def get_audit_logs():

    logs = load_logs()

    # Migrate old records that do not contain hash information.
    if logs and "record_hash" not in logs[0]:

        logs = migrate_old_logs(logs)

    if not verify_chain(logs):
        raise ValueError(
            "WARNING! Audit log has been modified."
        )

    return logs


def view_audit_log():

    logs = get_audit_logs()

    if not logs:
        return "No activities recorded."

    print("Hash-chain verification successful.")

    for record in logs:
        print("\n-------------------------")
        print("Time:", record["timestamp"])
        print("Activity:", record["activity"])
        print("Device:", record["device_id"])
        print("Status:", record["status"])

    if LEGACY_FILE.exists():
        print("\nOld audit records are preserved separately.")
        print("File: data/audit_log_legacy.json")
        print("Historical integrity: Unverified")

    return logs


if __name__ == "__main__":

    print("\n===== GHOST PAPER AUDIT LOG =====")

    try:
        view_audit_log()

    except (ValueError, json.JSONDecodeError, OSError) as error:
        print("ERROR:", error)


import json
from datetime import datetime
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
STATUS_FILE = DATA_DIR / "transfer_status.json"


def get_transfer_records():
    if not STATUS_FILE.exists():
        return []

    try:
        with open(STATUS_FILE, "r", encoding="utf-8") as file:
            records = json.load(file)

        return records if isinstance(records, list) else []

    except (json.JSONDecodeError, OSError):
        return []


def update_transfer_status(device_id, status):
    DATA_DIR.mkdir(parents=True, exist_ok=True)

    records = get_transfer_records()

    records.append({
        "device_id": str(device_id),
        "status": str(status),
        "time": datetime.now().isoformat()
    })

    try:
        with open(STATUS_FILE, "w", encoding="utf-8") as file:
            json.dump(records, file, indent=4)

        return "Transfer status updated successfully."

    except OSError as error:
        return f"Unable to update transfer status: {error}"


def view_transfer_status():
    records = get_transfer_records()

    if not records:
        return "No transfer records found."

    return records


if __name__ == "__main__":
    print("\n===== GHOST PAPER TRANSFER STATUS =====")

    records = view_transfer_status()

    if isinstance(records, list):
        for record in records:
            print(record)
    else:
        print(records)

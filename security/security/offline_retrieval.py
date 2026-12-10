
from pathlib import Path

try:
    from .device_access import check_device_access
    from .audit_log import record_activity
except ImportError:
    from device_access import check_device_access
    from audit_log import record_activity


BASE_DIR = Path(__file__).resolve().parent.parent
TRANSFER_FOLDER = BASE_DIR / "data" / "device_transfers"


def retrieve_offline_paper(device_id):

    device_id = str(device_id).strip()

    if not device_id:
        return "Invalid device ID."

    if not check_device_access(device_id):
        result = "Access denied: Unauthorized device."

    else:
        paper_path = (
            TRANSFER_FOLDER / device_id / "encrypted_paper.bin"
        )

        if not paper_path.exists():
            result = "No downloaded paper found for this device."

        else:
            result = "Encrypted paper is available for offline retrieval."

    record_activity(
        "Offline Retrieval",
        device_id,
        result
    )

    return result


if __name__ == "__main__":

    device_id = input("Enter registered device ID: ")

    print(retrieve_offline_paper(device_id))

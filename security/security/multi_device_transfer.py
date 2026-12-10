
from pathlib import Path

try:
    from .device_registry import get_registered_devices
    from .transfer_status import update_transfer_status
except ImportError:
    from device_registry import get_registered_devices
    from transfer_status import update_transfer_status


BASE_DIR = Path(__file__).resolve().parent.parent

ENCRYPTED_FILE = BASE_DIR / "data" / "encrypted_paper.bin"
TRANSFER_FOLDER = BASE_DIR / "data" / "device_transfers"


def distribute_paper():

    if not ENCRYPTED_FILE.exists():
        return "Encrypted paper not found."

    devices = get_registered_devices()

    authorized_devices = [
        device for device in devices
        if device.get("authorized", False)
    ]

    if not authorized_devices:
        return "No authorized devices found."

    TRANSFER_FOLDER.mkdir(parents=True, exist_ok=True)

    paper_data = ENCRYPTED_FILE.read_bytes()

    results = []

    for device in authorized_devices:

        device_id = str(device.get("device_id", "")).strip()

        if not device_id:
            continue

        try:
            device_folder = TRANSFER_FOLDER / device_id
            device_folder.mkdir(parents=True, exist_ok=True)

            destination = device_folder / "encrypted_paper.bin"
            destination.write_bytes(paper_data)

            update_transfer_status(
                device_id,
                "Prepared locally"
            )

            results.append(
                f"{device_id}: Paper prepared successfully."
            )

        except OSError:
            update_transfer_status(
                device_id,
                "Failed"
            )

            results.append(
                f"{device_id}: Preparation failed."
            )

    return "\n".join(results) if results else "No devices were processed."


if __name__ == "__main__":
    print(distribute_paper())

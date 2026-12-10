
import json
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
DEVICE_FILE = DATA_DIR / "registered_devices.json"


def get_registered_devices():
    DATA_DIR.mkdir(parents=True, exist_ok=True)

    if not DEVICE_FILE.exists():
        return []

    try:
        with open(DEVICE_FILE, "r", encoding="utf-8") as file:
            devices = json.load(file)

        if not isinstance(devices, list):
            return []

        return devices

    except (json.JSONDecodeError, OSError):
        return []


def get_devices():
    return get_registered_devices()


def view_devices():
    return get_registered_devices()


def save_devices(devices):
    DATA_DIR.mkdir(parents=True, exist_ok=True)

    with open(DEVICE_FILE, "w", encoding="utf-8") as file:
        json.dump(devices, file, indent=4)


def register_device(device_id, device_name, device_type):
    device_id = str(device_id).strip()
    device_name = str(device_name).strip()
    device_type = str(device_type).strip()

    if not device_id or not device_name or not device_type:
        return "All device details are required."

    devices = get_registered_devices()

    for device in devices:
        if device.get("device_id") == device_id:
            return "Device is already registered."

    devices.append({
        "device_id": device_id,
        "device_name": device_name,
        "device_type": device_type,
        "authorized": True,
        "is_primary": False
    })

    save_devices(devices)

    return "Device registered successfully."


def set_primary_device(device_id):
    device_id = str(device_id).strip()
    devices = get_registered_devices()

    target = None

    for device in devices:
        if device.get("device_id") == device_id:
            target = device
            break

    if target is None:
        return "Device is not registered."

    if not target.get("authorized", False):
        return "Unauthorized device cannot become primary."

    for device in devices:
        device["is_primary"] = False

    target["is_primary"] = True

    save_devices(devices)

    return "Primary device selected successfully."


def check_primary_device(device_id):
    devices = get_registered_devices()

    for device in devices:
        if device.get("device_id") == str(device_id).strip():
            return (
                device.get("authorized", False)
                and device.get("is_primary", False)
            )

    return False


def get_primary_device():
    devices = get_registered_devices()

    for device in devices:
        if device.get("is_primary", False):
            return device

    return None


def check_device_authorization(device_id):
    devices = get_registered_devices()

    for device in devices:
        if device.get("device_id") == str(device_id).strip():
            return device.get("authorized", False)

    return False


if __name__ == "__main__":
    print("\n===== GHOST PAPER PRIMARY DEVICE =====")

    device_id = input("Enter Primary Device ID: ")

    print(set_primary_device(device_id))

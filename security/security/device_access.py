
try:
    from .device_registry import get_registered_devices
except ImportError:
    from device_registry import get_registered_devices


def check_device_access(device_id):
    devices = get_registered_devices()

    for device in devices:
        if device.get("device_id") == str(device_id).strip():
            return device.get("authorized", False)

    return False


def check_primary_access(device_id):
    devices = get_registered_devices()

    for device in devices:
        if device.get("device_id") == str(device_id).strip():
            return (
                device.get("authorized", False)
                and device.get("is_primary", False)
            )

    return False

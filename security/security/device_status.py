
try:
    from .device_registry import get_registered_devices
except ImportError:
    from device_registry import get_registered_devices


def check_device_status(device_id):
    devices = get_registered_devices()

    for device in devices:
        if device.get("device_id") == str(device_id).strip():

            if device.get("authorized", False):
                return "Device is registered and authorized."

            return "Device is not authorized."

    return "Device is not registered."

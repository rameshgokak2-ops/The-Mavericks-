
try:
    from .device_registry import get_registered_devices, save_devices
except ImportError:
    from device_registry import get_registered_devices, save_devices


VALID_TRUSTEES = {"T1", "T2", "T3", "T4", "T5"}


def recover_device(primary_id, backup_id, trustee_approvals):

    primary_id = str(primary_id).strip()
    backup_id = str(backup_id).strip()

    approvals = {
        str(trustee).strip()
        for trustee in trustee_approvals
    }

    if not approvals.issubset(VALID_TRUSTEES):
        return "Recovery denied: Invalid trustee ID."

    if len(approvals) < 3:
        return "Recovery denied: Three trustee approvals required."

    if primary_id == backup_id:
        return "Primary and backup devices cannot be the same."

    devices = get_registered_devices()

    primary = None
    backup = None

    for device in devices:
        if device.get("device_id") == primary_id:
            primary = device

        if device.get("device_id") == backup_id:
            backup = device

    if primary is None or backup is None:
        return "Primary or backup device not found."

    if not backup.get("authorized", False):
        return "Backup device is not authorized."

    primary["authorized"] = False
    primary["is_primary"] = False

    backup["authorized"] = True
    backup["is_primary"] = True

    save_devices(devices)

    return "Recovery successful. Backup device is now the primary device."

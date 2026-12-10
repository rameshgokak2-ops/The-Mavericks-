
try:
    from .device_access import check_device_access
except ImportError:
    from device_access import check_device_access


def verify_paper_access(device_id, biometric_verified, trustee_approved):

    if not isinstance(device_id, str) or not device_id.strip():
        return "Access denied: Invalid device ID."

    if not check_device_access(device_id):
        return "Access denied: Unauthorized device."

    if not biometric_verified:
        return "Access denied: Authentication failed."

    if not trustee_approved:
        return "Access denied: Trustee approval missing."

    return "Access granted: Paper can be accessed."

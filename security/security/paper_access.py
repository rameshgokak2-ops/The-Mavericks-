
from datetime import datetime

try:
    from .zero_trust import verify_paper_access
    from .time_release import check_release_time
    from .paper_encryption import ENCRYPTED_FILE
    from .audit_log import record_activity
except ImportError:
    from zero_trust import verify_paper_access
    from time_release import check_release_time
    from paper_encryption import ENCRYPTED_FILE
    from audit_log import record_activity


RELEASE_TIME = datetime(2026, 12, 10, 20, 30)


def access_paper(device_id, biometric_verified, trustee_approved):

    device_id = str(device_id).strip()

    if not device_id:
        result = "Access denied: Invalid device ID."

    elif not ENCRYPTED_FILE.exists():
        result = "Encrypted paper not found."

    elif not check_release_time(RELEASE_TIME):
        result = "Access denied: Release time has not arrived."

    else:
        result = verify_paper_access(
            device_id,
            biometric_verified,
            trustee_approved
        )

    record_activity(
        "Paper Access",
        device_id or "UNKNOWN",
        result
    )

    return result


if __name__ == "__main__":

    print("\n===== GHOST PAPER PAPER ACCESS =====")

    device_id = input("Enter Device ID: ")

    biometric = input(
        "Was biometric verification successful? (yes/no): "
    ).strip().lower() == "yes"

    trustee = input(
        "Is trustee approval received? (yes/no): "
    ).strip().lower() == "yes"

    print("\n", access_paper(device_id, biometric, trustee))

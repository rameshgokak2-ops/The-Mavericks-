
from datetime import datetime

try:
    from .paper_encryption import ENCRYPTED_FILE
    from .time_release import check_release_time, get_current_time
    from .audit_log import record_activity
except ImportError:
    from paper_encryption import ENCRYPTED_FILE
    from time_release import check_release_time, get_current_time
    from audit_log import record_activity


# Examination release schedule
RELEASE_TIME = datetime(2026, 12, 10, 20, 30)


def release_paper():

    current_time = get_current_time()

    print("\n===== GHOST PAPER RELEASE SYSTEM =====")
    print("Current Time:", current_time.strftime("%d-%m-%Y %H:%M:%S"))
    print("Scheduled Release:", RELEASE_TIME)

    if not ENCRYPTED_FILE.exists():
        result = "Encrypted paper not found."

    elif not check_release_time(RELEASE_TIME):
        result = "Paper release is not allowed yet."

    else:
        result = "Paper release approved. Encrypted paper is ready."

    record_activity(
        "Paper Release",
        "SYSTEM",
        result
    )

    return result


if __name__ == "__main__":
    print("\nResult:", release_paper())

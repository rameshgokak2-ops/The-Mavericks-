
from datetime import datetime


def get_current_time():
    return datetime.now()


def check_release_time(release_time):

    if not isinstance(release_time, datetime):
        return False

    current_time = get_current_time()

    return current_time >= release_time


def release_status(release_time):

    if not isinstance(release_time, datetime):
        return "Invalid release time."

    if check_release_time(release_time):
        return "Paper release is allowed."

    return "Paper release is not allowed yet."


if __name__ == "__main__":

    current_time = get_current_time()

    print("\n===== GHOST PAPER TIME CHECK =====")
    print("Current Date:", current_time.strftime("%d-%m-%Y"))
    print("Current Time:", current_time.strftime("%H:%M:%S"))

    release_time = datetime(2026, 12, 10, 20, 30)

    print(release_status(release_time))

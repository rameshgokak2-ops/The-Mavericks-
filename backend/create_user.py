from getpass import getpass

from backend.database import (
    get_connection,
    initialize_database
)
from backend.auth import hash_password


def create_user():
    initialize_database()

    print("\nGHOST PAPER - Create User")
    print("-------------------------")

    username = input("Username: ").strip()
    full_name = input("Full name: ").strip()

    print("\nAvailable roles:")
    print("1. Sender")
    print("2. Receiver")
    print("3. Trustee")

    roles = {
        "1": "sender",
        "2": "receiver",
        "3": "trustee"
    }

    role = roles.get(input("Select role: ").strip())

    if not role:
        print("Invalid role.")
        return

    if not username or not full_name:
        print("Username and full name are required.")
        return

    password = getpass("Password: ")
    confirm_password = getpass("Confirm password: ")

    if len(password) < 12:
        print("Password must contain at least 12 characters.")
        return

    if password != confirm_password:
        print("Passwords do not match.")
        return

    conn = get_connection()

    try:
        existing_user = conn.execute(
            "SELECT id FROM users WHERE username = ?",
            (username,)
        ).fetchone()

        if existing_user:
            print("Username already exists.")
            return

        conn.execute("""
            INSERT INTO users
            (username, password_hash, full_name, role)
            VALUES (?, ?, ?, ?)
        """, (
            username,
            hash_password(password),
            full_name,
            role
        ))

        conn.commit()

        print("\nUser created successfully!")
        print(f"Username: {username}")
        print(f"Role: {role}")

    finally:
        conn.close()


if __name__ == "__main__":
    create_user()
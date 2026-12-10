from backend.database import get_connection


# ==========================================
# RECEIVER-CENTRE ACCOUNT MAPPING
# TEAM: THE MAVERICKS
# ==========================================

def map_receiver(username, centre_code):

    conn = get_connection()

    try:

        conn.execute("BEGIN IMMEDIATE")

        # VERIFY RECEIVER ACCOUNT

        user = conn.execute(
            """
            SELECT id, username
            FROM users
            WHERE username = ?
            AND role = 'receiver'
            AND is_active = 1
            """,
            (username,)
        ).fetchone()

        if not user:

            raise ValueError(
                "Active receiver account not found."
            )


        # VERIFY EXAMINATION CENTRE

        centre = conn.execute(
            """
            SELECT id, centre_id, centre_name
            FROM exam_centres
            WHERE centre_id = ?
            AND is_active = 1
            """,
            (centre_code,)
        ).fetchone()

        if not centre:

            raise ValueError(
                "Active examination centre not found."
            )


        # CHECK EXISTING MAPPING

        existing = conn.execute(
            """
            SELECT centre_id
            FROM receiver_centres
            WHERE user_id = ?
            """,
            (user["id"],)
        ).fetchone()

        if existing:

            if existing["centre_id"] != centre["id"]:

                raise ValueError(
                    "Receiver is already mapped to another centre."
                )

        else:

            conn.execute(
                """
                INSERT INTO receiver_centres (
                    user_id,
                    centre_id
                )
                VALUES (?, ?)
                """,
                (user["id"], centre["id"])
            )

        conn.commit()

        print("\nGHOST PAPER - RECEIVER MAPPING")
        print("=" * 45)

        print(f"Username: {user['username']}")
        print("Role: Receiver")
        print(f"Centre ID: {centre['centre_id']}")
        print(f"Centre Name: {centre['centre_name']}")

        print("=" * 45)
        print("Receiver mapping successful.")

    except Exception:

        conn.rollback()

        raise

    finally:

        conn.close()


if __name__ == "__main__":

    map_receiver(
        username="receiver01",
        centre_code="CTR-0001"
    )
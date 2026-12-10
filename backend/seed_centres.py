from backend.database import get_connection


# ==========================================
# EXAMINATION CENTRE SEEDING
# TEAM: THE MAVERICKS
# ==========================================

TOTAL_CENTRES = 500


def seed_centres():

    conn = get_connection()

    try:

        centres = []

        for number in range(1, TOTAL_CENTRES + 1):

            centre_id = f"CTR-{number:04d}"

            centre_name = f"Demo Examination Centre {number:03d}"

            location = f"Demo Zone {((number - 1) % 10) + 1}"

            centres.append((
                centre_id,
                centre_name,
                location
            ))

        with conn:

            conn.executemany(
                """
                INSERT INTO exam_centres (
                    centre_id,
                    centre_name,
                    location
                )
                VALUES (?, ?, ?)
                ON CONFLICT(centre_id) DO NOTHING
                """,
                centres
            )

        total = conn.execute(
            "SELECT COUNT(*) FROM exam_centres"
        ).fetchone()[0]

        active = conn.execute(
            """
            SELECT COUNT(*)
            FROM exam_centres
            WHERE is_active = 1
            """
        ).fetchone()[0]

        print("\nGHOST PAPER - CENTRE REGISTRATION")
        print("=" * 45)

        print(f"Target Centres: {TOTAL_CENTRES}")
        print(f"Registered Centres: {total}")
        print(f"Active Centres: {active}")
        print(f"Inactive Centres: {total - active}")

        print("=" * 45)
        print("Centre seeding completed successfully.")

    finally:

        conn.close()


if __name__ == "__main__":

    seed_centres()
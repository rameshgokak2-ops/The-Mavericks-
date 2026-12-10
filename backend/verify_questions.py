
from backend.database import get_connection

with get_connection() as conn:
    total = conn.execute(
        "SELECT COUNT(*) FROM questions"
    ).fetchone()[0]

    topics = conn.execute(
        "SELECT COUNT(DISTINCT topic) FROM questions"
    ).fetchone()[0]

    setters = conn.execute(
        "SELECT COUNT(DISTINCT setter_id) FROM questions"
    ).fetchone()[0]

    print("GHOSTPAPER QUESTION BANK")
    print("------------------------")
    print("Total Questions:", total)
    print("Total Topics:", topics)
    print("Total Setters:", setters)

    print("\nQuestions per Topic:")
    for row in conn.execute("""
        SELECT topic, COUNT(*) AS total
        FROM questions
        GROUP BY topic
        ORDER BY topic
    """):
        print(f"Topic {row['topic']}: {row['total']}")

    assert total == 3000
    assert topics == 10
    assert setters == 40

    print("\nQuestion Bank Verification Passed!")


import sqlite3
from backend.database import DB_PATH, initialize_database

TOTAL_QUESTIONS = 3000
TOTAL_TOPICS = 10
TOTAL_SETTERS = 40

def seed_questions():
    initialize_database()

    conn = sqlite3.connect(DB_PATH)

    try:
        # Clear previously generated demo questions
        conn.execute("DELETE FROM questions")

        questions = []

        for i in range(TOTAL_QUESTIONS):
            topic = (i % TOTAL_TOPICS) + 1
            setter_id = ((i // TOTAL_TOPICS) % TOTAL_SETTERS) + 1

            # Difficulty scale: 1 (easy) to 5 (hard)
            difficulty = (i // TOTAL_TOPICS) % 5 + 1

            question_text = (
                f"Demo Question {i + 1}: "
                f"Topic {topic}, Setter {setter_id}, "
                f"Difficulty {difficulty}"
            )

            questions.append((
                topic,
                setter_id,
                question_text,
                difficulty,
                1
            ))

        conn.executemany("""
            INSERT INTO questions
            (topic, setter_id, question_text, difficulty, marks)
            VALUES (?, ?, ?, ?, ?)
        """, questions)

        conn.commit()

        count = conn.execute(
            "SELECT COUNT(*) FROM questions"
        ).fetchone()[0]

        print(f"Successfully stored {count} questions!")
        print("Topics: 10")
        print("Question setters: 40")
        print("Difficulty levels: 1 to 5")

    finally:
        conn.close()


if __name__ == "__main__":
    seed_questions()

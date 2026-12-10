
import random
from collections import Counter

from backend.database import get_connection

TOTAL_QUESTIONS = 90
QUESTIONS_PER_TOPIC = 9
MAX_PER_SETTER = 6


def generate_paper():
    with get_connection() as conn:
        rows = conn.execute(
            "SELECT * FROM questions"
        ).fetchall()

    questions = [dict(row) for row in rows]
    selected = []
    setter_counts = Counter()
    difficulty_counts = Counter()

    rng = random.SystemRandom()

    for topic in range(1, 11):
        topic_questions = [
            q for q in questions
            if q["topic"] == topic
        ]

        rng.shuffle(topic_questions)

        topic_selected = []

        for difficulty in range(1, 6):
            candidates = [
                q for q in topic_questions
                if q["difficulty"] == difficulty
            ]

            rng.shuffle(candidates)

            target = 2 if difficulty <= 4 else 1

            for q in candidates:
                if len([
                    x for x in topic_selected
                    if x["difficulty"] == difficulty
                ]) >= target:
                    break

                if setter_counts[q["setter_id"]] >= MAX_PER_SETTER:
                    continue

                topic_selected.append(q)
                setter_counts[q["setter_id"]] += 1
                difficulty_counts[difficulty] += 1

        if len(topic_selected) != QUESTIONS_PER_TOPIC:
            raise ValueError(
                f"Unable to generate topic {topic} "
                "with the required constraints."
            )

        selected.extend(topic_selected)

    if len(selected) != TOTAL_QUESTIONS:
        raise ValueError("Invalid paper size")

    ids = [q["id"] for q in selected]

    assert len(set(ids)) == TOTAL_QUESTIONS
    assert max(setter_counts.values()) <= MAX_PER_SETTER

    rng.shuffle(selected)

    return {
        "total_questions": len(selected),
        "topic_distribution": dict(
            Counter(q["topic"] for q in selected)
        ),
        "difficulty_distribution": dict(difficulty_counts),
        "setter_distribution": dict(setter_counts),
        "questions": selected
    }


if __name__ == "__main__":
    paper = generate_paper()

    print("GHOSTPAPER EXAM GENERATED")
    print("-------------------------")
    print("Total Questions:", paper["total_questions"])
    print("Topics:", paper["topic_distribution"])
    print("Difficulty:", paper["difficulty_distribution"])
    print("Maximum Setter Questions:",
          max(paper["setter_distribution"].values()))

    print("\nPaper Generation Successful!")

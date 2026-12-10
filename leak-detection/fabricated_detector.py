
from rapidfuzz import fuzz


def detect_fabricated_questions(original_questions, leaked_questions):

    suspicious_questions = []

    print("\n===================================================")
    print("       GHOST PAPER - FABRICATED QUESTION DETECTION")
    print("===================================================")

    for leaked in leaked_questions:

        best_score = 0
        best_match = None

        for original in original_questions:

            score = fuzz.ratio(
                original.lower(),
                leaked.lower()
            )

            if score > best_score:
                best_score = score
                best_match = original

        print("\nLeaked Question:", leaked)
        print("Best Matching Question:", best_match)
        print("Similarity:", round(best_score, 2), "%")

        if best_score < 70:
            print("Status: Potentially Fabricated")
            suspicious_questions.append(leaked)

        else:
            print("Status: Possible Original or Altered Question")

    print("\n===================================================")

    if suspicious_questions:
        print("Result: POTENTIALLY FABRICATED QUESTIONS FOUND")
    else:
        print("Result: NO POTENTIALLY FABRICATED QUESTIONS FOUND")

    print("\n===================================================")
    print("                ANALYSIS COMPLETED")
    print("===================================================")


if __name__ == "__main__":

    # Sample original question bank
    original_questions = [
        "What is an operating system?",
        "Explain binary search.",
        "Define database management system.",
        "What is a computer network?",
        "Explain cloud computing."
    ]

    # Sample leaked questions
    leaked_questions = [
        "What is an operating system?",
        "Explain binary search.",
        "What is artificial intelligence?",
        "Explain quantum computing."
    ]

    detect_fabricated_questions(
        original_questions,
        leaked_questions
    )


from rapidfuzz import fuzz


def detect_incomplete_paper(original_questions, leaked_questions):

    matched_questions = []
    missing_questions = []

    for original in original_questions:

        best_score = 0

        for leaked in leaked_questions:

            score = fuzz.ratio(
                original.lower(),
                leaked.lower()
            )

            if score > best_score:
                best_score = score

        if best_score >= 70:
            matched_questions.append(original)
        else:
            missing_questions.append(original)

    total_questions = len(original_questions)
    matched_count = len(matched_questions)
    missing_count = len(missing_questions)

    completeness = (
        (matched_count / total_questions) * 100
        if total_questions > 0 else 0
    )

    print("\n===================================================")
    print("       GHOST PAPER - INCOMPLETE DETECTION")
    print("===================================================")

    print("Original Questions :", total_questions)
    print("Leaked Questions   :", len(leaked_questions))
    print("Matched Questions  :", matched_count)
    print("Missing Questions  :", missing_count)
    print("Completeness       :", round(completeness, 2), "%")

    if missing_questions:
        print("\nMissing Questions:")
        for question in missing_questions:
            print("-", question)

    if missing_count > 0:
        print("\nResult: INCOMPLETE PAPER")
    else:
        print("\nResult: COMPLETE PAPER")

    print("\n===================================================")
    print("                ANALYSIS COMPLETED")
    print("===================================================")

    return matched_questions, missing_questions, completeness


# Standalone testing
if __name__ == "__main__":

    original_questions = [
        "Explain the importance of operating systems in computer systems.",
        "Describe the process of binary search in a sorted array.",
        "Explain database management systems and their functions.",
        "Describe the working of computer networks."
    ]

    leaked_questions = [
        "Explain the importance of operating systems in modern computer systems.",
        "Describe the process of binary search in a sorted array.",
        "What is artificial intelligence?",
        "Explain quantum computing."
    ]

    detect_incomplete_paper(
        original_questions,
        leaked_questions
    )

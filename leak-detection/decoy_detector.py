
from rapidfuzz import fuzz


def detect_decoys(original_questions, leaked_questions):

    possible_decoys = []
    matched_questions = []

    print("\n===================================================")
    print("             GHOST PAPER - DECOY DETECTION")
    print("===================================================")

    for leaked in leaked_questions:

        best_score = 0

        for original in original_questions:

            score = fuzz.ratio(
                original.lower(),
                leaked.lower()
            )

            if score > best_score:
                best_score = score

        print("\nLeaked Question:", leaked)
        print("Best Similarity:", round(best_score, 2), "%")

        if best_score < 70:
            possible_decoys.append(leaked)
            print("Status: Possible Decoy")
        else:
            matched_questions.append(leaked)
            print("Status: Possible Original or Altered Question")

    total_questions = len(leaked_questions)
    decoy_count = len(possible_decoys)

    if total_questions > 0:
        decoy_percentage = (decoy_count / total_questions) * 100
    else:
        decoy_percentage = 0

    print("\n---------------------------------------------------")
    print("Total Leaked Questions:", total_questions)
    print("Matched Questions:", len(matched_questions))
    print("Possible Decoy Questions:", decoy_count)
    print("Decoy Percentage:", round(decoy_percentage, 2), "%")

    if possible_decoys:
        print("\nPossible Decoy Questions:")
        for question in possible_decoys:
            print("-", question)

    if decoy_percentage > 20:
        print("\nWARNING: Decoy Percentage Exceeds 20% Limit")
    else:
        print("\nDecoy Percentage is Within 20% Limit")

    print("\nNote: Low similarity does not confirm a decoy.")
    print("Manual verification is required.")

    print("\n===================================================")
    print("                ANALYSIS COMPLETED")
    print("===================================================")

    return possible_decoys, decoy_percentage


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

    detect_decoys(
        original_questions,
        leaked_questions
    )

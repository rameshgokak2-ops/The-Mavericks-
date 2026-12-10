
from rapidfuzz import fuzz
from difflib import SequenceMatcher
import pandas as pd


def calculate_word_edit_percentage(original, leaked):

    original_words = original.lower().split()
    leaked_words = leaked.lower().split()

    matcher = SequenceMatcher(None, original_words, leaked_words)

    edited_words = 0

    for tag, i1, i2, j1, j2 in matcher.get_opcodes():

        if tag == "replace":
            edited_words += max(i2 - i1, j2 - j1)

        elif tag == "delete":
            edited_words += i2 - i1

        elif tag == "insert":
            edited_words += j2 - j1

    if len(original_words) == 0:
        return 0

    percentage = (edited_words / len(original_words)) * 100

    return round(percentage, 2)


def compare_questions(original_questions, leaked_questions):

    results = []

    for leaked in leaked_questions:

        best_match = None
        best_score = 0
        best_edit_percentage = 100

        for original in original_questions:

            score = fuzz.ratio(
                original.lower(),
                leaked.lower()
            )

            if score > best_score:

                best_score = score
                best_match = original

                best_edit_percentage = calculate_word_edit_percentage(
                    original,
                    leaked
                )

        if best_score == 100:
            status = "Exact Match"

        elif best_score >= 70 and best_edit_percentage <= 10:
            status = "Possibly Altered (Within 10%)"

        elif best_score >= 70:
            status = "More Than 10% Words Edited"

        else:
            status = "Unmatched / Suspicious"

        results.append({
            "Leaked Question": leaked,
            "Best Matching Question": best_match,
            "Similarity (%)": round(best_score, 2),
            "Words Edited (%)": best_edit_percentage,
            "Status": status
        })

    return pd.DataFrame(results)


if __name__ == "__main__":

    # Original question bank
    original_questions = [
        "Explain the importance of operating systems in computer systems.",
        "Describe the process of binary search in a sorted array.",
        "Explain database management systems and their functions.",
        "Describe the working of computer networks."
    ]

    # Sample leaked questions
    leaked_questions = [
        "Explain the importance of operating systems in computer systems.",
        "Describe the process of binary search in a sorted array.",
        "Explain database management systems and their main functions.",
        "What is artificial intelligence?"
    ]

    report = compare_questions(
        original_questions,
        leaked_questions
    )

    print("\n===================================================")
    print("             GHOST PAPER - LEAK ANALYSIS")
    print("===================================================\n")

    print(report.to_string(index=False))

    print("\n===================================================")
    print("                ANALYSIS COMPLETED")
    print("===================================================")

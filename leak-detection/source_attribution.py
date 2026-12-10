
from rapidfuzz import fuzz


def identify_possible_sources(source_papers, leaked_questions):

    possible_sources = {}

    print("\n===================================================")
    print("          GHOST PAPER - SOURCE ATTRIBUTION")
    print("===================================================")

    for leaked in leaked_questions:

        best_score = 0
        best_source = None
        best_match = None

        for paper_name, questions in source_papers.items():

            for original in questions:

                score = fuzz.ratio(
                    original.lower(),
                    leaked.lower()
                )

                if score > best_score:
                    best_score = score
                    best_source = paper_name
                    best_match = original

        print("\nLeaked Question:", leaked)

        if best_score >= 70:

            print("Possible Source:", best_source)
            print("Matching Question:", best_match)
            print("Similarity:", round(best_score, 2), "%")

            possible_sources.setdefault(best_source, 0)
            possible_sources[best_source] += 1

        else:

            print("Possible Source: Source Uncertain")
            print("Similarity:", round(best_score, 2), "%")

    print("\n---------------------------------------------------")
    print("             SOURCE SUMMARY")
    print("---------------------------------------------------")

    if possible_sources:

        for source, count in possible_sources.items():
            print(source, ":", count, "possible matches")

        print("\nResult: POSSIBLE SOURCE(S) IDENTIFIED")

    else:
        print("\nResult: NO SOURCE IDENTIFIED")

    print("\nNote: Attribution is based on text similarity.")
    print("It does not prove the actual source.")

    print("\n===================================================")
    print("                ANALYSIS COMPLETED")
    print("===================================================")

    return possible_sources


# Standalone testing
if __name__ == "__main__":

    source_papers = {
        "Paper A": [
            "Explain the importance of operating systems in computer systems.",
            "Describe the process of binary search in a sorted array."
        ],
        "Paper B": [
            "Explain database management systems and their functions.",
            "Describe the working of computer networks."
        ]
    }

    leaked_questions = [
        "Explain the importance of operating systems in modern computer systems.",
        "Describe the process of binary search in a sorted array.",
        "What is artificial intelligence?",
        "Explain quantum computing."
    ]

    identify_possible_sources(
        source_papers,
        leaked_questions
    )

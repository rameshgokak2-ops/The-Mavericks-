
from rapidfuzz import fuzz


def detect_mixed_sources(source_papers, leaked_questions):

    threshold = 70
    source_results = {}

    for question in leaked_questions:

        best_source = "Unknown Source"
        best_score = 0

        for source, questions in source_papers.items():

            for original in questions:

                score = fuzz.ratio(
                    question.lower(),
                    original.lower()
                )

                if score > best_score:
                    best_score = score
                    best_source = source

        if best_score < threshold:
            best_source = "Unknown Source"

        if best_source not in source_results:
            source_results[best_source] = []

        source_results[best_source].append(question)

    print("\n===================================================")
    print("        GHOST PAPER - MIXED SOURCE DETECTION")
    print("===================================================")

    print("\nSource Analysis:")

    for source, questions in source_results.items():

        print(f"\nSource: {source}")
        print(f"Matched Questions: {len(questions)}")

        for question in questions:
            print(f"- {question}")

    identified_sources = [
        source for source in source_results
        if source != "Unknown Source"
    ]

    if len(identified_sources) > 1:
        result = "MIXED-SOURCE LEAK DETECTED"
    elif len(identified_sources) == 1:
        result = "SINGLE-SOURCE LEAK"
    else:
        result = "SOURCE NOT IDENTIFIED"

    print(f"\nResult: {result}")

    print("\n===================================================")
    print("                ANALYSIS COMPLETED")
    print("===================================================")

    return source_results

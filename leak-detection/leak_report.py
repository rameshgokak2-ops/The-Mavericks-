
from datetime import datetime
from rapidfuzz import fuzz


def generate_leak_report(
    original_questions,
    leaked_questions,
    suspicious_questions,
    possible_sources
):

    threshold = 70

    matched_questions = []
    missing_questions = []
    detected_suspicious = []

    # Check missing questions
    for original in original_questions:
        best_score = max(
            [fuzz.ratio(original.lower(), leaked.lower())
             for leaked in leaked_questions],
            default=0
        )

        if best_score >= threshold:
            matched_questions.append(original)
        else:
            missing_questions.append(original)

    # Independently identify suspicious leaked questions
    for leaked in leaked_questions:
        best_score = max(
            [fuzz.ratio(leaked.lower(), original.lower())
             for original in original_questions],
            default=0
        )

        if best_score < threshold:
            detected_suspicious.append(leaked)

    total_original = len(original_questions)
    total_leaked = len(leaked_questions)
    total_matched = len(matched_questions)
    total_missing = len(missing_questions)

    completeness = (
        total_matched / total_original * 100
        if total_original else 0
    )

    print("\n===================================================")
    print("           GHOST PAPER - LEAK INVESTIGATION REPORT")
    print("===================================================")

    print("\nReport Date:", datetime.now().strftime("%d-%m-%Y %H:%M:%S"))

    print("\n1. PAPER DETAILS")
    print("------------------------------")
    print("Original Questions:", total_original)
    print("Leaked Questions:", total_leaked)
    print("Matched Questions:", total_matched)
    print("Missing Questions:", total_missing)
    print(f"Completeness: {completeness:.1f} %")

    print("\n2. MISSING QUESTIONS")
    print("------------------------------")

    if missing_questions:
        for question in missing_questions:
            print("-", question)
    else:
        print("No missing questions found.")

    print("\n3. SUSPICIOUS QUESTIONS")
    print("------------------------------")

    if detected_suspicious:
        for question in detected_suspicious:
            print("-", question)
    else:
        print("No suspicious questions found.")

    print("\n4. POSSIBLE SOURCES")
    print("------------------------------")

    identified_sources = {
        source: count
        for source, count in possible_sources.items()
        if source != "Source Uncertain" and count > 0
    }

    if identified_sources:
        for source, count in identified_sources.items():
            print(f"{source} : {count} possible matches")
    else:
        print("No possible sources identified.")

    print("\n5. INVESTIGATION SUMMARY")
    print("------------------------------")

    if missing_questions:
        print("- The leaked paper appears incomplete.")

    if detected_suspicious:
        print("- Potentially fabricated or suspicious questions were found.")

    if identified_sources:
        print("- Possible source(s) identified.")
    else:
        print("- No possible source identified.")

    print("\n6. CONFIDENCE AND LIMITATIONS")
    print("------------------------------")
    print("- Findings are based on question comparison.")
    print(f"- A {threshold}% similarity threshold is used for matching.")
    print("- Similarity does not prove the actual source.")
    print("- Suspicious questions require manual verification.")
    print("- Results should be treated as investigative evidence.")

    print("\n===================================================")
    print("             END OF INVESTIGATION REPORT")
    print("===================================================")

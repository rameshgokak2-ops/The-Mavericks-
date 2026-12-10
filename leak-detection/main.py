
from pathlib import Path

import leak_analyzer
import incomplete_detector
import mixed_source_detector
import fabricated_detector
import source_attribution
import decoy_detector
import leak_report


def read_text_questions(filename):

    file_path = Path("input_data") / filename

    with open(file_path, "r", encoding="utf-8") as file:
        content = file.read()

    return [
        question.strip()
        for question in content.split("\n\n")
        if question.strip()
    ]


def main():

    # Read original and leaked questions
    original_questions = read_text_questions("original_paper.txt")
    leaked_questions = read_text_questions("leaked_paper.txt")

    # Read source papers
    source_papers = {
        "Paper A": read_text_questions("paper_A.txt"),
        "Paper B": read_text_questions("paper_B.txt")
    }

    print("\n===================================================")
    print("          GHOST PAPER - LEAK DETECTION SYSTEM")
    print("===================================================")

    print("\n[1] LEAK ANALYSIS")

    analysis_result = leak_analyzer.compare_questions(
        original_questions,
        leaked_questions
    )

    print(analysis_result.to_string(index=False))

    print("\n[2] INCOMPLETE PAPER DETECTION")

    incomplete_detector.detect_incomplete_paper(
        original_questions,
        leaked_questions
    )

    print("\n[3] MIXED SOURCE DETECTION")

    mixed_source_detector.detect_mixed_sources(
        source_papers,
        leaked_questions
    )

    print("\n[4] FABRICATED QUESTION DETECTION")

    suspicious_questions = fabricated_detector.detect_fabricated_questions(
        original_questions,
        leaked_questions
    )

    print("\n[5] SOURCE ATTRIBUTION")

    possible_sources = source_attribution.identify_possible_sources(
        source_papers,
        leaked_questions
    )

    print("\n[6] DECOY DETECTION")

    decoy_detector.detect_decoys(
        original_questions,
        leaked_questions
    )

    print("\n[7] LEAK INVESTIGATION REPORT")

    leak_report.generate_leak_report(
        original_questions,
        leaked_questions,
        suspicious_questions,
        possible_sources
    )

    print("\n===================================================")
    print("       GHOST PAPER - ALL MODULES EXECUTED")
    print("===================================================")


if __name__ == "__main__":
    main()

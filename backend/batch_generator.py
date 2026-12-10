import math

from backend.paper_generator import generate_paper


TOTAL_PAPERS = 500
FAIRNESS_TOLERANCE = 0.5
ABILITY_LEVELS = [-1, 0, 1]


# ==========================================
# EXPECTED SCORE CALCULATION
# ==========================================

def calculate_expected_score(questions, ability):

    expected_score = 0.0

    for question in questions:

        difficulty = float(question["difficulty"])

        probability = 1 / (
            1 + math.exp(-(ability - difficulty))
        )

        expected_score += probability * question["marks"]

    return expected_score


# ==========================================
# FAIRNESS VERIFICATION
# ==========================================

def verify_fairness(papers):

    results = []

    for ability in ABILITY_LEVELS:

        scores = [
            calculate_expected_score(
                paper["questions"],
                ability
            )
            for paper in papers
        ]

        minimum_score = min(scores)
        maximum_score = max(scores)

        spread = maximum_score - minimum_score

        results.append({
            "ability": ability,
            "minimum_score": round(minimum_score, 6),
            "maximum_score": round(maximum_score, 6),
            "score_spread": round(spread, 6),
            "tolerance": FAIRNESS_TOLERANCE,
            "passed": spread <= FAIRNESS_TOLERANCE
        })

    return {
        "passed": all(
            result["passed"] for result in results
        ),
        "results": results
    }


# ==========================================
# GENERATE DISTINCT EXAMINATION PAPERS
# ==========================================

def generate_batch(total_papers=TOTAL_PAPERS):

    if not 1 <= total_papers <= TOTAL_PAPERS:
        raise ValueError(
            "Paper count must be between 1 and 500."
        )

    papers = []
    unique_signatures = set()

    attempts = 0
    maximum_attempts = total_papers * 20

    while len(papers) < total_papers:

        attempts += 1

        if attempts > maximum_attempts:
            raise ValueError(
                "Unable to generate enough distinct papers."
            )

        try:
            paper = generate_paper()

        except ValueError:
            continue

        # Identify a paper using its question IDs.
        # Question order does not affect uniqueness.

        signature = tuple(sorted(
            question["id"]
            for question in paper["questions"]
        ))

        if signature in unique_signatures:
            continue

        unique_signatures.add(signature)

        paper["paper_id"] = (
            f"GP-{len(papers) + 1:04d}"
        )

        papers.append(paper)

    fairness = verify_fairness(papers)

    return {
        "total_papers": len(papers),
        "unique_papers": len(unique_signatures),
        "questions_per_paper": 90,
        "fairness": fairness,
        "papers": papers
    }


# ==========================================
# LOCAL TEST
# ==========================================

if __name__ == "__main__":

    print("GHOST PAPER BATCH GENERATION")
    print("=" * 45)

    result = generate_batch()

    print(
        "Total Papers:",
        result["total_papers"]
    )

    print(
        "Unique Papers:",
        result["unique_papers"]
    )

    print(
        "Questions Per Paper:",
        result["questions_per_paper"]
    )

    print("\nFAIRNESS VERIFICATION")
    print("-" * 45)

    for item in result["fairness"]["results"]:

        print("Ability:", item["ability"])
        print("Minimum Score:", item["minimum_score"])
        print("Maximum Score:", item["maximum_score"])
        print("Score Spread:", item["score_spread"])

        print(
            "Status:",
            "PASSED" if item["passed"] else "FAILED"
        )

        print("-" * 45)

    print(
        "Overall Fairness:",
        "PASSED"
        if result["fairness"]["passed"]
        else "FAILED"
    )
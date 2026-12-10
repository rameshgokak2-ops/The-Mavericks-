
TOTAL_TRUSTEES = {"T1", "T2", "T3", "T4", "T5"}

REQUIRED_APPROVALS = 3


def check_trustee_approval(approved_trustees):

    if isinstance(approved_trustees, str):
        approved_trustees = approved_trustees.replace(",", " ").split()

    unique_approvals = {
        str(trustee).strip().upper()
        for trustee in approved_trustees
        if str(trustee).strip()
    }

    invalid_ids = unique_approvals - TOTAL_TRUSTEES

    if invalid_ids:
        return {
            "success": False,
            "approved": False,
            "message": "Invalid Trustee IDs: " + ", ".join(sorted(invalid_ids))
        }

    if len(unique_approvals) < REQUIRED_APPROVALS:
        return {
            "success": False,
            "approved": False,
            "message": "At least 3 unique trustee approvals are required."
        }

    return {
        "success": True,
        "approved": True,
        "message": "Trustee approval successful."
    }

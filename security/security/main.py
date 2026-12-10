
import sys
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
SECURITY_DIR = BASE_DIR / "security"

sys.path.insert(0, str(BASE_DIR))
sys.path.insert(0, str(SECURITY_DIR))

from device_registry import get_registered_devices
from device_access import check_primary_access
from device_recovery import recover_device
from biometric_auth import authenticate

from paper_generation.question_validator import validate_question_bank
from paper_generation.paper_generator import generate_paper
from paper_generation.paper_preview import preview_paper

from paper_encryption import encrypt_paper, ENCRYPTED_FILE
from paper_integrity import generate_hash, verify_paper
from multi_device_transfer import distribute_paper

from trustee_approval import check_trustee_approval
from paper_release import release_paper
from paper_access import access_paper
from offline_retrieval import retrieve_offline_paper

from audit_log import record_activity, view_audit_log


GENERATED_PAPER = BASE_DIR / "data" / "generated_paper.csv"


def get_approvals():
    print("\nFive trustees: T1, T2, T3, T4, T5")

    approvals = input(
        "Enter trustee IDs (example T1,T2,T3): "
    ).upper().replace(" ", "").split(",")

    return approvals


def emergency_recovery():
    print("\n===== EMERGENCY DEVICE RECOVERY =====")

    primary = input("Old Primary Device ID: ")
    backup = input("Backup Device ID: ")

    approvals = get_approvals()

    result = recover_device(primary, backup, approvals)

    print(result)

    record_activity("Emergency Device Recovery", backup, result)

    return "recovery successful" in str(result).lower()


def run_workflow():
    print("\n======================================")
    print("       GHOST PAPER SECURE WORKFLOW")
    print("======================================")

    # STEP 1: Device verification
    print("\nSTEP 1: DEVICE STATUS CHECK")

    device_id = input("Enter Primary Device ID: ")

    if not check_primary_access(device_id):
        print("Primary device is unavailable or unauthorized.")

        choice = input(
            "Start emergency recovery? (yes/no): "
        ).lower()

        if choice != "yes":
            print("Workflow stopped.")
            return

        if not emergency_recovery():
            print("Recovery failed. Workflow stopped.")
            return

        device_id = input("Enter newly activated Primary Device ID: ")

        if not check_primary_access(device_id):
            print("Primary device verification failed.")
            return

    print("Primary device verified.")

    # STEP 2: Biometric authentication
    print("\nSTEP 2: BIOMETRIC AUTHENTICATION")
    print("1. Face Recognition")
    print("2. Fingerprint")

    method_choice = input("Choose method: ")

    method = {
        "1": "face",
        "2": "fingerprint"
    }.get(method_choice)

    if not method:
        print("Invalid method. Workflow stopped.")
        return

    verified = input(
        "Was biometric verification successful? (yes/no): "
    ).lower() == "yes"

    result = authenticate(method, verified)

    print(result)

    record_activity("Biometric Authentication", device_id, result)

    if result != "Access granted.":
        print("Workflow stopped.")
        return

    # STEP 3: Question bank validation
    print("\nSTEP 3: QUESTION BANK VALIDATION")

    validation_result = validate_question_bank()
    print(validation_result)

    if validation_result is False:
        print("Question bank validation failed. Workflow stopped.")
        return

    if isinstance(validation_result, dict):
        if validation_result.get("success") is False:
            print("Question bank validation failed. Workflow stopped.")
            return

    # STEP 4: Paper generation
    print("\nSTEP 4: QUESTION PAPER GENERATION")

    generate_paper()

    if not GENERATED_PAPER.exists():
        print("Paper generation failed. Workflow stopped.")
        return

    preview_paper()

    # STEP 5: Integrity verification
    print("\nSTEP 5: PAPER INTEGRITY")

    hash_result = generate_hash()
    print(hash_result)

    if (
        hash_result is False
        or "failed" in str(hash_result).lower()
        or "error" in str(hash_result).lower()
    ):
        print("Hash generation failed. Workflow stopped.")
        return

    verify_result = verify_paper()
    print(verify_result)

    if (
        verify_result is False
        or "verified" not in str(verify_result).lower()
    ):
        print("Integrity verification failed. Workflow stopped.")
        return

    # STEP 6: Encryption
    print("\nSTEP 6: PAPER ENCRYPTION")

    encryption_result = encrypt_paper()
    print(encryption_result)

    if not ENCRYPTED_FILE.exists():
        print("Encryption failed. Workflow stopped.")
        return

    if (
        isinstance(encryption_result, str)
        and ("error" in encryption_result.lower()
             or "failed" in encryption_result.lower())
    ):
        print("Encryption failed. Workflow stopped.")
        return

    # STEP 7: Distribution
    print("\nSTEP 7: SECURE MULTI-DEVICE DISTRIBUTION")

    distribution_result = distribute_paper()
    print(distribution_result)

    # STEP 8: Trustee approval
    print("\nSTEP 8: TRUSTEE APPROVAL")

    approvals = get_approvals()

    if not check_trustee_approval(approvals):
        print("Trustee approval denied. Workflow stopped.")
        return

    print("Three valid trustee approvals received.")

    # STEP 9: Time release
    print("\nSTEP 9: TIME-BASED PAPER RELEASE")

    result = release_paper()
    print(result)

    if "release approved" not in str(result).lower():
        print("Paper release failed. Workflow stopped.")
        return

    # STEP 10: Secure paper access
    print("\nSTEP 10: SECURE PAPER ACCESS")

    result = access_paper(
        device_id,
        True,
        True
    )

    print(result)

    if "access granted" not in str(result).lower():
        print("Paper access denied.")
        return

    # STEP 11: Offline retrieval
    print("\nSTEP 11: OFFLINE PAPER RETRIEVAL")

    result = retrieve_offline_paper(device_id)
    print(result)

    # STEP 12: Audit log
    print("\nSTEP 12: AUDIT LOG")

    logs = view_audit_log()

    if isinstance(logs, list) and logs:
        for log in logs:
            print("\n-------------------------")
            print("Time:", log.get("timestamp"))
            print("Activity:", log.get("activity"))
            print("Device:", log.get("device_id"))
            print("Status:", log.get("status"))
    else:
        print("No audit records available or verification failed.")

    print("\n======================================")
    print("       WORKFLOW COMPLETED")
    print("======================================")


def main():
    while True:
        print("\n========== GHOST PAPER ==========")
        print("1. Start Complete Examination Workflow")
        print("2. Emergency Device Recovery")
        print("3. View Registered Devices")
        print("4. View Audit Log")
        print("5. Exit")

        choice = input("\nEnter your choice: ")

        if choice == "1":
            run_workflow()

        elif choice == "2":
            emergency_recovery()

        elif choice == "3":
            devices = get_registered_devices()

            if devices:
                for device in devices:
                    print(device)
            else:
                print("No registered devices found.")

        elif choice == "4":
            logs = view_audit_log()

            if isinstance(logs, list) and logs:
                for log in logs:
                    print(log)
            else:
                print("No audit records available or verification failed.")

        elif choice == "5":
            print("Exiting Ghost Paper.")
            break

        else:
            print("Invalid choice. Try again.")


if __name__ == "__main__":
    main()

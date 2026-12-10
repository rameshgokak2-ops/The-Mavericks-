
from device_registry import register_device, get_registered_devices
from device_access import check_device_access
from device_recovery import recover_device
from biometric_auth import authenticate
from audit_log import record_activity


def main():
    while True:
        print("\n===== GHOST PAPER SECURITY =====")
        print("1. Register Device")
        print("2. View Registered Devices")
        print("3. Check Device Authorization")
        print("4. Emergency Device Recovery")
        print("5. Biometric Authentication")
        print("6. Exit")

        choice = input("Enter your choice: ")

        if choice == "1":
            device_id = input("Enter Device ID: ")
            device_name = input("Enter Device Name: ")
            device_type = input("Enter Device Type: ")

            result = register_device(
                device_id, device_name, device_type
            )

            print(result)
            record_activity("Device Registration", device_id, result)

        elif choice == "2":
            devices = get_registered_devices()

            if not devices:
                print("No devices registered.")
            else:
                for device in devices:
                    print(device)

        elif choice == "3":
            device_id = input("Enter Device ID: ")

            if check_device_access(device_id):
                print("Access granted.")
                record_activity(
                    "Device Authorization", device_id, "Success"
                )
            else:
                print("Access denied.")
                record_activity(
                    "Device Authorization", device_id, "Failed"
                )

        elif choice == "4":
            primary_id = input("Enter Primary Device ID: ")
            backup_id = input("Enter Backup Device ID: ")

            try:
                approvals = int(
                    input("Enter number of trustee approvals: ")
                )
            except ValueError:
                print("Enter a valid approval number.")
                continue

            result = recover_device(
                primary_id, backup_id, approvals
            )

            print(result)
            record_activity(
                "Emergency Recovery", backup_id, result
            )

        elif choice == "5":
            device_id = input("Enter Device ID: ")

            if not check_device_access(device_id):
                print("Access denied: Unauthorized device.")
                continue

            print("\nChoose one authentication method:")
            print("1. Face Recognition")
            print("2. Fingerprint")

            method_choice = input("Enter your choice: ")

            if method_choice == "1":
                method = "face"
            elif method_choice == "2":
                method = "fingerprint"
            else:
                print("Invalid authentication method.")
                continue

            result = input(
                "Was biometric verification successful? (yes/no): "
            )

            verification = result.lower() == "yes"

            message = authenticate(method, verification)
            print(message)

            record_activity(
                "Biometric Authentication",
                device_id,
                message
            )

        elif choice == "6":
            print("Exiting Ghost Paper Security.")
            break

        else:
            print("Invalid choice. Try again.")


if __name__ == "__main__":
    main()

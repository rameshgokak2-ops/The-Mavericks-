
from flask import Flask, render_template, request, jsonify, session
from pathlib import Path
import sys
import csv
import hashlib
import traceback
import importlib
import secrets

# ==========================================
# GHOST PAPER WEB APPLICATION
# ==========================================

BASE_DIR = Path(__file__).resolve().parent

TEMPLATE_DIR = BASE_DIR / "templates"
STATIC_DIR = BASE_DIR / "static"
SECURITY_DIR = BASE_DIR / "security"
PAPER_DIR = BASE_DIR / "paper_generation"
DATA_DIR = BASE_DIR / "data"

DATA_DIR.mkdir(parents=True, exist_ok=True)

app = Flask(
    __name__,
    template_folder=str(TEMPLATE_DIR),
    static_folder=str(STATIC_DIR),
    static_url_path="/static"
)

app.secret_key = secrets.token_hex(32)

app.config.update(
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SAMESITE="Lax"
)

sys.path.insert(0, str(BASE_DIR))
sys.path.insert(0, str(SECURITY_DIR))
sys.path.insert(0, str(PAPER_DIR))


# ==========================================
# PREVENT BROWSER CACHING
# ==========================================

@app.after_request
def prevent_cache(response):

    response.headers["Cache-Control"] = (
        "no-store, no-cache, must-revalidate, max-age=0"
    )
    response.headers["Pragma"] = "no-cache"
    response.headers["Expires"] = "0"

    return response


# ==========================================
# AUDIT ACTIVITY RECORDING
# ==========================================

def record_audit_activity(activity, device_id, result):

    try:

        sys.path.insert(0, str(SECURITY_DIR))
        importlib.invalidate_caches()

        audit_module = importlib.import_module("audit_logs")

        recorder = getattr(
            audit_module,
            "record_activity",
            None
        )

        if not callable(recorder):
            print("Audit recording function not found.")
            return

        if isinstance(result, dict):

            successful = result.get("success", True)

        elif isinstance(result, bool):

            successful = result

        else:

            successful = True

        status = "SUCCESS" if successful else "FAILED"

        recorder(
            activity=str(activity),
            device_id=str(device_id),
            status=status
        )

    except Exception as error:

        print("Audit recording error:", str(error))
        traceback.print_exc()


# ==========================================
# COMMON MODULE RUNNER
# ==========================================

def run_module(module_name, function_names, data=None):

    try:

        # Add module directories before importing.
        sys.path.insert(0, str(BASE_DIR))
        sys.path.insert(0, str(SECURITY_DIR))
        sys.path.insert(0, str(PAPER_DIR))

        # Refresh Python's module search cache.
        importlib.invalidate_caches()

        # Import the requested module.
        module = importlib.import_module(module_name)
        module = importlib.reload(module)

        for function_name in function_names:

            function = getattr(module, function_name, None)

            if callable(function):

                if data is not None:
                    result = function(**data)
                else:
                    result = function()

                # Do not create a new audit record when viewing audit logs.
                if module_name != "audit_logs":

                    device_id = "SYSTEM"

                    if isinstance(data, dict):
                        device_id = data.get("device_id", "SYSTEM")

                    record_audit_activity(
                        activity=function_name,
                        device_id=device_id,
                        result=result
                    )

                return result

        return {
            "success": False,
            "message": "Required function not found in " + module_name
        }

    except Exception as error:

        traceback.print_exc()

        # Record failed module operations.
        if module_name != "audit_logs":

            device_id = "SYSTEM"

            if isinstance(data, dict):
                device_id = data.get("device_id", "SYSTEM")

            record_audit_activity(
                activity=module_name,
                device_id=device_id,
                result=False
            )

        return {
            "success": False,
            "message": str(error)
        }


# ==========================================
# COMMON RESPONSE
# ==========================================

def send_result(result):

    if isinstance(result, dict):

        status = 200 if result.get("success", True) else 400

        return jsonify(result), status

    # IMPORTANT: Handle Boolean results correctly.
    if isinstance(result, bool):

        return jsonify({
            "success": result,
            "message": (
                "Operation successful."
                if result
                else "Operation denied."
            )
        }), (200 if result else 400)

    return jsonify({
        "success": True,
        "message": str(result)
    })


# ==========================================
# HOME PAGE
# ==========================================

@app.route("/")
def home():

    index_file = TEMPLATE_DIR / "index.html"

    if not index_file.exists():

        return (
            "ERROR: index.html not found at: " + str(index_file),
            500
        )

    return render_template("index.html")


# ==========================================
# DEVICE MANAGEMENT
# ==========================================

@app.route("/api/devices", methods=["GET"])
def devices():

    result = run_module(
        "device_registry",
        [
            "get_devices",
            "view_devices",
            "get_registered_devices"
        ]
    )

    if isinstance(result, list):

        return jsonify({
            "success": True,
            "devices": result
        })

    if isinstance(result, dict) and result.get("success") is False:

        return send_result(result)

    return jsonify({
        "success": True,
        "devices": result if isinstance(result, list) else []
    })


@app.route("/api/register", methods=["POST"])
def register():

    data = request.get_json(silent=True) or {}

    if not all(data.get(key) for key in (
        "device_id",
        "device_name",
        "device_type"
    )):

        return jsonify({
            "success": False,
            "message": "Enter Device ID, Device Name and Device Type."
        }), 400

    result = run_module(
        "device_registry",
        ["register_device"],
        {
            "device_id": data["device_id"],
            "device_name": data["device_name"],
            "device_type": data["device_type"]
        }
    )

    return send_result(result)


@app.route("/api/set-primary", methods=["POST"])
def set_primary():

    data = request.get_json(silent=True) or {}

    if not data.get("device_id"):

        return jsonify({
            "success": False,
            "message": "Enter a Device ID."
        }), 400

    result = run_module(
        "device_registry",
        ["set_primary_device"],
        {
            "device_id": data["device_id"]
        }
    )

    return send_result(result)


# ==========================================
# DEVICE RECOVERY
# ==========================================

@app.route("/api/recovery", methods=["POST"])
def recovery():

    data = request.get_json(silent=True) or {}

    required_fields = [
        "primary_id",
        "backup_id",
        "trustee_approvals"
    ]

    if not all(data.get(field) for field in required_fields):

        return jsonify({
            "success": False,
            "message": "Enter the old primary device ID, backup device ID and trustee approvals."
        }), 400

    result = run_module(
        "device_recovery",
        ["recover_device"],
        {
            "primary_id": data["primary_id"],
            "backup_id": data["backup_id"],
            "trustee_approvals": data["trustee_approvals"]
        }
    )

    return send_result(result)


# ==========================================
# BIOMETRIC AUTHENTICATION
# ==========================================

@app.route("/api/biometric", methods=["POST"])
def biometric():

    data = request.get_json(silent=True) or {}

    if "method" not in data or "verification_passed" not in data:

        return jsonify({
            "success": False,
            "message": "Biometric method and verification result are required."
        }), 400

    result = run_module(
        "biometric_auth",
        ["authenticate"],
        {
            "method": data["method"],
            "verification_passed": data["verification_passed"]
        }
    )

    return send_result(result)


# ==========================================
# FACE REGISTRATION
# ==========================================

@app.route("/api/face-register", methods=["POST"])
def face_register():

    session.pop("face_verified", None)
    session.pop("trustee_approved", None)

    result = run_module(
        "face_auth",
        ["register_face"]
    )

    return send_result(result)


# ==========================================
# FACE VERIFICATION
# ==========================================

@app.route("/api/face-verify", methods=["POST"])
def face_verify():

    session.pop("face_verified", None)

    result = run_module(
        "face_auth",
        ["verify_face"]
    )

    message = ""

    if isinstance(result, str):

        message = result.strip()

        if (
            "ACCESS GRANTED" in message.upper()
            or "SUCCESSFUL" in message.upper()
        ):

            session["face_verified"] = True

            return jsonify({
                "success": True,
                "verified": True,
                "message": message
            })

    elif isinstance(result, dict):

        message = str(result.get("message", "")).strip()

        explicitly_failed = (
            result.get("success") is False
            or result.get("verified") is False
        )

        verified = (
            result.get("success") is True
            or result.get("verified") is True
            or "ACCESS GRANTED" in message.upper()
            or "SUCCESSFUL" in message.upper()
        )

        if verified and not explicitly_failed:

            session["face_verified"] = True

            return jsonify({
                "success": True,
                "verified": True,
                "message": message or "ACCESS GRANTED - Face verified successfully."
            })

    return jsonify({
        "success": False,
        "verified": False,
        "message": message or "ACCESS DENIED - Face verification failed."
    }), 401


# ==========================================
# QUESTION BANK VALIDATION
# ==========================================

@app.route("/api/validate", methods=["POST"])
def validate():

    result = run_module(
        "question_validator",
        [
            "validate_question_bank",
            "validate_questions",
            "validate"
        ]
    )

    return send_result(result)


# ==========================================
# PAPER GENERATION
# ==========================================

@app.route("/api/generate", methods=["POST"])
def generate():

    if session.get("face_verified") is not True:

        return jsonify({
            "success": False,
            "message": "ACCESS DENIED - Verify your face before generating the paper."
        }), 403

    try:

        from paper_generator import generate_paper

        result = generate_paper()

        if not isinstance(result, dict) or result.get("success") is not True:

            record_audit_activity(
                "Paper Generation",
                "SYSTEM",
                False
            )

            return jsonify({
                "success": False,
                "message": "Paper generation failed.",
                "details": result
            }), 500

        paper_file = DATA_DIR / "generated_paper.csv"

        if not paper_file.exists():

            record_audit_activity(
                "Paper Generation",
                "SYSTEM",
                False
            )

            return jsonify({
                "success": False,
                "message": "Generated paper file not found."
            }), 404

        with open(
            paper_file,
            "r",
            encoding="utf-8-sig",
            newline=""
        ) as file:

            reader = csv.DictReader(file)
            questions = list(reader)

        if len(questions) != 3000:

            record_audit_activity(
                "Paper Generation",
                "SYSTEM",
                False
            )

            return jsonify({
                "success": False,
                "message": "Generated paper does not contain exactly 3000 questions."
            }), 500

        record_audit_activity(
            "Paper Generation",
            "SYSTEM",
            True
        )

        return jsonify({
            "success": True,
            "message": "Question paper generated successfully!",
            "total_questions": len(questions),
            "questions": questions
        })

    except Exception as error:

        traceback.print_exc()

        record_audit_activity(
            "Paper Generation",
            "SYSTEM",
            False
        )

        return jsonify({
            "success": False,
            "message": str(error)
        }), 500


# ==========================================
# PAPER HASH GENERATION - SHA256
# ==========================================

@app.route("/api/hash", methods=["POST"])
def generate_hash():

    try:

        paper_file = DATA_DIR / "generated_paper.csv"

        if not paper_file.exists():

            return jsonify({
                "success": False,
                "message": "Generated question paper not found."
            }), 404

        sha256 = hashlib.sha256()

        with open(paper_file, "rb") as file:

            for chunk in iter(lambda: file.read(4096), b""):
                sha256.update(chunk)

        hash_value = sha256.hexdigest()

        hash_file = DATA_DIR / "paper_hash.txt"

        hash_file.write_text(
            hash_value,
            encoding="utf-8"
        )

        record_audit_activity(
            "Paper Hash Generation",
            "SYSTEM",
            True
        )

        return jsonify({
            "success": True,
            "message": "Paper hash generated and saved successfully!",
            "algorithm": "SHA-256",
            "hash": hash_value
        })

    except Exception as error:

        traceback.print_exc()

        record_audit_activity(
            "Paper Hash Generation",
            "SYSTEM",
            False
        )

        return jsonify({
            "success": False,
            "message": str(error)
        }), 500


# ==========================================
# PAPER INTEGRITY VERIFICATION
# ==========================================

@app.route("/api/verify", methods=["POST"])
def verify():

    try:

        paper_file = DATA_DIR / "generated_paper.csv"
        hash_file = DATA_DIR / "paper_hash.txt"

        if not paper_file.exists():

            return jsonify({
                "success": False,
                "message": "Generated question paper not found."
            }), 404

        if not hash_file.exists():

            return jsonify({
                "success": False,
                "message": "Generate the hash before verification."
            }), 400

        sha256 = hashlib.sha256()

        with open(paper_file, "rb") as file:

            for chunk in iter(lambda: file.read(4096), b""):
                sha256.update(chunk)

        current_hash = sha256.hexdigest()

        saved_hash = hash_file.read_text(
            encoding="utf-8"
        ).strip()

        if current_hash == saved_hash:

            record_audit_activity(
                "Paper Integrity Verification",
                "SYSTEM",
                True
            )

            return jsonify({
                "success": True,
                "message": "Integrity verification successful. Paper is unchanged.",
                "status": "VERIFIED"
            })

        record_audit_activity(
            "Paper Integrity Verification",
            "SYSTEM",
            False
        )

        return jsonify({
            "success": False,
            "message": "Paper has been modified!",
            "status": "TAMPER DETECTED"
        }), 400

    except Exception as error:

        traceback.print_exc()

        record_audit_activity(
            "Paper Integrity Verification",
            "SYSTEM",
            False
        )

        return jsonify({
            "success": False,
            "message": str(error)
        }), 500


# ==========================================
# PAPER ENCRYPTION
# ==========================================

@app.route("/api/encrypt", methods=["POST"])
def encrypt():

    result = run_module(
        "paper_encryption",
        ["encrypt_paper"]
    )

    return send_result(result)


# ==========================================
# ZERO TRUST PAPER ACCESS
# ==========================================

@app.route("/api/access", methods=["POST"])
def access():

    data = request.get_json(silent=True) or {}

    device_id = data.get("device_id")

    if not isinstance(device_id, str) or not device_id.strip():

        return jsonify({
            "success": False,
            "message": "Enter a valid Device ID."
        }), 400

    if session.get("face_verified") is not True:

        return jsonify({
            "success": False,
            "message": "ACCESS DENIED - Complete face verification first."
        }), 403

    if session.get("trustee_approved") is not True:

        return jsonify({
            "success": False,
            "message": "ACCESS DENIED - Trustee approval is required."
        }), 403

    result = run_module(
        "paper_access",
        ["access_paper"],
        {
            "device_id": device_id.strip(),
            "biometric_verified": True,
            "trustee_approved": True
        }
    )

    return send_result(result)


# ==========================================
# SECURE DISTRIBUTION
# ==========================================

@app.route("/api/distribute", methods=["POST"])
def distribute():

    result = run_module(
        "multi_device_transfer",
        ["distribute_paper"]
    )

    return send_result(result)


# ==========================================
# TRUSTEE APPROVAL - CORRECTED
# ==========================================

@app.route("/api/trustee", methods=["POST"])
def trustee():

    session.pop("trustee_approved", None)

    data = request.get_json(silent=True) or {}

    trustee_ids = data.get("trustee_ids", "")

    if isinstance(trustee_ids, str):

        trustee_ids = trustee_ids.replace(",", " ").upper().split()

    if not isinstance(trustee_ids, list) or not trustee_ids:

        return jsonify({
            "success": False,
            "approved": False,
            "message": "Enter valid trustee IDs."
        }), 400

    try:

        # Reload the module to avoid using an old imported version.
        sys.path.insert(0, str(SECURITY_DIR))
        importlib.invalidate_caches()

        module = importlib.import_module("trustee_approval")
        module = importlib.reload(module)

        checker = getattr(
            module,
            "check_trustee_approval",
            None
        )

        if not callable(checker):

            return jsonify({
                "success": False,
                "approved": False,
                "message": "check_trustee_approval function not found.",
                "module_file": str(module.__file__)
            }), 500

        result = checker(
            approved_trustees=trustee_ids
        )

        # Handle Boolean result.
        if isinstance(result, bool):

            approved = result

            message = (
                "Trustee approval successful."
                if approved
                else "Trustee approval denied. Check the Trustee IDs."
            )

        # Handle dictionary result.
        elif isinstance(result, dict):

            approved = (
                result.get("success") is True
                and result.get("approved", True) is not False
            )

            message = result.get(
                "message",
                "Trustee approval successful."
                if approved
                else "Trustee approval denied."
            )

        else:

            approved = False
            message = "Invalid response from trustee approval module."

        if approved:

            session["trustee_approved"] = True

            record_audit_activity(
                "Trustee Approval",
                "SYSTEM",
                True
            )

            return jsonify({
                "success": True,
                "approved": True,
                "message": message
            })

        record_audit_activity(
            "Trustee Approval",
            "SYSTEM",
            False
        )

        return jsonify({
            "success": False,
            "approved": False,
            "message": message,
            "module_file": str(module.__file__)
        }), 400

    except Exception as error:

        traceback.print_exc()

        record_audit_activity(
            "Trustee Approval",
            "SYSTEM",
            False
        )

        return jsonify({
            "success": False,
            "approved": False,
            "message": "Trustee approval error: " + str(error)
        }), 500


# ==========================================
# TIME-BASED PAPER RELEASE
# ==========================================

@app.route("/api/release", methods=["POST"])
def release():

    result = run_module(
        "paper_release",
        ["release_paper"]
    )

    return send_result(result)


# ==========================================
# OFFLINE RETRIEVAL
# ==========================================

@app.route("/api/offline", methods=["POST"])
def offline():

    data = request.get_json(silent=True) or {}

    device_id = data.get("device_id")

    if not device_id:

        return jsonify({
            "success": False,
            "message": "Enter a device ID."
        }), 400

    result = run_module(
        "offline_retrieval",
        ["retrieve_offline_paper"],
        {
            "device_id": device_id
        }
    )

    return send_result(result)


# ==========================================
# AUDIT LOGS
# ==========================================

@app.route("/api/audit", methods=["GET", "POST"])
def audit():

    result = run_module(
        "audit_logs",
        ["get_audit_logs"]
    )

    if isinstance(result, dict) and result.get("success") is False:

        return jsonify({
            "success": False,
            "message": result.get("message", "Unable to retrieve audit logs."),
            "logs": []
        }), 500

    if not isinstance(result, list):

        return jsonify({
            "success": False,
            "message": "Invalid audit log response.",
            "logs": []
        }), 500

    return jsonify({
        "success": True,
        "message": (
            "Audit logs retrieved successfully."
            if result
            else "No audit logs available."
        ),
        "logs": result
    })


# ==========================================
# LOGOUT
# ==========================================

@app.route("/api/logout", methods=["POST"])
def logout():

    session.clear()

    return jsonify({
        "success": True,
        "message": "Session cleared. Face verification is required again."
    })


# ==========================================
# START APPLICATION
# ==========================================

if __name__ == "__main__":

    print("===================================")
    print("        GHOST PAPER WEB APP")
    print("===================================")
    print("Project directory:", BASE_DIR)
    print("Template directory:", TEMPLATE_DIR)
    print("Static directory:", STATIC_DIR)
    print("Website: http://127.0.0.1:5000")

    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True,
        use_reloader=False
    )


import cv2
import numpy as np
from pathlib import Path
import time

# ==========================================
# PATH CONFIGURATION
# ==========================================

FILE_DIR = Path(__file__).resolve().parent

if FILE_DIR.name.lower() == "security":
    BASE_DIR = FILE_DIR.parent
else:
    BASE_DIR = FILE_DIR

DATA_DIR = BASE_DIR / "data"
MODEL_FILE = DATA_DIR / "face_model.yml"

# ==========================================
# FACE SETTINGS
# ==========================================

FACE_SIZE = (200, 200)
REQUIRED_SAMPLES = 30

# Lower LBPH confidence means a closer match.
# This is a starting threshold; check the displayed
# confidence values during verification.
CONFIDENCE_LIMIT = 80


def get_camera():
    camera = cv2.VideoCapture(0)

    if not camera.isOpened():
        camera.release()
        raise RuntimeError("Webcam could not be opened.")

    return camera


def get_face_detector():
    cascade_path = (
        cv2.data.haarcascades +
        "haarcascade_frontalface_default.xml"
    )

    detector = cv2.CascadeClassifier(cascade_path)

    if detector.empty():
        raise RuntimeError("Face detector could not be loaded.")

    return detector


# ==========================================
# FACE REGISTRATION
# ==========================================

def register_face():

    if MODEL_FILE.exists():
        return (
            "ACCESS DENIED - A face is already registered. "
            "Only one person is allowed."
        )

    DATA_DIR.mkdir(parents=True, exist_ok=True)

    camera = None
    samples = []

    try:
        camera = get_camera()
        detector = get_face_detector()

        print("Look directly at the webcam.")
        print("Registering face. Press Q to cancel.")

        start_time = time.time()
        frame_count = 0

        while len(samples) < REQUIRED_SAMPLES:

            if time.time() - start_time > 45:
                break

            success, frame = camera.read()

            if not success:
                break

            gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)

            faces = detector.detectMultiScale(
                gray,
                scaleFactor=1.1,
                minNeighbors=5,
                minSize=(100, 100)
            )

            if len(faces) == 1:
                x, y, w, h = faces[0]

                face = gray[y:y+h, x:x+w]
                face = cv2.resize(face, FACE_SIZE)

                frame_count += 1

                if frame_count % 3 == 0:
                    samples.append(face)

                cv2.rectangle(
                    frame,
                    (x, y),
                    (x+w, y+h),
                    (0, 255, 0),
                    2
                )

            cv2.putText(
                frame,
                f"Samples: {len(samples)}/{REQUIRED_SAMPLES}",
                (10, 30),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.7,
                (0, 255, 0),
                2
            )

            cv2.imshow("Ghost Paper - Face Registration", frame)

            if cv2.waitKey(1) & 0xFF == ord("q"):
                break

        if len(samples) < REQUIRED_SAMPLES:
            return "Registration failed. Please try again."

        recognizer = cv2.face.LBPHFaceRecognizer_create()

        labels = np.zeros(len(samples), dtype=np.int32)

        recognizer.train(samples, labels)
        recognizer.save(str(MODEL_FILE))

        return "REGISTRATION SUCCESSFUL - One person's face is registered."

    except Exception as error:
        return "Registration error: " + str(error)

    finally:
        if camera is not None:
            camera.release()

        cv2.destroyAllWindows()


# ==========================================
# FACE VERIFICATION
# ==========================================

def verify_face():

    if not MODEL_FILE.exists():
        return "ACCESS DENIED - No face is registered."

    camera = None

    try:
        recognizer = cv2.face.LBPHFaceRecognizer_create()
        recognizer.read(str(MODEL_FILE))

        detector = get_face_detector()
        camera = get_camera()

        successful_matches = 0
        start_time = time.time()

        print("Face verification started.")
        print("Look directly at the webcam.")

        while time.time() - start_time < 20:

            success, frame = camera.read()

            if not success:
                break

            gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)

            faces = detector.detectMultiScale(
                gray,
                scaleFactor=1.1,
                minNeighbors=5,
                minSize=(100, 100)
            )

            if len(faces) == 1:

                x, y, w, h = faces[0]

                face = gray[y:y+h, x:x+w]
                face = cv2.resize(face, FACE_SIZE)

                label, confidence = recognizer.predict(face)

                print("Face confidence:", round(confidence, 2))

                if label == 0 and confidence <= CONFIDENCE_LIMIT:
                    successful_matches += 1
                    message = (
                        f"Face matched: {confidence:.1f}"
                    )
                else:
                    successful_matches = 0
                    message = (
                        f"Face not matched: {confidence:.1f}"
                    )

                cv2.rectangle(
                    frame,
                    (x, y),
                    (x+w, y+h),
                    (0, 255, 0),
                    2
                )

                cv2.putText(
                    frame,
                    message,
                    (10, 30),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    0.6,
                    (0, 255, 0),
                    2
                )

                if successful_matches >= 5:
                    return "ACCESS GRANTED - Face matched successfully."

            else:
                successful_matches = 0

                message = (
                    "No face detected"
                    if len(faces) == 0
                    else "Multiple faces detected"
                )

                cv2.putText(
                    frame,
                    message,
                    (10, 30),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    0.6,
                    (0, 0, 255),
                    2
                )

            cv2.imshow("Ghost Paper - Face Verification", frame)

            if cv2.waitKey(10) & 0xFF == ord("q"):
                return "ACCESS DENIED - Verification cancelled."

        return "ACCESS DENIED - Face not verified."

    except Exception as error:
        return "Verification error: " + str(error)

    finally:
        if camera is not None:
            camera.release()

        cv2.destroyAllWindows()

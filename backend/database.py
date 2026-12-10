import sqlite3
from pathlib import Path


DB_PATH = Path(__file__).resolve().parent / "ghostpaper.db"


def get_connection():

    conn = sqlite3.connect(DB_PATH)

    conn.row_factory = sqlite3.Row

    conn.execute("PRAGMA foreign_keys = ON")

    return conn


def initialize_database():

    conn = get_connection()

    try:

        with conn:

            # ==========================================
            # QUESTION BANK
            # ==========================================

            conn.execute("""
                CREATE TABLE IF NOT EXISTS questions (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    topic INTEGER NOT NULL
                        CHECK(topic BETWEEN 1 AND 10),
                    setter_id INTEGER NOT NULL
                        CHECK(setter_id BETWEEN 1 AND 40),
                    question_text TEXT NOT NULL,
                    difficulty REAL NOT NULL,
                    marks INTEGER NOT NULL DEFAULT 1
                        CHECK(marks = 1)
                )
            """)


            # ==========================================
            # USER ACCOUNTS
            # ==========================================

            conn.execute("""
                CREATE TABLE IF NOT EXISTS users (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    username TEXT UNIQUE NOT NULL,
                    password_hash TEXT NOT NULL,
                    full_name TEXT NOT NULL,
                    role TEXT NOT NULL CHECK(
                        role IN ('sender', 'receiver', 'trustee')
                    ),
                    is_active INTEGER NOT NULL DEFAULT 1
                        CHECK(is_active IN (0, 1)),
                    created_at TEXT NOT NULL
                        DEFAULT CURRENT_TIMESTAMP
                )
            """)


            # ==========================================
            # AUTHENTICATION SESSIONS
            # ==========================================

            conn.execute("""
                CREATE TABLE IF NOT EXISTS sessions (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    user_id INTEGER NOT NULL,
                    token_hash TEXT UNIQUE NOT NULL,
                    created_at TEXT NOT NULL
                        DEFAULT CURRENT_TIMESTAMP,
                    expires_at INTEGER NOT NULL,
                    FOREIGN KEY (user_id)
                        REFERENCES users(id) ON DELETE CASCADE
                )
            """)


            # ==========================================
            # EXAMINATION BATCHES
            # ==========================================

            conn.execute("""
                CREATE TABLE IF NOT EXISTS exam_batches (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    batch_id TEXT UNIQUE NOT NULL,
                    batch_name TEXT NOT NULL,
                    total_papers INTEGER NOT NULL
                        CHECK(total_papers BETWEEN 1 AND 500),
                    questions_per_paper INTEGER NOT NULL
                        DEFAULT 90 CHECK(questions_per_paper = 90),
                    fairness_passed INTEGER NOT NULL
                        CHECK(fairness_passed IN (0, 1)),
                    fairness_results TEXT NOT NULL,
                    created_by INTEGER NOT NULL,
                    created_at TEXT NOT NULL
                        DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (created_by)
                        REFERENCES users(id)
                )
            """)


            # ==========================================
            # GENERATED EXAMINATION PAPERS
            # ==========================================

            conn.execute("""
                CREATE TABLE IF NOT EXISTS exam_papers (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    paper_id TEXT UNIQUE NOT NULL,
                    batch_id INTEGER NOT NULL,
                    paper_number INTEGER NOT NULL
                        CHECK(paper_number BETWEEN 1 AND 500),
                    total_questions INTEGER NOT NULL
                        DEFAULT 90 CHECK(total_questions = 90),
                    total_marks INTEGER NOT NULL
                        DEFAULT 90 CHECK(total_marks = 90),
                    question_signature TEXT NOT NULL,
                    created_at TEXT NOT NULL
                        DEFAULT CURRENT_TIMESTAMP,
                    UNIQUE(batch_id, paper_number),
                    UNIQUE(batch_id, question_signature),
                    UNIQUE(id, batch_id),
                    FOREIGN KEY (batch_id)
                        REFERENCES exam_batches(id)
                )
            """)


            # ==========================================
            # PAPER QUESTION MAPPING
            # ==========================================

            conn.execute("""
                CREATE TABLE IF NOT EXISTS paper_questions (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    paper_id INTEGER NOT NULL,
                    question_id INTEGER NOT NULL,
                    question_number INTEGER NOT NULL
                        CHECK(question_number BETWEEN 1 AND 90),
                    UNIQUE(paper_id, question_id),
                    UNIQUE(paper_id, question_number),
                    FOREIGN KEY (paper_id)
                        REFERENCES exam_papers(id),
                    FOREIGN KEY (question_id)
                        REFERENCES questions(id)
                )
            """)


            # ==========================================
            # EXAMINATION CENTRES
            # ==========================================

            conn.execute("""
                CREATE TABLE IF NOT EXISTS exam_centres (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    centre_id TEXT UNIQUE NOT NULL,
                    centre_name TEXT NOT NULL,
                    location TEXT NOT NULL,
                    is_active INTEGER NOT NULL DEFAULT 1
                        CHECK(is_active IN (0, 1)),
                    created_at TEXT NOT NULL
                        DEFAULT CURRENT_TIMESTAMP
                )
            """)


            # ==========================================
            # RECEIVER-CENTRE ACCOUNT MAPPING
            # ==========================================

            conn.execute("""
                CREATE TABLE IF NOT EXISTS receiver_centres (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    user_id INTEGER UNIQUE NOT NULL,
                    centre_id INTEGER NOT NULL,
                    mapped_at TEXT NOT NULL
                        DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (user_id)
                        REFERENCES users(id) ON DELETE CASCADE,
                    FOREIGN KEY (centre_id)
                        REFERENCES exam_centres(id)
                )
            """)


            # ==========================================
            # CENTRE-SPECIFIC PAPER ASSIGNMENTS
            # ==========================================

            conn.execute("""
                CREATE TABLE IF NOT EXISTS paper_assignments (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    batch_id INTEGER NOT NULL,
                    paper_id INTEGER NOT NULL UNIQUE,
                    centre_id INTEGER NOT NULL,
                    assigned_by INTEGER NOT NULL,
                    assigned_at TEXT NOT NULL
                        DEFAULT CURRENT_TIMESTAMP,
                    UNIQUE(batch_id, centre_id),
                    FOREIGN KEY (batch_id)
                        REFERENCES exam_batches(id),
                    FOREIGN KEY (paper_id, batch_id)
                        REFERENCES exam_papers(id, batch_id),
                    FOREIGN KEY (centre_id)
                        REFERENCES exam_centres(id),
                    FOREIGN KEY (assigned_by)
                        REFERENCES users(id)
                )
            """)


            # ==========================================
            # SYSTEM AUDIT LOGS
            # ==========================================

            conn.execute("""
                CREATE TABLE IF NOT EXISTS audit_logs (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,

                    user_id INTEGER,

                    username TEXT NOT NULL
                        DEFAULT 'anonymous',

                    role TEXT NOT NULL
                        DEFAULT 'unknown'
                        CHECK(
                            role IN (
                                'sender',
                                'receiver',
                                'trustee',
                                'system',
                                'unknown'
                            )
                        ),

                    action TEXT NOT NULL,

                    resource_id TEXT,

                    status TEXT NOT NULL
                        CHECK(
                            status IN (
                                'success',
                                'failed',
                                'denied'
                            )
                        ),

                    details TEXT NOT NULL DEFAULT '',

                    created_at TEXT NOT NULL
                        DEFAULT CURRENT_TIMESTAMP,

                    FOREIGN KEY (user_id)
                        REFERENCES users(id) ON DELETE SET NULL
                )
            """)


            # ==========================================
            # EXISTING DATABASE INDEXES
            # ==========================================

            conn.execute("""
                CREATE INDEX IF NOT EXISTS idx_papers_batch
                ON exam_papers(batch_id)
            """)

            conn.execute("""
                CREATE INDEX IF NOT EXISTS idx_paper_questions_paper
                ON paper_questions(paper_id)
            """)

            conn.execute("""
                CREATE INDEX IF NOT EXISTS idx_assignments_centre
                ON paper_assignments(centre_id)
            """)

            conn.execute("""
                CREATE INDEX IF NOT EXISTS idx_receiver_centres
                ON receiver_centres(centre_id)
            """)


            # ==========================================
            # AUDIT LOG INDEXES
            # ==========================================

            conn.execute("""
                CREATE INDEX IF NOT EXISTS idx_audit_user
                ON audit_logs(user_id)
            """)

            conn.execute("""
                CREATE INDEX IF NOT EXISTS idx_audit_action
                ON audit_logs(action)
            """)

            conn.execute("""
                CREATE INDEX IF NOT EXISTS idx_audit_status
                ON audit_logs(status)
            """)

            conn.execute("""
                CREATE INDEX IF NOT EXISTS idx_audit_created_at
                ON audit_logs(created_at)
            """)

            conn.execute("""
                CREATE INDEX IF NOT EXISTS idx_audit_role
                ON audit_logs(role)
            """)


    finally:

        conn.close()


    print("GhostPaper Database Initialized Successfully!")


if __name__ == "__main__":

    initialize_database()
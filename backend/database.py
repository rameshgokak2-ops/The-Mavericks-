
import sqlite3
from pathlib import Path

DB_PATH = Path(__file__).resolve().parent / "ghostpaper.db"

def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn

def initialize_database():
    with get_connection() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS questions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                topic INTEGER NOT NULL CHECK(topic BETWEEN 1 AND 10),
                setter_id INTEGER NOT NULL CHECK(setter_id BETWEEN 1 AND 40),
                question_text TEXT NOT NULL,
                difficulty REAL NOT NULL,
                marks INTEGER NOT NULL DEFAULT 1
                    CHECK(marks = 1)
            )
        """)

    print("GhostPaper Database Initialized Successfully!")

if __name__ == "__main__":
    initialize_database()


import csv
import random
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
OUTPUT_FILE = BASE_DIR / "data" / "questions.csv"

topics = {
    "DBMS": [
        ("What is a database?", "An organized collection of data."),
        ("What is SQL?", "Structured Query Language."),
        ("What is a primary key?", "A field that uniquely identifies a record.")
    ],
    "Operating Systems": [
        ("What is an operating system?", "Software that manages computer resources."),
        ("What is a process?", "A program in execution."),
        ("What is multitasking?", "Running multiple tasks at the same time.")
    ],
    "Computer Networks": [
        ("What is a computer network?", "A group of connected computers."),
        ("What is an IP address?", "A logical address of a device."),
        ("What is a router?", "A device that forwards network packets.")
    ],
    "Data Structures": [
        ("What is an array?", "A collection of elements stored in sequence."),
        ("What is a stack?", "A Last In First Out data structure."),
        ("What is a queue?", "A First In First Out data structure.")
    ],
    "Algorithms": [
        ("What is an algorithm?", "A step-by-step problem-solving procedure."),
        ("What is binary search?", "A searching method that divides a sorted list."),
        ("What is sorting?", "Arranging data in a particular order.")
    ],
    "Python Programming": [
        ("What is Python?", "A high-level programming language."),
        ("What is a variable?", "A named storage location for a value."),
        ("What is a function?", "A reusable block of code.")
    ],
    "Software Engineering": [
        ("What is software engineering?", "A systematic approach to software development."),
        ("What is testing?", "Checking software for errors."),
        ("What is debugging?", "Finding and fixing program errors.")
    ],
    "Computer Organization": [
        ("What is CPU?", "Central Processing Unit."),
        ("What is RAM?", "Random Access Memory."),
        ("What is cache memory?", "A small, fast memory near the CPU.")
    ],
    "Theory of Computation": [
        ("What is an automaton?", "An abstract model of computation."),
        ("What is a DFA?", "A Deterministic Finite Automaton."),
        ("What is a finite state?", "One of a limited number of machine states.")
    ],
    "Artificial Intelligence": [
        ("What is artificial intelligence?", "The ability of machines to perform intelligent tasks."),
        ("What is machine learning?", "A method where computers learn from data."),
        ("What is an intelligent agent?", "An entity that observes and acts in an environment.")
    ]
}

difficulties = ["Easy", "Medium", "Hard"]

BASE_QUESTIONS = 3000
SETTERS = [f"S{i:03d}" for i in range(1, 41)]

rows = []
question_number = 1

for topic, question_list in topics.items():
    for i in range(300):
        question, answer = question_list[i % len(question_list)]

        rows.append({
            "question_id": f"Q{question_number:04d}",
            "topic": topic,
            "question": f"{question} (Sample {i + 1})",
            "answer": answer,
            "difficulty": difficulties[i % 3],
            "setter_id": SETTERS[(question_number - 1) // 75]
        })

        question_number += 1

random.shuffle(rows)

with open(OUTPUT_FILE, "w", newline="", encoding="utf-8") as file:
    writer = csv.DictWriter(
        file,
        fieldnames=[
            "question_id",
            "topic",
            "question",
            "answer",
            "difficulty",
            "setter_id"
        ]
    )
    writer.writeheader()
    writer.writerows(rows)

print("Sample question bank created successfully!")
print("Total questions:", len(rows))
print("Total topics:", len(topics))
print("Total setters:", len(SETTERS))
print("Questions per setter: 75")
print("Saved at:", OUTPUT_FILE)

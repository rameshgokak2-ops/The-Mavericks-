
# GhostPaper Backend

**Team:** The Mavericks  
**Module:** Backend Development  
**Role:** Member 2 - Backend Developer

## Project Overview

GhostPaper is a Secure Examination Paper Management System
that automatically generates question papers based on
predefined constraints.

## Technologies Used

- Python
- FastAPI
- SQLite
- Uvicorn
- Python-dotenv
- Swagger UI

## Backend Features

- Automatic question paper generation
- Database containing 3000 questions
- 10 topics and 40 question setters
- API key authentication
- Secure environment configuration
- Duplicate question prevention
- REST API endpoints

## Question Paper Constraints

- Total questions: 90
- Questions per topic: 9
- Maximum questions per setter: 6
- No duplicate question IDs

### Difficulty Distribution

| Difficulty | Questions |
|------------|-----------|
| Level 1    | 20        |
| Level 2    | 20        |
| Level 3    | 20        |
| Level 4    | 20        |
| Level 5    | 10        |
| Total      | 90        |

## Installation

Run the following commands from the project root.

### Create Virtual Environment

```powershell
python -m venv .venv
```

### Activate Virtual Environment

```powershell
.\.venv\Scripts\Activate.ps1
```

### Install Dependencies

```powershell
pip install -r backend/requirements.txt
```

## Environment Configuration

Create a file named `.env` inside the backend folder.

Add the following variable:

```env
GHOSTPAPER_API_KEY=your_secret_api_key
```

Replace the placeholder with a strong random secret.
Never commit or publicly share the actual API key.

## Database Setup

For a fresh database, run:

```powershell
python -m backend.seed_questions
```

Verify the database:

```powershell
python -m backend.verify_questions
```

## Run Backend Server

```powershell
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

## API Endpoints

| Method | Endpoint | Authentication |
|--------|----------|----------------|
| GET | / | Not required |
| GET | /health | Not required |
| POST | /api/papers/generate | API key required |

## API Documentation

Swagger UI:

http://127.0.0.1:8000/docs

## API Authentication

The paper generation endpoint requires the following header:

```text
X-API-Key: your_secret_api_key
```

### Response Codes

- 200: Successful request
- 401: Invalid or missing API key
- 422: Paper generation or validation error

## Security Features

- Environment-based API key storage
- Secure API key comparison
- Protected paper generation endpoint
- Sensitive files excluded using .gitignore

Do not embed the secret API key in public frontend
JavaScript. Use a trusted server-side integration.

## Testing Completed

- Database verification
- Question paper generation
- Topic distribution verification
- Setter limit verification
- Difficulty distribution verification
- Duplicate question verification
- 10 consecutive paper generation tests
- Authorized API testing
- Unauthorized API testing
- Swagger API testing

## Development Status

Core backend implementation: Completed

Local backend testing: Completed

Team review and final integration: Pending

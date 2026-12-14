NexusFlow Backend API Documentation

Authentication API

Register User

Endpoint: "POST /api/auth/register"

Purpose: Creates a new user account.

Request Body

{
  "fullName": "Test User",
  "email": "test@example.com",
  "password": "Password123"
}

Validation Rules

- All fields are required.
- Email must have a valid format.
- Password must contain at least 8 characters.
- Duplicate email registrations are rejected.
- Passwords are hashed using bcryptjs before storage.

Successful Response

Status Code: 201 Created

Returns a registration success message and the newly created user's ID, name, and email.

Error Responses

- "400 Bad Request" — Missing fields, invalid email, short password, or existing user.
- "500 Internal Server Error" — Unexpected registration failure.

---

Health Check API

Server Health

Endpoint: "GET /api/health"

Used to verify that the NexusFlow backend API is responding.

Returns the API status and a health message.
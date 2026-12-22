# NexusFlow Backend API Documentation

## Authentication API

### Register User

**Endpoint:** POST `/api/auth/register`

**Purpose:** Creates a new user account.

**Request Body**

```json
{
  "fullName": "Test User",
  "email": "test@example.com",
  "password": "Password123"
}
```

**Validation Rules**

- All fields are required.
- Email must have a valid format.
- Password must contain at least 8 characters.
- Duplicate email registrations are rejected.
- Passwords are hashed using bcryptjs before storage.

**Successful Response**

Status Code: 201 Created

Returns a registration success message and the newly created user's ID, name, and email.

**Error Responses**

- 400 Bad Request — Missing fields, invalid email, short password, or existing user.
- 500 Internal Server Error — Unexpected registration failure.

---

## Health Check API

### Server Health

**Endpoint:** GET `/api/health`

Used to verify that the NexusFlow backend API is responding.

Returns the API status and a health message.

---

## Telemetry Management API

All telemetry endpoints require a valid JWT authentication token.

### 1. Add Telemetry

**Endpoint:** POST `/api/telemetry/:deviceId`

**Purpose:** Records temperature and humidity readings for a device owned by the logged-in user.

**Request Headers**

Authorization: Bearer YOUR_JWT_TOKEN

**Request Body**

```json
{
  "temperature": 28.5,
  "humidity": 65
}
```

**Validation Rules**

- Device ID must be valid.
- Temperature must be a valid number.
- Humidity must be a valid number between 0 and 100.
- The device must belong to the logged-in user.

**Successful Response**

Status Code: 201 Created

Returns a success message and the saved telemetry record.

---

### 2. Get Device Telemetry

**Endpoint:** GET `/api/telemetry/:deviceId`

**Purpose:** Fetches telemetry readings for a device owned by the logged-in user with pagination and date-range filtering.

**Request Headers**

Authorization: Bearer YOUR_JWT_TOKEN

**Query Parameters**

- `page`: Page number to retrieve. Default: 1.
- `limit`: Number of readings per page. Default: 10.
- Maximum limit: 100.
- `startDate`: Optional starting date in YYYY-MM-DD format.
- `endDate`: Optional ending date in YYYY-MM-DD format.

**Example**

GET `/api/telemetry/DEVICE_ID?page=1&limit=10`

GET `/api/telemetry/DEVICE_ID?startDate=2026-12-01&endDate=2026-12-22&page=1&limit=10`

**Features**

- Retrieves telemetry records page by page.
- Displays the latest readings first.
- Calculates total records and total pages.
- Supports custom page numbers and record limits.
- Filters readings using the selected date range.
- Includes the complete start and end dates.
- Validates date formats and date ranges.
- Applies pagination to filtered records.

**Successful Response**

Status Code: 200 OK

Returns device name, applied filters, pagination details, reading count, and telemetry records.

Example response:

```json
{
  "device": "Temperature Sensor",
  "filters": {
    "startDate": "2026-12-01",
    "endDate": "2026-12-22"
  },
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "totalRecords": 50,
    "limit": 10
  },
  "count": 10,
  "read
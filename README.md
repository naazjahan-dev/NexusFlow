# NexusFlow
Visual IoT Telemetry Dashboard and Rule Engine – Infotact Solutions Internship Project.
Backend Development Progress – 24 November 2026

- Continued backend setup and configuration for the NexusFlow project.
- Organized the backend structure into config, controllers, models, routes, and services.
- Configured the Node.js and Express backend environment.
- Set up MongoDB connection handling using Mongoose.
- Reviewed environment variable configuration for database connectivity.
- Worked on server configuration and backend startup troubleshooting.
- Identified and investigated a MongoDB connection configuration issue following server changes.
Backend API

NexusFlow backend provides authentication endpoints and health-check routes.

Health Check

- "GET /" — Checks whether the backend server is running.
- "GET /api/health" — Checks the API health status.

Authentication

- "POST /api/auth/register" — Registers a new user.

Registration Features

- Required field validation
- Email format validation
- Password length validation
- Duplicate user detection
- Password hashing using bcryptjs
- MongoDB integration using Mongoose

Backend Stack

- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- bcryptjs
Next Steps:

- Stabilize the server configuration.
- Verify MongoDB connectivity.
- Test backend endpoints.
- Begin connecting backend routes with the frontend.
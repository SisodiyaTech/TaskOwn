# TaskOwn Backend System Documentation

Welcome to the backend documentation for **TaskOwn**, a task management application designed to handle persistent daily tasks and scheduled special tasks with automatic instance generation, status tracking, and dashboard analytics.

This backend is built on the **Node.js** runtime using the **Express** framework and **MongoDB** (with **Mongoose ODM**). It features JWT authentication, rate limiting, and automated workflows for task recurrence.

---

## Table of Contents
1. [Architecture & System Flow](#1-architecture--system-flow)
2. [Technology Stack](#2-technology-stack)
3. [Project Structure](#3-project-structure)
4. [Environment Configuration](#4-environment-configuration)
5. [Database Schemas & Data Models](#5-database-schemas--data-models)
6. [Core Business Logic: Task Generation Process](#6-core-business-logic-task-generation-process)
7. [API Endpoints & Routing](#7-api-endpoints--routing)
8. [Setup & Running Instructions](#8-setup--running-instructions)

---

## 1. Architecture & System Flow

The backend follows a MVC/Service-oriented modular structure. Requests flow from client-side origins, pass through security and parser middlewares, are authenticated via JWT, mapped through routes, and handled by controllers that leverage database models and background services.

```mermaid
graph TD
    Client[Client Request] --> Security[Security Headers: Helmet & Rate Limiters]
    Security --> Cors[CORS & Compression Middlewares]
    Cors --> Parser[JSON & urlencoded Parsers]
    Parser --> Router{Route Match}
    
    Router -->|/api/users| UserRouter[User Route Router]
    Router -->|/api/tasks| TaskRouter[Task Route Router]
    
    UserRouter --> UserControllers[User Controllers]
    TaskRouter --> verifyJWT[JWT Verification Middleware]
    
    verifyJWT --> TaskControllers[Task Controllers]
    TaskControllers --> TaskServices[Task Service: Generation Engine]
    
    UserControllers --> DB[(MongoDB Database)]
    TaskControllers --> DB
    TaskServices --> DB
```

---

## 2. Technology Stack

The backend uses modern, lightweight Node.js packages to build a secure, efficient, and robust API:

*   **Express (v5.2.1)**: Web framework for routing and middleware management.
*   **Mongoose (v9.7.4)**: Object Data Modeling (ODM) library for MongoDB.
*   **jsonwebtoken (v9.0.3)**: Handles creation and verification of stateless JWTs.
*   **bcryptjs (v3.0.3)**: Secures user passwords using cryptographic salt hashing.
*   **helmet (v7.1.0)**: Enhances HTTP response headers for protection against common web vulnerabilities.
*   **compression (v1.7.4)**: Compresses response bodies using Gzip to optimize payload sizes.
*   **express-rate-limit (v7.1.5)**: Restricts repeated requests to registration and login routes to prevent brute-force attacks.
*   **cors (v2.8.6)**: Manages Cross-Origin Resource Sharing rules.
*   **nodemon (v3.1.14)**: Reloads the server automatically upon file modifications during development.

---

## 3. Project Structure

```directory
backend/
├── .env                     # Local environment configurations (ignored in git)
├── index.js                 # Entry point: Server configuration, middleware chain, DB connection
├── package.json             # NPM dependencies, scripts, and package metadata
├── package-lock.json        # Locked dependency tree
├── test-apis.md             # API verification requests and cURL command examples
└── src/
    ├── config/
    │   └── db.js            # MongoDB Mongoose database connection client
    ├── controllers/
    │   ├── task.controller.js # Request-response handlers for tasks & dashboard operations
    │   └── user.controller.js # Auth handlers (register, login, logout, profile)
    ├── middleware/
    │   └── auth.middleware.js # JWT validation & req.user injector middleware
    ├── models/
    │   ├── task.model.js       # Master Task Schema definition
    │   ├── taskInstance.model.js # Individual Task Instance Schema definition
    │   └── user.model.js       # User Schema definition
    ├── routers/
    │   ├── task.route.js    # Sub-router mapping task routes to task controllers
    │   └── user.route.js    # Sub-router mapping user routes to user controllers
    ├── service/
    │   └── task.service.js  # Core engine generating daily/special task instances
    └── utils/
        └── asyncHandler.js  # Promise-wrapper catching async controller exceptions
```

---

## 4. Environment Configuration

Create a `.env` file in the root of the `backend/` directory with the following variables:

```ini
PORT=3000
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/TaskOwn?retryWrites=true&w=majority
JWT_SECRET=your_jwt_secret_token_here
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

*   **PORT**: The network port the server listens on (defaults to 3000).
*   **MONGO_URI**: The connection string for your MongoDB Atlas cluster or local database.
*   **JWT_SECRET**: The private secret key used for signing and verifying JWT tokens.
*   **CLIENT_URL**: The URL of the frontend client (for CORS validation).
*   **NODE_ENV**: Controls error details shown in responses and static file serving (`production` or `development`).

---

## 5. Database Schemas & Data Models

### User Schema ([user.model.js](file:///e:/WebProject/TaskOwn/backend/src/models/user.model.js))
Represents a user account in the system:
*   `username` (String, required): Display name of the user.
*   `email` (String, required, unique): Unique address used for login.
*   `password` (String, required): Salted, hashed password.
*   `isAdmin` (Boolean, default: `false`): System privilege flag.

### Task (Master) Schema ([task.model.js](file:///e:/WebProject/TaskOwn/backend/src/models/task.model.js))
Represents a task blueprint that dictates how task instances should recur or schedule.
*   `title` (String, required, trimmed): Title of the task.
*   `description` (String, required, default: `""`): Detailed info.
*   `type` (String, required): Can be `"daily"` (recurs daily) or `"special"` (one-off date).
*   `specialDate` (Date, required only if type is `"special"`): The specific date on which the task runs.
*   `lastGeneratedDate` (Date, default: `null`): Tracks when the backend last generated a task instance for this master task.
*   `isActive` (Boolean, default: `true`): True if active and generating instances.
*   `isArchived` (Boolean, default: `false`): Tracks if user archived the task.
*   `deletedAt` (Date, default: `null`): Set when soft-deleted.
*   `user` (ObjectId, ref: `"User"`): Reference to the creator user.

### TaskInstance Schema ([taskInstance.model.js](file:///e:/WebProject/TaskOwn/backend/src/models/taskInstance.model.js))
Represents a specific, actionable task occurrence for a single date.
*   `task` (ObjectId, ref: `"Task"`): Reference to the master task blueprint.
*   `user` (ObjectId, ref: `"User"`): Reference to the assigned user.
*   `taskDate` (Date, required): Midnight-bound date representing the task day.
*   `status` (String, default: `"pending"`): Status of completion, enum: `["pending", "completed"]`.
*   `completedAt` (Date): Records the specific date-time the task was marked completed.
*   *Compound Index*: `{ task: 1, user: 1, taskDate: 1 }` (unique) enforces that only one instance of a master task can exist for a user on a given date.

---

## 6. Core Business Logic: Task Generation Process

When a client hits `GET /api/tasks/today` ([getTodayTasks](file:///e:/WebProject/TaskOwn/backend/src/controllers/task.controller.js#L132-L153)), the server runs code in `src/service/task.service.js` to ensure the database contains instances for all tasks starting from when they were last generated up to today.

```mermaid
flowchart TD
    Start[Client requests Today's Tasks] --> Auth[Verify JWT & Get User ID]
    Auth --> GenDaily[Call generateTodayDailyTasks]
    Auth --> GenSpecial[Call generateTodaySpecialTasks]
    
    subgraph Daily Task Generation
    GenDaily --> F1[Find active Daily Tasks for User]
    F1 --> LoopDaily[Loop through each Daily Task]
    LoopDaily --> HasGen{Has lastGeneratedDate?}
    HasGen -->|Yes| SetStart1[startDate = lastGeneratedDate + 1 day]
    HasGen -->|No| SetStart2[startDate = today at midnight]
    SetStart1 & SetStart2 --> DateLoop{Is startDate <= today?}
    DateLoop -->|Yes| PushOp[Push updateOne operations: upsert TaskInstance for startDate]
    PushOp --> IncDate[Add 1 day to startDate] --> DateLoop
    DateLoop -->|No| ExecBulk[Run bulkWrite operations]
    ExecBulk --> SaveTask[Update lastGeneratedDate = today & save Task]
    SaveTask --> LoopDailyNext[Proceed to next Task]
    end

    subgraph Special Task Generation
    GenSpecial --> F2[Find active Special Tasks scheduled between today and tomorrow]
    F2 --> LoopSpecial[Loop through each Special Task]
    LoopSpecial --> PushSpecialOp[Push updateOne operations: upsert TaskInstance for today]
    PushSpecialOp --> ExecSpecialBulk[Run bulkWrite operations]
    ExecSpecialBulk --> SaveSpecialTask[Update lastGeneratedDate = today & save Task]
    SaveSpecialTask --> LoopSpecialNext[Proceed to next Task]
    end

    LoopDailyNext & LoopSpecialNext --> Query[Query all 'pending' TaskInstances for today]
    Query --> Populate[Populate 'task' model fields]
    Populate --> Send[Send Task List JSON response to Client]
```

This dynamic catch-up generation ensures that even if a user does not log in for several days, all historical daily task instances will be correctly generated up to the current day when they next log in, maintaining accurate metrics.

---

## 7. API Endpoints & Routing

A detailed breakdown of all endpoint routes, payloads, and response patterns is located in [test-apis.md](file:///e:/WebProject/TaskOwn/backend/test-apis.md). Below is a summary:

### Authentication Router (`/api/users`)
*   `POST /register`: Registers a new user. Rate-limited to 100 requests per 15 minutes.
*   `POST /login`: Log in and retrieve a stateless JWT token. Rate-limited to 100 requests per 15 minutes.
*   `POST /logout`: Clears the authentication cookies.
*   `GET /profile`: Retrieves the user profile details (requires JWT).

### Task Router (`/api/tasks`) - *All require JWT Authentication*
*   `GET /`: Get all master tasks created by the user (excluding deleted tasks).
*   `POST /`: Create a new master task (daily or special).
*   `GET /today`: Generates and returns pending task instances for today.
*   `PUT /:id`: Updates a master task's metadata (title, description, details).
*   `DELETE /:id`: Deletes a master task and all its historical task instances.
*   `PATCH /complete/:id`: Marks a specific `TaskInstance` status as completed.
*   `PATCH /archive/:id`: Archives a master task.
*   `PATCH /restore/:id`: Restores an archived master task.
*   `PATCH /soft-delete/:id`: Soft-deletes a master task (sets `deletedAt` and sets `isActive` to false).
*   `DELETE /permanent/:id`: Permanently removes a master task and deletes all associated task instances.
*   `GET /dashboard`: Fetches total, pending, and completed task instance statistics.

---

## 8. Setup & Running Instructions

### Prerequisites
1.  **Node.js** (v18+ recommended)
2.  **MongoDB Database** (running locally or a cloud MongoDB Atlas account)

### Installation
From the root of the project, navigate to the `backend/` directory and install the node dependencies:
```bash
cd backend
npm install
```

### Running in Development Mode
To start the server with hot-reloading using `nodemon`:
```bash
npm run dev
```
The console will output:
```text
Server is running on port 3000 in development mode
MongoDB Connected: <cluster-host-name>
```

### Running in Production Mode
Ensure that your `.env` configuration file has `NODE_ENV=production`. In production, the backend server automatically acts as a web host and serves the pre-built frontend files (located at `../frontend/dist`).

1.  Build the frontend project first:
    ```bash
    cd ../frontend
    npm run build
    ```
2.  Navigate to the backend and start the production server:
    ```bash
    cd ../backend
    npm start
    ```
    The server will host the entire application (Vite bundle frontend + API endpoints) on the configured `PORT`.

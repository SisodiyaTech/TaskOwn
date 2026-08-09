# TaskOwn 📝

TaskOwn is a clean, modern task management system designed to handle daily recurring habits and scheduled one-off tasks.

What makes it unique is its **dynamic catch-up generation engine**. Instead of needing a cron job running 24/7, the backend automatically calculates and generates missing daily task instances whenever a user logs in. It also features JWT auth, rate limiting, and a glassmorphic dashboard with completion analytics.

Here is a quick overview of how the frontend and backend connect, how to set them up, and how the core logic works.

---

## 🛠️ The Tech Stack

### Frontend
- **React 19 & Vite** (Fast, modern client-side environment)
- **Tailwind CSS v4** (Clean, utility-first styling with glassmorphic visuals)
- **React Router v6** (For clean, client-side routing & auth-guarded routes)
- **Axios** (With interceptors to handle JWT attachments automatically)
- **Lucide React** (Crisp SVG icon pack)

### Backend
- **Node.js & Express** (Fast, un-opinionated API framework)
- **MongoDB & Mongoose** (NoSQL storage with structured schemas)
- **JSON Web Tokens (JWT)** (Stateless, cookie-based session verification)
- **Bcrypt.js** (Cryptographic password hashing)
- **Helmet, Compression, & Rate Limiter** (Security and speed production-ready defaults)

---

## 📂 Project Structure

```directory
TaskOwn/
├── backend/                     # Express & Mongoose API Server
│   ├── src/
│   │   ├── config/              # Database connection setup
│   │   ├── controllers/         # Request handlers (auth, tasks, dashboard stats)
│   │   ├── middleware/          # JWT validation & user injections
│   │   ├── models/              # Schemas (User, Master Task, TaskInstance)
│   │   ├── routers/             # API routing
│   │   ├── service/             # The task generation catch-up engine
│   │   └── utils/               # Async wrappers for handling server errors
│   ├── index.js                 # App entry point (Express middleware, server host)
│   ├── test-apis.md             # Curled request examples for testing
│   └── .env                     # Local environment variables (DB strings, JWT secret)
│
├── frontend/                    # Vite & React Client
│   ├── src/
│   │   ├── api/                 # Axios setup and endpoints mapping
│   │   ├── components/          # Reusable UI pieces (buttons, inputs, cards)
│   │   ├── context/             # App-wide states (Auth, Toasts/Alerts)
│   │   ├── layouts/             # Navigation bars & page templates
│   │   ├── pages/               # Dashboard, Login, Task pages, Profile, etc.
│   │   ├── routes/              # Protected & Public routing guards
│   │   ├── App.jsx              # Routing configurations
│   │   ├── index.css            # Styles, fonts, scrollbars, and Tailwind directives
│   │   └── main.jsx             # React DOM launcher
│   └── .env                     # Client environment variables (VITE_API_URL)
```

---

## 🚀 Getting Started

Let's get the project running locally on your computer.

### 1. Database Setup
Make sure you have a **MongoDB** database ready. This can be a local MongoDB instance or a free cluster on MongoDB Atlas.

### 2. Configure Environment Variables
You'll need a couple of configuration files to hook the frontend and backend together.

#### Backend Env (`backend/.env`)
Create a `.env` file inside the [backend](file:///e:/WebProject/TaskOwn/backend) folder:
```ini
PORT=3000
MONGO_URI=your_mongodb_connection_uri_here
JWT_SECRET=a_super_secret_random_string_here
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

#### Frontend Env (`frontend/.env`)
Create a `.env` file inside the [frontend](file:///e:/WebProject/TaskOwn/frontend) folder:
```ini
VITE_API_URL=http://localhost:3000/api
```

---

### 3. Run Locally (Development Mode)

Open two terminal windows to run both servers simultaneously:

#### Terminal 1: Start the Backend API
```bash
cd backend
npm install
npm run dev
```
The console will output:
> `Server is running on port 3000 in development mode`  
> `MongoDB Connected: <your-db-host>`

#### Terminal 2: Start the React Client
```bash
cd frontend
npm install
npm run dev
```
This launches the Vite dev server at [http://localhost:5173](http://localhost:5173). Open it in your browser!

---

### 4. Run in Production Mode
In production, the backend is configured to serve the pre-built React frontend static files. You only need a single server running!

1. Build the frontend client first:
   ```bash
   cd frontend
   npm run build
   ```
   This generates a production-optimized package in `frontend/dist/`.

2. Change your backend env to `NODE_ENV=production`.
3. Start the backend production server:
   ```bash
   cd backend
   npm start
   ```
The server will now host the static frontend files and the API endpoints under the same address on the configured `PORT` (usually `3000`).

---

## 🧠 System Architecture & Flow

Here is how requests travel from the client, through security layers, into routes, and eventually down to Mongoose & MongoDB:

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

## ⚡ Core Concept: Task Generation Engine

### Why this design?
Many applications rely on a backend cron job running at midnight to create daily task instances. However, if the server is down or if we want to save background resources, that approach is fragile.

**TaskOwn solves this dynamically:**
1. A **Master Task** acts as the blueprint (e.g. "Go to the gym every day" or "Pay credit card bill on Oct 10th").
2. **TaskInstances** are actual daily occurrences that users mark as done (status: `pending` or `completed`).
3. When you log in or view your dashboard, the API triggers a check. The engine looks at `lastGeneratedDate` on your active Master Tasks. If you missed a couple of days (e.g. you didn't log in over the weekend), it will automatically generate the missing `TaskInstance` documents up to "today".

Here is the exact catch-up flow:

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

---

## 🔒 Data Schema Blueprints

We have three core database models stored in MongoDB:

### 1. User ([user.model.js](file:///e:/WebProject/TaskOwn/backend/src/models/user.model.js))
Stores user credentials:
*   `username` & `email` (unique)
*   `password` (securely hashed via bcrypt)
*   `isAdmin` (defaults to `false`)

### 2. Task (Master Blueprint) ([task.model.js](file:///e:/WebProject/TaskOwn/backend/src/models/task.model.js))
The template for generating occurrences:
*   `type`: Either `"daily"` or `"special"` (one-off date)
*   `specialDate`: Date for special tasks
*   `lastGeneratedDate`: Tracks the catch-up generator state
*   `isActive` & `isArchived` & `deletedAt`: Controls if the template is active, archived, or soft-deleted

### 3. TaskInstance ([taskInstance.model.js](file:///e:/WebProject/TaskOwn/backend/src/models/taskInstance.model.js))
The actual task you mark as completed on a specific day:
*   `task`: Reference pointing back to the Master Task template
*   `taskDate`: Set to midnight of the target day
*   `status`: Either `"pending"` or `"completed"`
*   `completedAt`: Exact timestamp when checked off
*   *Unique Index*: A user can only have one instance per master task per date.

---

## 📡 API Endpoints Summary

For details on request bodies, headers, and quick testing curl commands, check out the comprehensive [API test guide](file:///e:/WebProject/TaskOwn/backend/test-apis.md). Here is the quick cheat sheet:

### Auth Endpoints (`/api/users`)
*   `POST /register` — Register a new user account (rate-limited)
*   `POST /login` — Log in and receive a secure JWT token (rate-limited)
*   `POST /logout` — Clear auth session
*   `GET /profile` — Retrieve current user details

### Task Endpoints (`/api/tasks`) — *All require a valid JWT*
*   `GET /` — Get active master tasks created by the user
*   `POST /` — Create a new master task blueprint (daily or special)
*   `GET /today` — Get today's instances (and run the catch-up engine)
*   `PUT /:id` — Update master task info
*   `DELETE /:id` — Soft-delete a master task and its future instances
*   `PATCH /complete/:id` — Toggle a specific task instance as completed
*   `PATCH /archive/:id` — Archive a master task
*   `PATCH /restore/:id` — Restore an archived master task
*   `PATCH /soft-delete/:id` — Soft-delete a task
*   `DELETE /permanent/:id` — Permanently delete master task and all its instances
*   `GET /dashboard` — Fetch completion metrics and analytics data

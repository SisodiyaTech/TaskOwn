# TaskOwn Frontend Client

The frontend client for **TaskOwn** is built using **React 19**, **Vite**, **Tailwind CSS v4**, **React Router v6**, and **Axios**.

It interfaces with the stateless JWT Express/Mongoose backend API, providing a secure, responsive, and glassmorphic user interface.

---

## Folder Structure

The frontend project strictly conforms to the requested clean layout:

```directory
frontend/
├── src/
│   ├── api/
│   │   ├── axios.js           # Reusable Axios instance with token interceptors
│   │   ├── auth.api.js        # Authentication endpoints (/users/*)
│   │   └── task.api.js        # Task blueprints and instances (/tasks/*)
│   ├── components/            # Shared UI components
│   ├── context/
│   │   ├── AuthContext.jsx    # Session verification and authentication provider
│   │   └── ToastContext.jsx   # Customizable notification service
│   ├── layouts/
│   │   ├── AppLayout.jsx      # Navigation sidebar, drawer, and headers
│   │   └── AuthLayout.jsx     # Centered registration and login containers
│   ├── pages/
│   │   ├── Dashboard.jsx      # Completion analytics, stats cards, and visual progress
│   │   ├── Login.jsx          # Login validation and session management
│   │   ├── MasterTasks.jsx    # CRUD interface for master task blueprints
│   │   ├── NotFound.jsx       # Custom 404 alert and redirect compass
│   │   ├── Profile.jsx        # Account privileges and user attributes details
│   │   ├── Register.jsx       # Password verification and user registration
│   │   └── TodayTasks.jsx     # Daily focal list where users mark today's tasks complete
│   ├── routes/
│   │   ├── ProtectedRoute.jsx # Restricts views to authenticated sessions
│   │   └── PublicRoute.jsx    # Redirects logged-in users away from auth cards
│   ├── App.jsx                # Main Router config & route-based lazy loading
│   ├── index.css              # Font definitions, scrollbars, and Tailwind CSS v4 directives
│   └── main.jsx               # Dom rendering bootstrapper
├── .env                       # Local environment variables
├── .env.example               # Template environment variables
├── package.json               # Package dependencies & scripts
└── README.md                  # Frontend documentation
```

---

## Important Dependencies

*   `react` (v19): Main user interface library.
*   `react-router-dom` (v6): Manages client-side routing, navigation, and protected routes.
*   `axios`: Promised-based HTTP client managing API communication with token injection.
*   `lucide-react`: Icon set for visual controls and indicators.
*   `tailwindcss` & `@tailwindcss/vite` (v4): Atomic utility styling.

---

## Environment Variables

Create a `.env` file in the root of the `frontend/` directory:

```env
VITE_API_URL=http://localhost:3000/api
```

*Note: Make sure this URL corresponds to the address where the backend is hosted. In production, this can point to `/api` if both frontend and backend are deployed together under the same origin.*

---

## Run & Build Instructions

### Installation
Navigate to the `frontend/` directory and install all node packages:
```bash
cd frontend
npm install
```

### Running Development Server
Start the development server with Hot Module Replacement (HMR):
```bash
npm run dev
```
By default, the application runs on [http://localhost:5173](http://localhost:5173).

### Building for Production
To bundle and optimize the project code:
```bash
npm run build
```
This generates build files inside `frontend/dist/`. The backend server (configured in `index.js`) is set up to automatically serve these files as static resources when running in production mode.

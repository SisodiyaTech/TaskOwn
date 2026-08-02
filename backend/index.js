import express from "express";
import dotenv from "dotenv";
import cors from "cors";
dotenv.config();

import connectDB from "./src/config/db.js";
import userRoutes from "./src/routers/user.route.js";
import taskRoutes from "./src/routers/task.route.js";

const app = express();
const PORT = process.env.PORT || 3000;

connectDB();

app.use(cors());

app.get("/", (req, res) => {
  res.send("API is running...");
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/api/users", userRoutes);
app.use("/api/tasks", taskRoutes);


app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

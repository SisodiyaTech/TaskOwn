import express from "express";
import dotenv from "dotenv";
import connectDB from "./src/config/db.js";
import userRoutes from "./src/routers/user.route.js";

const app = express();
const PORT = process.env.PORT || 3000;

dotenv.config();
connectDB();

app.get("/", (req, res) => {
  res.send("API is running...");
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/api/users", userRoutes);


app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

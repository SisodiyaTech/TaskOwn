import express from "express";
import {registerUser, loginUser , logout , getUserProfile} from "../controllers/user.controller.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/logout", logout);
router.get("/profile", getUserProfile);

export default router;
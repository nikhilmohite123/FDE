
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
const router = express.Router();
import chatRouter from "./chatbothRouter/route.js";
import tomatoRouter from "./tomatoRouter/router.js";
dotenv.config();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health Check Route
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Server is running 🚀"
    });
});

// Routes
app.use("/api", chatRouter);
app.use("/tomato", tomatoRouter);

// Server Configuration
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});


import express from "express";
import OpenAI from "openai";
import "dotenv/config";

const router = express.Router();

const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

// OpenAI service function
async function chatWithOpenAI(message) {
    const response = await client.responses.create({
        model: "gpt-5.6-luna",
        instructions: "Summarize the given complaint in exactly 2 concise lines. Preserve the key issue and important details. Do not invent information.",
        input: message
    });

    return response.output_text;
}

// POST Chat Message
router.post("/chat", async (req, res) => {
    try {
        const { message } = req.body;

        // Input validation
        if (!message || typeof message !== "string" || !message.trim()) {
            return res.status(400).json({
                success: false,
                message: "Message is required"
            });
        }

        const responseMessage = await chatWithOpenAI(message);

        return res.status(200).json({
            success: true,
            message: "Complaint summarized successfully",
            data: responseMessage
        });

    } catch (error) {
        console.error("OpenAI Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to summarize complaint"
        });
    }
});

// GET Chat History
router.get("/history", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Chat history fetched",
        data: []
    });
});

export default router;

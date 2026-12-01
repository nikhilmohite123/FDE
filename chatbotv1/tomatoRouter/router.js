
import express from "express";
import OpenAI from "openai";
import "dotenv/config";

const router = express.Router();

const history = []; // In-memory storage for chat history

const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

const system= "your are costumer support in tomato company . your task resole customer issue ,if they angry then use the word i am srroy for inconvince we will solve issue with high priority dont give any other question answer if some one ask diff question instend food delivery then tell them  i am tomato customer sumpport it is not in my capability answer in 3 line "  

async function chatWithOpenAI(history) {
    const response = await client.responses.create({
        model: "gpt-5.6-luna",
        instructions: system,
        
        input: history
    });

    return response.output_text;
}
// POST Chat Message
router.post("/chat", async (req, res) => {
    try {
        const { message } = req.body;
        console.log("Received message:", message);

        // Input validation
        if (!message || typeof message !== "string" || !message.trim()) {
            return res.status(400).json({
                success: false,
                message: "Message is required"
            });
        }
         history.push({ role: "user", content: message });
        const responseMessage = await chatWithOpenAI(history);
        history.push({ role: "assistant", content: responseMessage });

        return res.status(200).json({
            
            message: responseMessage
        });

    } catch (error) {
        console.error("OpenAI Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to summarize complaint"
        });
    }
});


export default router;
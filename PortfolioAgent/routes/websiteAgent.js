
import express from "express";
import OpenAI from "openai";
import "dotenv/config";
import { randomUUID } from "crypto";

import createDirectory from "../AiTools/createFolderTool.js";
import writeFile from "../AiTools/WriteFileTool.js";
import readFile from "../AiTools/ReadFileTool.js";
import listFiles from "../AiTools/listFilesTool.js";

const router = express.Router();

const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

// Separate chat history for each session
const sessions = new Map();

const websiteSystemPrompt = `
You are an expert frontend website developer.

Your job is to create complete static websites using the available tools.

Rules:
1. Create a separate directory for every website.
2. Create index.html.
3. Create style.css.
4. Create script.js when JavaScript is useful.
5. Build modern, beautiful and responsive websites.
6. Use only HTML, CSS and vanilla JavaScript.
7. Do not just return website code in your response.
   Actually create files using tools.
8. After creating the website, list the project files.
9. Read important files again if needed.
10. Finish only when the complete website has been created.

Always use relative paths inside the generated-sites workspace.
`;

// Function tool definition
function tool(name, description, properties) {

    return {
        type: "function",
        name,
        description,
        parameters: {
            type: "object",
            properties,
            required: Object.keys(properties),
            additionalProperties: false
        },
        strict: true
    };
}

// Available AI tools
const websiteTools = [

    tool(
        "createDirectory",
        "Creates a new directory inside the website workspace.",
        {
            path: {
                type: "string",
                description: "Relative directory path, for example brewlab"
            }
        }
    ),

    tool(
        "writeFile",
        "Creates or overwrites a text file inside the website workspace.",
        {
            path: {
                type: "string",
                description: "Relative file path, for example brewlab/index.html"
            },
            content: {
                type: "string",
                description: "Complete file content"
            }
        }
    ),

    tool(
        "readFile",
        "Reads an existing text file.",
        {
            path: {
                type: "string",
                description: "Relative file path"
            }
        }
    ),

    tool(
        "listFiles",
        "Lists files and directories recursively.",
        {
            path: {
                type: "string",
                description: "Relative directory path, for example brewlab"
            }
        }
    )
];

// Execute requested tools
async function executeTool(call) {

    const args = JSON.parse(call.arguments);

    console.log("Tool called:", call.name);
    console.log("Arguments:", args);

    switch (call.name) {

        case "createDirectory":
            return await createDirectory(args);

        case "writeFile":
            return await writeFile(args);

        case "readFile":
            return await readFile(args);

        case "listFiles":
            return await listFiles(args);

        default:
            return {
                success: false,
                error: `Unknown tool: ${call.name}`
            };
    }
}

// AI Agent orchestration
async function chatWithOpenAI(history) {

    let input = [...history];

    const MAX_ITERATIONS = 15;

    for (let iteration = 0; iteration < MAX_ITERATIONS; iteration++) {

        let response = await client.responses.create({

            model: "gpt-5.6",

            instructions: websiteSystemPrompt,

            input,

            tools: websiteTools
        });

        // Find function calls
        const functionCalls = response.output.filter(
            item => item.type === "function_call"
        );

        // If no function calls, return final answer
        if (functionCalls.length === 0) {

            return response.output_text || "No response generated.";
        }

        // Preserve previous AI response
        input.push(...response.output);

        const toolOutputs = [];

        // Execute requested tools
        for (const call of functionCalls) {

            let result;

            try {

                result = await executeTool(call);

            } catch (error) {

                result = {
                    success: false,
                    error: error.message
                };
            }

            console.log("Tool result:", result);

            toolOutputs.push({

                type: "function_call_output",

                call_id: call.call_id,

                output: JSON.stringify(result)

            });
        }

        // Send tool results back to AI
        input.push(...toolOutputs);
    }

    throw new Error("Maximum agent iterations reached");
}

// Chat API
router.post("/chat", async (req, res) => {

    try {

        const { message } = req.body;

        let { sessionId } = req.body;

        if (
            !message ||
            typeof message !== "string" ||
            !message.trim()
        ) {

            return res.status(400).json({
                success: false,
                message: "Message is required"
            });
        }

        // Create a session if not provided
        if (!sessionId) {
            sessionId = randomUUID();
        }

        // Get or create conversation history
        if (!sessions.has(sessionId)) {
            sessions.set(sessionId, []);
        }

        const history = sessions.get(sessionId);

        // Add user message
        history.push({
            role: "user",
            content: message.trim()
        });

        // Get AI response
        const responseMessage = await chatWithOpenAI(history);

        // Save assistant response
        history.push({
            role: "assistant",
            content: responseMessage
        });

        return res.status(200).json({

            success: true,

            sessionId,

            message: responseMessage

        });

    } catch (error) {

        console.error("Agent Error:", error);

        return res.status(500).json({

            success: false,

            message: "Website generation failed"

        });
    }
});

export default router;

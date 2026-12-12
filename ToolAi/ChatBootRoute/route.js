
import express from "express";
import OpenAI from "openai";
import "dotenv/config";
import { get_Calculate } from "./calculateTool.js";
import  getWeather from "./liveWeatherTool.js";
import getCoordinates from "./getLatLongTool.js";

const router = express.Router();




const tools = [
    {
        type: "function",
        name: "get_Calculate",
        description: "Perform basic mathematical calculations.",
        parameters: {
            type: "object",
            properties: {
                num1: {
                    type: "number",
                    description: "First number"
                },
                num2: {
                    type: "number",
                    description: "Second number"
                },
                operation: {
                    type: "string",
                    enum: ["add", "subtract", "multiply", "divide"],
                    description: "Mathematical operation"
                }
            },
            required: ["num1", "num2", "operation"],
            additionalProperties: false
        },
        strict: true
    },

    {
        type: "function",
        name: "getCoordinates",
        description: "Get latitude and longitude for a city. Returns matching locations if multiple cities have the same name.",
        parameters: {
            type: "object",
            properties: {
                city: {
                    type: "string",
                    description: "City name, for example Mumbai or Delhi"
                }
            },
            required: ["city"],
            additionalProperties: false
        },
        strict: true
    },
    {
        type: "function",
        name: "getWeather",
        description: "Get current weather using latitude and longitude.",
        parameters: {
            type: "object",
            properties: {
                latitude: {
                    type: "number",
                    description: "Latitude of the location"
                },
                longitude: {
                    type: "number",
                    description: "Longitude of the location"
                }
            },
            required: ["latitude", "longitude"],
            additionalProperties: false
        },
        strict: true
    }

];


const history = []; // In-memory storage for chat history


const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});


const system = `
You are an intelligent assistant with three tools.

1. get_Calculate:
   Use for mathematical calculations.

2. getCoordinates:
   Use when the user provides a city name
   and you need its latitude and longitude.

3. getWeather:
   Use to fetch current weather using
   latitude and longitude.

IMPORTANT RULES:

- If the user asks for weather by city name,
  first call getCoordinates.
- If multiple locations are returned,
  ask the user to select the correct location.
- If only one suitable location is returned,
  call getWeather with its latitude and longitude.
- Never invent coordinates or weather data.
- Explain weather results in natural language.
- For calculations, always use get_Calculate.
- If the request is unrelated to these tools,
  politely explain your capabilities.
`;


async function chatWithOpenAI(history) {
    let input = [...history];

    let response = await client.responses.create({
        model: "gpt-5.6",
        instructions: system,
        input,
        tools
    });

    // Continue until the model returns a normal text response
    while (true) {
        const functionCalls = response.output.filter(
            item => item.type === "function_call"
        );

        if (functionCalls.length === 0) {
            return response.output_text || "No response generated.";
        }

        // Preserve the model's previous response
        input.push(...response.output);

        const toolOutputs = [];


        for (const call of functionCalls) {
            const args = JSON.parse(call.arguments);

            let result;

            console.log("Tool called:", call.name);
            console.log("Arguments:", args);

            switch (call.name) {
                case "get_Calculate":
                    result = await get_Calculate(args);
                    break;

                case "getCoordinates":
                    result = await getCoordinates(args.city);
                    break;

                case "getWeather":
                    result = await getWeather(
                        args.latitude,
                        args.longitude
                    );
                    break;

                default:
                    result = {
                        error: `Unknown tool: ${call.name}`
                    };
            }

            console.log("Tool result:", result);

            toolOutputs.push({
                type: "function_call_output",
                call_id: call.call_id,
                output: JSON.stringify(result)
            });
        }


        // Send tool result back to OpenAI
        input.push(...toolOutputs);

        response = await client.responses.create({
            model: "gpt-5.6",
            instructions: system,
            input,
            tools
        });
    }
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

import express from "express";
import "dotenv/config";

import websiteAgent from "./routes/websiteAgent.js";
import { initializeWorkspace } from "./AiTools/workspace.js";

const app = express();

app.use(express.json({ limit: "5mb" }));

// Register routes
app.use("/api/website", websiteAgent);

// Start server
const PORT = process.env.PORT || 5000;

async function startServer() {

    try {

        await initializeWorkspace();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {

        console.error("Server initialization failed:", error);
        process.exit(1);
    }
}

startServer();


import fs from "fs/promises";
import path from "path";
import { safePath } from "./workspace.js";

export default async function writeFile({ path: relativePath, content }) {

    try {

        const filePath = safePath(relativePath);

        // Create parent directories if necessary
        await fs.mkdir(path.dirname(filePath), {
            recursive: true
        });

        // Write content into file
        await fs.writeFile(filePath, content, "utf-8");

        return {
            success: true,
            message: "File written successfully",
            path: relativePath
        };

    } catch (error) {

        return {
            success: false,
            error: error.message
        };
    }
}

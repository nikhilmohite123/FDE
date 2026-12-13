
import fs from "fs/promises";
import { safePath } from "./workspace.js";

export default async function readFile({ path: relativePath }) {

    try {

        const filePath = safePath(relativePath);

        const content = await fs.readFile(
            filePath,
            "utf-8"
        );

        return {
            success: true,
            path: relativePath,
            content
        };

    } catch (error) {

        return {
            success: false,
            error: error.message
        };
    }
}

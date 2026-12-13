
import fs from "fs/promises";
import { safePath } from "./workspace.js";

export default async function createDirectory({ path: relativePath }) {

    try {
        const directoryPath = safePath(relativePath);

        await fs.mkdir(directoryPath, {
            recursive: true
        });

        return {
            success: true,
            message: "Directory created successfully",
            path: relativePath
        };

    } catch (error) {

        return {
            success: false,
            error: error.message
        };
    }
}

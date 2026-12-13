
import fs from "fs/promises";
import path from "path";
import { safePath } from "./workspace.js";

export default async function listFiles({ path: relativePath }) {

    try {

        const directoryPath = safePath(relativePath);

        async function scanDirectory(currentPath) {

            const entries = await fs.readdir(
                currentPath,
                { withFileTypes: true }
            );

            const results = [];

            for (const entry of entries) {

                const fullPath = path.join(
                    currentPath,
                    entry.name
                );

                const relativeFilePath = path.relative(
                    directoryPath,
                    fullPath
                );

                if (entry.isSymbolicLink()) {
                    continue;
                }

                if (entry.isDirectory()) {

                    results.push({
                        name: entry.name,
                        path: relativeFilePath,
                        type: "directory"
                    });

                    const children = await scanDirectory(fullPath);

                    results.push(...children);

                } else if (entry.isFile()) {

                    results.push({
                        name: entry.name,
                        path: relativeFilePath,
                        type: "file"
                    });
                }
            }

            return results;
        }

        const files = await scanDirectory(directoryPath);

        return {
            success: true,
            files
        };

    } catch (error) {

        return {
            success: false,
            error: error.message
        };
    }
}

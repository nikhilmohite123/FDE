
import path from "path";
import fs from "fs/promises";

export const websiteWorkspace = path.resolve("generated-sites");

// Initialize the workspace directory
export async function initializeWorkspace() {
    await fs.mkdir(websiteWorkspace, { recursive: true });
}

// Validate and resolve a relative path
export function safePath(relativePath) {

    if (
        typeof relativePath !== "string" ||
        relativePath.includes("\0")
    ) {
        throw new Error("Invalid file path");
    }

    const resolved = path.resolve(
        websiteWorkspace,
        relativePath
    );

    const relative = path.relative(
        websiteWorkspace,
        resolved
    );

    // Block paths outside the workspace
    if (
        relative === ".." ||
        relative.startsWith(`..${path.sep}`) ||
        path.isAbsolute(relative)
    ) {
        throw new Error(
            "Access outside generated-sites is not allowed"
        );
    }

    return resolved;
}

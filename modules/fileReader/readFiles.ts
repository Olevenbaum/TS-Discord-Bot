// Development environment imports
import { readdirSync } from "fs";
import { basename, extname, join } from "path";
import type { Path } from "typescript/unstable/ast";

// Module imports
import { relativePath } from "./relativePath";

// Class & type imports
import type { Task } from "#types";

/**
 * Asynchronously reads all TypeScript and JavaScript files from {@linkcode directories | one or multiple directories}
 * and returns their default exports if existing. Files are read in parallel for better performance. To load the files,
 * {@link relativePath} is used to build the relative path from the working directory to each desired directory.
 *
 * IMPORTANT: Errors caused by invalid paths and normally caught by {@linkcode relativePath} are suppressed! Any path
 * that does not resolve to a valid path with {@linkcode relativePath} is skipped.
 *
 * @param directories One or more paths of directories to read files from.
 * @returns - The default export of each TypeScript and JavaScript file if existing.
 */
export async function readFiles<FileType>(directories: Path | Path[]): Promise<FileType[]> {
	if (!Array.isArray(directories)) {
		directories = [directories];
	}

	directories = [
		...new Set(
			directories
				.map((directory) => {
					try {
						return relativePath(directory);
					} catch {
						return;
					}
				})
				.filter((directory) => typeof directory !== "undefined"),
		),
	];

	/**
	 * Array of tasks, that return promises upon execution
	 * @see {@linkcode FileType}
	 * @see {@linkcode Task}
	 */
	const tasks: Task<FileType | undefined>[] = [];

	for (const directory of directories) {
		tasks.push(
			...readdirSync(directory)
				.filter(
					(fileName) =>
						(extname(fileName) === ".ts" && extname(basename(fileName, ".ts")) !== ".d") ||
						extname(fileName) === ".js",
				)
				.map((fileName) =>
					extname(fileName) === ".ts" ? basename(fileName, ".ts") : basename(fileName, ".js"),
				)
				.map(
					(moduleName) => async () =>
						(await import(join(directory, moduleName))).default as FileType | undefined,
				),
		);
	}

	return (await Promise.all(tasks.map((task) => task()))).filter((module) => typeof module !== "undefined");
}

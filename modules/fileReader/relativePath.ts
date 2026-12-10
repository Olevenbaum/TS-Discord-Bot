// Development environment imports
import { existsSync } from "fs";
import { join, relative, resolve } from "path";
import type { Path } from "typescript/unstable/ast";

/**
 * Creates the path of a {@linkcode destination | file or directory} relative to {@linkcode relativeTo}.
 * @param destination The path of the file or directory.
 * @param relativeTo The path of the directory the relative path is based on. Defaults to the current working
 * directory.
 * @returns - The relative path of the {@linkcode destination | file or directory}.
 * @throws - {@linkcode TypeError} in case either {@linkcode destination} or {@linkcode relativeTo} does not exists.
 */
export function relativePath(destination: Path, relativeTo?: Path): Path;

/**
 * Creates the path of a {@linkcode destination | file or directory} relative to the current working directory or vice
 * versa.
 * @param destination The path of the file or directory.
 * @param switchParameters Whether to switch the parameters.
 * @returns - The relative path of the file or directory.
 * @throws - {@linkcode TypeError} in case {@linkcode destination} does not exists.
 */
export function relativePath(destination: Path, switchParameters: boolean): Path;

/**
 * Creates the path of a {@linkcode destination | file or directory} relative to {@linkcode relativeTo} or vice versa.
 * @param destination The path of given file or directory.
 * @param relativeTo The path of the directory the relative path is based on. Defaults to the current working
 * directory.
 * @param switchParameters Whether to switch the parameters.
 * @returns - The relative path of the file or directory.
 * @throws - {@linkcode TypeError} in case either {@linkcode destination} or {@linkcode relativeTo} does not exists.
 */
export function relativePath(destination: Path, relativeTo: Path, switchParameters: boolean): Path;

export function relativePath(destination: Path, x?: Path | boolean, switchParameters: boolean = false) {
	/** Relative path overload parameter */
	const relativeTo = typeof x === "string" ? x : resolve();

	switchParameters = typeof x === "boolean" ? x : switchParameters;

	if (!existsSync(destination)) {
		throw TypeError(`Invalid path '${destination}'`);
	} else if (!existsSync(relativeTo)) {
		throw TypeError(`Invalid path '${relativeTo}'`);
	}

	/** Relative path of the file or directory */
	const relativePath = switchParameters ? relative(relativeTo, destination) : relative(destination, relativeTo);

	if (/^[\.\/\\]*$/.test(relativePath) && !/^[..[\/\\]*]*$/.test(destination)) {
		return join(relativeTo, destination);
	}

	return relativePath;
}

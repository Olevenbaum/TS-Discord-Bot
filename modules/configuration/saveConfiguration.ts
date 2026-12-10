// Development environment imports
import { writeFile } from "fs/promises";
import { format, resolveConfig } from "prettier";
import type { Path } from "typescript/unstable/ast";

// Module imports
import { serializeConfiguration } from "./serializeConfiguration";

// Data imports
import { configuration } from "#variables";
import { configurationPaths } from "./data";

/**
 * Saves the current {@linkcode configuration} as formatted JSON. Paths are stored separately and are not written to the
 * configuration file.
 * @param outputPath Path of the configuration file. Defaults to {@linkcode configurationPaths.configuration}.
 */
export async function saveConfiguration(outputPath: Path = configurationPaths.configuration): Promise<void> {
	/** Prettier formatting options of the project  */
	const formattingOptions = (await resolveConfig(outputPath)) ?? {};

	/** Current configuration, serialized and formatted, converted to `JSON` */
	const formattedConfiguration = await format(JSON.stringify(serializeConfiguration(configuration)), {
		...formattingOptions,
		filepath: outputPath,
		parser: "json",
	});

	writeFile(outputPath, formattedConfiguration, "utf8");
}

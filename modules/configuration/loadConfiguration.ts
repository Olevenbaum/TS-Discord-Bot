// Development environment imports
import type { Path } from "typescript/unstable/ast";

// External library imports
import { Collection } from "discord.js";

// Module imports
import { transformPreferences } from "./transformPreferences";

// Class & type imports
import type { Configuration, Paths, UnresolvedConfiguration } from "./types";

// Data imports
import { configurationPaths, defaultConfiguration, defaultPaths } from "./data";

/**
 * Loads a configuration file and adds default entries, if missing. The {@linkcode Configuration.botData} attribute is
 * parsed to an array type and the paths from the path file are merged into the configuration.
 * @param path Path of the configuration file
 * @param pathsPath Path of the path configuration file. Defaults to {@linkcode configurationPaths.configuration}.
 * @returns The configuration stored in the configuration file completed with missing entries by the default entries.
 * Defaults to {@linkcode configurationPaths.paths}
 */
export async function loadConfiguration(
	path: Path = configurationPaths.configuration,
	pathsPath: Path = configurationPaths.paths,
): Promise<Configuration> {
	/**
	 * Configuration loaded from configuration file
	 * @see {@linkcode Configuration}
	 */
	const configuration: UnresolvedConfiguration = await import(path);

	/** {@linkcode Path | Paths} to various key components of the bot */
	const paths: Paths = await import(pathsPath);

	return {
		...defaultConfiguration,
		...configuration,
		botData: new Collection(
			Array.isArray(configuration.botData)
				? configuration.botData.map((bot) => [bot.name, bot])
				: [[configuration.botData.name, configuration.botData]],
		),
		notifications:
			typeof configuration.notifications !== "boolean" && configuration.notifications
				? transformPreferences(configuration.notifications)
				: (configuration.notifications ?? (defaultConfiguration.notifications as boolean)),
		paths: { ...defaultPaths, ...paths },
	};
}

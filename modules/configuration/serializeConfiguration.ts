// Module imports
import { serializeNotifications } from "./serializeNotifications";

// Class & type imports
import type { Configuration, UnresolvedConfiguration } from "./types";

// Data imports
import { defaultConfiguration } from "./data";

/**
 * Converts runtime configuration data back to its JSON-compatible representation.
 * @param configuration
 * @returns
 * @see {@linkcode Configuration}
 * @see {@linkcode UnresolvedConfiguration}
 */
export function serializeConfiguration(configuration: Configuration): UnresolvedConfiguration {
	const { botData, database, notifications, paths, ...otherConfiguration } = configuration;
	void paths;

	const filtered: Omit<UnresolvedConfiguration, "botData" | "database"> = Object.fromEntries(
		Object.entries({ notifications: serializeNotifications(notifications), ...otherConfiguration }).filter(
			([key, value]) => {
				return value !== defaultConfiguration[key as keyof typeof defaultConfiguration];
			},
		),
	);

	return {
		...filtered,
		botData: [...botData.values()],
		database,
	};
}

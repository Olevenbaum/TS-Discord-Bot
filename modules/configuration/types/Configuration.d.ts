// External library imports
import { Collection } from "discord.js";

// Class & type imports
import type { OptionalKeys, WithRequired } from "#types";
import type { BotData } from "./BotData";
import type { UnresolvedConfiguration } from "./UnresolvedConfiguration";
import type { NotificationPreferences } from "./NotificationPreferences";
import type { Paths } from "./Paths";

/**
 * {@linkcode UnresolvedConfiguration} with no optional attributes.
 * @see {@linkcode UnresolvedConfiguration}
 */
type Configuration = Omit<
	WithRequired<UnresolvedConfiguration, OptionalKeys<UnresolvedConfiguration>>,
	"botData" | "notifications"
> & {
	/**
	 * Data of a single or multiple bots that can be started
	 * @see {@linkcode BotData}
	 * @see {@linkcode Collection}
	 */
	readonly botData: Collection<BotData["name"], BotData>;

	/** Notification preferences using runtime collections and sets. */
	notifications: boolean | NotificationPreferences;

	/**
	 * Paths of various files and directories used in the project
	 * @see {@linkcode Paths}
	 */
	readonly paths: Paths;
};

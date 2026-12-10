// External library imports
import type { Options } from "@sequelize/core";
import type { PostgresDialect } from "@sequelize/postgres";

// Class & type imports
import type { BotData } from "./BotData";
import type { UnresolvedNotificationPreferences } from "./UnresolvedNotificationPreferences";

/**
 * Represents the configuration data imported from a JSON file that specifies the bot's behavior and operational
 * parameters. This includes settings for interactions, notifications, updates, and various bot features.
 */
interface UnresolvedConfiguration {
	/** Cooldown in seconds between two autocomplete error notifications. */
	autocompleteErrorCooldown?: number;

	/** Whether commands should be updated automatically */
	autoUpdate?: boolean;

	/** Whether blocked users can interact with the bot */
	blockedUsers?: boolean;

	/**
	 * Data of a single or multiple bots that can be started
	 * @see {@linkcode BotData}
	 */
	readonly botData: BotData | BotData[];

	/** Whether other bots can interact with this bot */
	botInteraction?: boolean;

	/**
	 * Connection details to establish the connection to the database
	 * @see {@linkcode Options}
	 * @see {@linkcode PostgresDialect}
	 */
	readonly database: Options<PostgresDialect>;

	/** Whether console messages should be logged with a date prefix. The timestamp is always included */
	logDate?: boolean;

	/** Whether to save the log messages at least once a day and before the bot shuts down */
	logging?: boolean;

	/**
	 * General or specific preferences regarding notifications. Can be a simple boolean to enable/disable notifications
	 * or a more {@linkcode UnresolvedNotificationPreferences | complex fine-grained object} to specify detailed
	 * preferences.
	 *  @see {@linkcode UnresolvedNotificationPreferences}
	 */
	notifications?: boolean | UnresolvedNotificationPreferences;
}

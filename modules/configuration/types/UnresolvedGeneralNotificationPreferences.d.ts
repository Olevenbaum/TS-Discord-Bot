// External library imports
import type { Snowflake } from "discord.js";

// Module imports
import { LogType } from "#modules/notification";

/** General notification preferences that can be set globally and individually for each recipient. */
interface UnresolvedGeneralNotificationPreferences {
	/**
	 * Types of notification not to deliver
	 * @see {@linkcode LogType}
	 */
	excludedTypes?: LogType[];

	/** Whether to completely disable all notifications */
	disable?: true;

	/**
	 * Types of notification to deliver
	 * @see {@linkcode LogType}
	 */
	types?: LogType[];
}

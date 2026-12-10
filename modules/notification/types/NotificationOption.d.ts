// External library imports
import type { MessageCreateOptions } from "discord.js";

// Class & type imports
import { LogType } from "../classes";

/** Options to pass when sending a notification */
interface NotificationOption {
	/**
	 * Whether to send a notification on Discord. Defaults to `false`.
	 * @default `false`
	 */
	discord?: boolean;

	/**
	 * A message sent on Discord, if different messages are wished for console and Discord
	 * notification. Overwrites {@linkcode discord} to `true`, if present.
	 * @see {@linkcode MessageCreateOptions}
	 */
	discordMessage?: string | MessageCreateOptions;

	/**
	 * If the message is connected to an error, the error object can be passed to show the call-tree and error message.
	 * Overwrites {@linkcode type} to {@linkcode LogType.ERROR}, if present.
	 * @see {@linkcode Error}
	 */
	error?: Error;

	/**
	 * The type of the notification.
	 * @default - {@linkcode LogType.DEBUG}
	 * @see {@linkcode LogLevel}
	 */
	type?: LogType;
}

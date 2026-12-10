// External library imports
import type { Snowflake } from "discord.js";

// Data imports
import { TOKEN_VALIDATOR } from "#constants";

/**
 * Represents the essential configuration data required for a Discord bot to function properly. This includes
 * credentials and identifiers obtained from the
 * {@link https://discord.com/developers/applications | Discord Developer Portal} that authenticate the bot with
 * Discord's API.
 */
interface BotData {
	/**
	 * Application ID of the bot
	 * @see {@linkcode Snowflake}
	 */
	readonly applicationId: Snowflake;

	/**
	 * Name of the bot. This name is fetched after the first start up with this bot selected and can be used to start
	 * this specific bot.
	 */
	name: string;

	/** Public key of the bot */
	readonly publicKey: string;

	/**
	 * Verification token of the bot. Can only be shown once on the
	 * {@link https://discord.com/developers/applications | Discord Developer Portal}. If lost, create a new one. Make
	 * sure to keep it secret and never share it with anyone!
	 * @see {@linkcode BotToken}
	 * @see {@linkcode TOKEN_VALIDATOR}
	 */
	readonly token: string;
}

// External library imports
import { Client, GatewayIntentBits } from "discord.js";
import { type ModelStatic, Sequelize } from "@sequelize/core";
import { PostgresDialect } from "@sequelize/postgres";

// Module imports
import { ConsoleHandler } from "#modules/cli";
import { configurationPaths, saveConfiguration } from "#modules/configuration";
import { readFiles, relativePath } from "#modules/fileReader";
import { notify, LogType } from "#modules/notification";
import { updateAll } from "#modules/update";

// Data imports
import { configuration } from "#variables";

/**
 * Console interface for viewing logs and interacting with the bot directly through the command line.
 * @see {@linkcode ConsoleHandler}
 */
export const cli = new ConsoleHandler();

/**
 * Discord bot client instance with configured gateway intents. This client handles all Discord events.
 *
 * More information on events emitted by Discord can be found on the
 * {@link https://discord.com/developers/docs/events/overview | Discord Developer Portal}. To learn how to configure
 * your bots permissions, read about the
 * {@link https://discord.com/developers/docs/events/gateway#gateway-intents | Gateway Intents}.
 * @see {@linkcode Client}
 * @see {@linkcode GatewayIntentBits}
 */
export const client = new Client({
	intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent],
});

/**
 * Database connection instance initialized from configuration, or null if database configuration is not provided.
 * Provides access to the Sequelize ORM for database operations. The models are added when the application starts.
 * @see {@linkcode Sequelize}
 */
export const database: Sequelize<PostgresDialect> = new Sequelize({
	...configuration.database,
	dialect: PostgresDialect,
});

/**
 * Starts the Discord bot and initializes the CLI, handling database connection and authentication. The bot does not
 * start if the database is configured but cannot be reached. Supports multiple bot configurations. Automatically
 * updates event type files on startup.
 * @param botName Name of the bot to use when multiple bots are configured. A random bot starts if not set.
 */
export async function main(botName?: string): Promise<void> {
	notify("Bot is starting...", LogType.INFORMATION);

	await updateAll(["eventTypes"]);

	if (database) {
		try {
			database.addModels(await readFiles<ModelStatic>(configuration.paths.databaseModels));

			await database.authenticate();

			notify("Established connection to database", LogType.INFORMATION);

			await database.sync();
		} catch (error) {
			notify("Unable to set up the database:", { error: error as Error });

			return;
		}
	}

	/** Bot to start up */
	const bot =
		(botName
			? configuration.botData.find(
					(bot) => bot.name.normalize("NFKC").toLowerCase() === botName.normalize("NFKC").toLowerCase(),
				)
			: undefined) ?? configuration.botData.random();

	if (!bot) {
		notify("No valid bot configuration available", LogType.ERROR);

		return;
	}

	await client
		.login(bot.token)
		.then(async () => {
			await client.application?.fetch();

			bot.name = client.application?.name ?? bot.name;

			saveConfiguration(relativePath(configurationPaths.configuration));
		})
		.catch((error: Error) => {
			notify("Failed to login", { error });
		});
}

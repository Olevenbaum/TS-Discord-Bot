// Module imports
import { LogType, notify } from "#modules/notification";

// Class & type imports
import type { ConsoleCommand } from "#modules/cli";

// Data imports
import { cli, client, database } from "#application";

/** Console command to terminate the bot and exit the console */
const consoleCommand: ConsoleCommand = {
	aliases: ["END", "EXIT"],
	description: "Terminates the bot and exits the console",
	name: "QUIT",

	async execute() {
		await notify("Shutting down...", {
			discordMessage: `I'm tired and need to rest... See you! ZzZzZz...`,
			type: LogType.INFORMATION,
		});

		await client.destroy();
		await database.close();

		cli.saveLogs();
		cli.destroy();
	},
};

export default consoleCommand;

// External library imports
import { Events } from "discord.js";

// Module imports
import { notify, LogType } from "#modules/notification";
import { updateAll } from "#modules/update";

// Class & type imports
import type { SavedEvent } from "#types";

// Data imports
import { client } from "#application";

/**
 * Event handler for the Discord {@linkcode Events.ClientReady} event. Triggered once when the bot successfully connects
 * to Discord. Logs the bot's login status, updates all remaining files that were not loaded before and resets the CLI
 * focus color.
 * @see {@linkcode SavedEvent}
 */
export const clientReady: SavedEvent<Events.ClientReady> = {
	once: true,

	type: Events.ClientReady,

	async execute() {
		notify(`Client logged in as '${client.user!.username}'`, {
			discordMessage: `I've awaken, @member!`,
			type: LogType.SUCCESS,
		});

		updateAll(["eventTypes"], true);
	},
};

export default clientReady;

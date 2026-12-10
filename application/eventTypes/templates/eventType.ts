// External library imports
import { Events } from "discord.js";

// Class & type imports
import type { SavedEvent } from "#types";

/**
 * Template for Discord event handlers. Copy this file, implement the {@linkcode SavedEventType.execute} method for your
 * specific event and modify the {@linkcode SavedEventType.type} field to specify which Discord.js event this handler
 * responds to. The {@linkcode SavedEventType.once} flag determines if the handler should fire only once or repeatedly
 * for the same event.
 * @see {@linkcode SavedEventType}
 */
export const eventType: SavedEvent<Events> = {
	type: Events,

	async execute(): Promise<void> {},
};

export default eventType;

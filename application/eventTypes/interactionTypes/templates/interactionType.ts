// External library imports
import { type Interaction, InteractionType } from "discord.js";

// Class & type imports
import type { SavedInteractionType } from "#types";

/**
 * Template for interaction type handlers. Copy this file, implement the {@linkcode SavedInteractionType.execute} method
 * for your specific interaction type and modify the {@linkcode SavedInteractionType.type} field to specify which
 * interaction type this handler responds to. Each handler is responsible for routing to appropriate sub-handlers if
 * neccessary and managing error handling including feedback to the user.
 * @see {@linkcode SavedInteractionType}
 */
export const interactionType: SavedInteractionType = {
	type: InteractionType,

	async execute(interaction: Interaction) {},
};

export default interactionType;

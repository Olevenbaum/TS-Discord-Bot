// External library imports
import {
	ApplicationCommandType,
	AutocompleteInteraction,
	ChatInputCommandInteraction,
	SlashCommandBuilder,
} from "discord.js";

// Class & type imports
import type { SavedChatInputCommand } from "#types";

/** Template for chat input command */
export const chatInputCommand: SavedChatInputCommand = {
	data: new SlashCommandBuilder(),

	type: ApplicationCommandType.ChatInput,

	async autocomplete(interaction: AutocompleteInteraction) {},

	async execute(interaction: ChatInputCommandInteraction) {},
};

export default chatInputCommand;

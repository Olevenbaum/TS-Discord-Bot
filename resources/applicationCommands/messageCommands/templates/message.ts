// External library imports
import { ApplicationCommandType, ContextMenuCommandBuilder, MessageContextMenuCommandInteraction } from "discord.js";

// Class & type imports
import type { SavedMessageCommand } from "#types";

/** Template for message command */
export const messageCommand: SavedMessageCommand = {
	data: new ContextMenuCommandBuilder(),

	type: ApplicationCommandType.Message,

	async execute(interaction: MessageContextMenuCommandInteraction) {},
};

messageCommand.data.setType(messageCommand.type);

export default messageCommand;

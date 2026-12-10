// External library imports
import { ApplicationCommandType, ContextMenuCommandBuilder, UserContextMenuCommandInteraction } from "discord.js";

// Class & type imports
import type { SavedUserCommand } from "#types";

/** Template for user command */
export const userCommand: SavedUserCommand = {
	data: new ContextMenuCommandBuilder(),

	type: ApplicationCommandType.User,

	async execute(interaction: UserContextMenuCommandInteraction) {},
};

userCommand.data.setType(userCommand.type);

export default userCommand;

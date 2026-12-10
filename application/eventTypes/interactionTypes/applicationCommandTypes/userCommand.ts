// External library imports
import {
	ApplicationCommandType,
	bold,
	codeBlock,
	MessageFlags,
	Team,
	User,
	UserContextMenuCommandInteraction,
} from "discord.js";

// Module imports
import { notify, LogType } from "#modules/notification";

// Class & type imports
import type { SavedApplicationCommandType, SavedUserCommand } from "#types";

// Data imports
import { applicationCommands } from "#variables";

/**
 * Application command type handler for user context menu commands. Manages command execution for user-based
 * interactions, owner permission checks, and cooldown validation. Provides user feedback for unhandled commands and
 * manages error handling for command execution failures.
 * @see {@linkcode SavedApplicationCommandType}
 */
export const userCommandInteraction: SavedApplicationCommandType = {
	type: ApplicationCommandType.User,

	async execute(interaction: UserContextMenuCommandInteraction): Promise<void> {
		/**
		 * User command that was interacted with
		 * @see {@linkcode SavedUserCommand}
		 */
		const userCommand = applicationCommands[this.type]?.get(interaction.commandName) as
			SavedUserCommand | undefined;

		if (!userCommand) {
			interaction.reply({
				content: `I'm sorry, but it seems like interactions with the command ${bold(
					interaction.commandName,
				)} can't be processed at the moment.`,
				flags: MessageFlags.Ephemeral,
			});

			notify(`Found no file handling user command '${interaction.commandName}'`, {
				type: LogType.ERROR,
				discordMessage: `I couldn't find any file handling the user command ${bold(interaction.commandName)}.`,
			});

			return;
		}

		if (userCommand.owner) {
			await interaction.client.application.fetch();

			if (
				(interaction.client.application.owner instanceof User &&
					interaction.user.id !== interaction.client.application.owner.id) ||
				(interaction.client.application.owner instanceof Team &&
					!interaction.client.application.owner.members.has(interaction.user.id))
			) {
				interaction.reply({
					content: `I'm sorry, but you don't have permission to use the command ${bold(
						interaction.commandName,
					)}.`,
					flags: MessageFlags.Ephemeral,
				});

				return;
			}
		}

		await userCommand.execute(interaction).catch(async (error: Error) => {
			interaction.reply({
				content: `I'm sorry, but there was an error handling your interaction with the command ${bold(
					interaction.commandName,
				)}.`,
				flags: MessageFlags.Ephemeral,
			});

			notify(`Failed to execute user command '${interaction.commandName}':`, {
				discordMessage: `I failed to execute the user command ${bold(interaction.commandName)}:\n${codeBlock(
					error.message,
				)}\nHave a look at the logs for more information.`,
				error,
			});
		});
	},
};

export default userCommandInteraction;

// External library imports
import { ApplicationCommandType, bold, codeBlock, CommandInteraction, MessageFlags, Team, User } from "discord.js";

// Module imports
import { LogType, notify } from "#modules/notification";

// Class & type imports
import type { SavedApplicationCommand, SavedApplicationCommandType } from "#types";

// Data imports
import { applicationCommands } from "#variables";

/**
 * Template for application command type handlers. Copy this file, implement the
 * {@linkcode SavedApplicationCommandType.execute} method for your specific
 * application command type and modify the {@linkcode SavedApplicationCommandType.type} field to specify which
 * application command type this handler responds to. Handles command routing, permission checks, cooldown validation,
 * and error management.
 * @see {@linkcode SavedApplicationCommandType}
 */
export const applicationCommandInteraction: SavedApplicationCommandType = {
	type: ApplicationCommandType,

	async execute(interaction: CommandInteraction): Promise<void> {
		/**
		 * Application command that was interacted with
		 * @see {@linkcode SavedApplicationCommand}
		 */
		const applicationCommand = applicationCommands[this.type]?.get(interaction.commandName);

		if (!applicationCommand) {
			interaction.reply({
				content: `I'm sorry, but it seems like interactions with the command ${bold(
					interaction.commandName,
				)} can't be processed at the moment.`,
				flags: MessageFlags.Ephemeral,
			});

			notify(`Found no file handling application command '${interaction.commandName}'`, {
				discordMessage: `I couldn't find any file handling the application command ${bold(interaction.commandName)}.`,
				type: LogType.ERROR,
			});

			return;
		}

		if (applicationCommand.owner) {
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

		await applicationCommand.execute(interaction).catch(async (error: Error) => {
			interaction.reply({
				content: `I'm sorry, but there was an error handling your interaction with the command ${bold(
					interaction.commandName,
				)}.`,
				flags: MessageFlags.Ephemeral,
			});

			notify(`Failed to execute application command '${interaction.commandName}':`, {
				discordMessage: `I failed to execute the application command ${bold(interaction.commandName)}:\n${codeBlock(
					error.message,
				)}\nHave a look at the logs for more information.`,
				error,
			});
		});
	},
};

export default applicationCommandInteraction;

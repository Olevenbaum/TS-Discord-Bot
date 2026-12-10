// External library imports
import {
	ApplicationCommandType,
	chatInputApplicationCommandMention,
	ChatInputCommandInteraction,
	codeBlock,
	Collection,
	MessageFlags,
	Team,
	User,
} from "discord.js";

// Module imports
import { LogType, notify } from "#modules/notification";

// Class & type imports
import type { SavedApplicationCommandType, SavedChatInputCommand } from "#types";

// Data imports
import { applicationCommands } from "#variables";

/**
 * Application command type handler for chat input commands (slash commands). Manages command execution, owner
 * permission checks, and cooldown validation. Provides user feedback for unhandled commands and manages error handling
 * for command execution failures.
 * @see {@linkcode SavedApplicationCommandType}
 */
export const chatInputCommandInteraction: SavedApplicationCommandType = {
	type: ApplicationCommandType.ChatInput,

	async execute(interaction: ChatInputCommandInteraction): Promise<void> {
		/**
		 * Chat input command that was interacted with
		 * @see {@linkcode SavedChatInputCommand}
		 */
		const chatInputCommand = (applicationCommands[this.type] as Collection<string, SavedChatInputCommand>)?.get(
			interaction.commandName,
		);

		if (!chatInputCommand) {
			interaction.reply({
				content: `I'm sorry, but it seems like interactions with the command ${chatInputApplicationCommandMention(
					interaction.commandName,
					interaction.commandId,
				)} can't be processed at the moment.`,
				flags: MessageFlags.Ephemeral,
			});

			notify(`Found no file handling chat input command '${interaction.commandName}'`, {
				discordMessage: `I couldn't find any file handling the chat input command ${chatInputApplicationCommandMention(
					interaction.commandName,
					interaction.commandId,
				)}.`,
				type: LogType.ERROR,
			});

			return;
		}

		if (chatInputCommand.owner) {
			await interaction.client.application.fetch();

			if (
				(interaction.client.application.owner instanceof User &&
					interaction.user.id !== interaction.client.application.owner.id) ||
				(interaction.client.application.owner instanceof Team &&
					!interaction.client.application.owner.members.has(interaction.user.id))
			) {
				interaction.reply({
					content: `I'm sorry, but you don't have permission to use the command ${chatInputApplicationCommandMention(
						interaction.commandName,
						interaction.commandId,
					)}.`,
					flags: MessageFlags.Ephemeral,
				});

				return;
			}
		}

		await chatInputCommand.execute(interaction).catch(async (error: Error) => {
			interaction.reply({
				content: `I'm sorry, but there was an error handling your interaction with the command ${chatInputApplicationCommandMention(
					interaction.commandName,
					interaction.commandId,
				)}.`,
				flags: MessageFlags.Ephemeral,
			});

			notify(`Failed to execute chat input command '${interaction.commandName}':`, {
				discordMessage: `I failed to execute the chat input command ${chatInputApplicationCommandMention(
					interaction.commandName,
					interaction.commandId,
				)}:\n${codeBlock(error.message)}\nHave a look at the logs for more information.`,
				error,
			});
		});
	},
};

export default chatInputCommandInteraction;

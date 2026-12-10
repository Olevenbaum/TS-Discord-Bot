// External library imports
import {
	ApplicationCommandType,
	AutocompleteInteraction,
	chatInputApplicationCommandMention,
	codeBlock,
	InteractionType,
} from "discord.js";

// Module imports
import { notify, LogType } from "#modules/notification";

// Class & type imports
import type { SavedChatInputCommand, SavedInteractionType } from "#types";

// Database model imports
import { ApplicationCommandAutocompleteTimestamps } from "#databaseModels";

// Data imports
import { applicationCommands, configuration } from "#variables";

/**
 * Interaction type handler for chat input command autocomplete requests. Provides dynamic suggestion options
 * to users while they type commands. Includes cooldown mechanisms to prevent spam and error notification flooding.
 * @see {@linkcode SavedInteractionType}
 */
export const chatInputCommandAutocompleteInteraction: SavedInteractionType = {
	type: InteractionType.ApplicationCommandAutocomplete,

	async execute(interaction: AutocompleteInteraction): Promise<void> {
		/**
		 * Chat input command that the autocomplete was requested for
		 * @see {@linkcode SavedChatInputCommand}
		 */
		const chatInputCommand = applicationCommands[ApplicationCommandType.ChatInput]?.get(interaction.commandName) as
			SavedChatInputCommand | undefined;

		if (!(chatInputCommand && chatInputCommand.autocomplete)) {
			interaction.respond([]);

			/**
			 * Timestamp of the last notification sent
			 * @see {@linkcode Date}
			 */
			const lastNotificationTimestamp = await ApplicationCommandAutocompleteTimestamps.findByPk(
				interaction.commandId,
			);

			if (
				!lastNotificationTimestamp ||
				interaction.createdAt.getTime() >
					lastNotificationTimestamp.timestamp.getTime() + configuration.autocompleteErrorCooldown * 1000
			) {
				ApplicationCommandAutocompleteTimestamps.upsert({
					commandId: interaction.commandId,
					timestamp: interaction.createdAt,
				});

				notify(`Found no file handling autocomplete for chat input command '${interaction.commandName}'`, {
					discordMessage: `I couldn't find any file handling autocompletion for the chat input command ${chatInputApplicationCommandMention(
						interaction.commandName,
						interaction.commandId,
					)}.`,
					type: LogType.ERROR,
				});
			}

			return;
		}

		chatInputCommand.autocomplete(interaction).catch(async (error: Error) => {
			/** Timestamp of the last notification sent */
			const lastNotificationTimestamp = await ApplicationCommandAutocompleteTimestamps.findByPk(
				interaction.commandId,
			);

			if (
				!lastNotificationTimestamp ||
				interaction.createdAt.getTime() >
					lastNotificationTimestamp.timestamp.getTime() + configuration.autocompleteErrorCooldown * 1000
			) {
				ApplicationCommandAutocompleteTimestamps.upsert({
					commandId: interaction.commandId,
					timestamp: interaction.createdAt,
				});

				notify(
					`Failed to provide autocomplete options for chat input command ${chatInputApplicationCommandMention(
						interaction.commandName,
						interaction.commandId,
					)}:`,
					{
						discordMessage: `I failed to provide autocompletion for the command ${chatInputApplicationCommandMention(
							interaction.commandName,
							interaction.commandId,
						)}:\n${codeBlock(error.message)}\nHave a look at the logs for more information.`,
						error,
					},
				);
			}
		});
	},
};

export default chatInputCommandAutocompleteInteraction;

// External library imports
import { ApplicationCommandType, bold, codeBlock, CommandInteraction, InteractionType, MessageFlags } from "discord.js";

// Module imports
import { notify, LogType } from "#modules/notification";

// Class & type imports
import type { SavedApplicationCommandType, SavedInteractionType } from "#types";

// Data imports
import { applicationCommandTypes } from "#variables";

/**
 * Interaction type handler for application commands. Routes interactions to the appropriate application command type
 * handler based on command type. Provides user feedback for unhandled command types and manages error handling for
 * command execution failures.
 *
 * More information on application commands can be found on the
 * {@link https://discord.com/developers/docs/interactions/application-commands | Discord Developer Portal}
 * @see {@linkcode SavedInteractionType}
 */
export const interactionType: SavedInteractionType = {
	type: InteractionType.ApplicationCommand,

	async execute(interaction: CommandInteraction) {
		/**
		 * Application command type of the application command that was interacted with
		 * @see {@linkcode SavedApplicationCommandType}
		 */
		const applicationCommandType = applicationCommandTypes.get(interaction.commandType);

		if (!applicationCommandType) {
			interaction.reply({
				content: `I'm sorry, but it seems that interactions with the command type ${bold(
					ApplicationCommandType[interaction.commandType],
				)} can't be processed at the moment.`,
				flags: MessageFlags.Ephemeral,
			});

			notify(
				`Found no file handling application command type '${ApplicationCommandType[interaction.commandType]}'`,
				{
					discordMessage: `I couldn't find any file handling the application command type ${bold(
						ApplicationCommandType[interaction.commandType],
					)}.`,
					type: LogType.ERROR,
				},
			);

			return;
		}

		await applicationCommandType.execute(interaction).catch((error: Error) => {
			interaction.reply({
				content: `I'm sorry, but there was an error handling your interaction with the command type ${bold(
					ApplicationCommandType[interaction.commandType],
				)}.`,
				flags: MessageFlags.Ephemeral,
			});

			notify(`Failed to execute application command type '${ApplicationCommandType[interaction.commandType]}':`, {
				discordMessage: `I failed to execute the application command type ${bold(
					ApplicationCommandType[interaction.commandType],
				)}:\n${codeBlock(error.message)}\nHave a look at the logs for more information.`,
				error,
			});
		});
	},
};

export default interactionType;

// External library imports
import { bold, codeBlock, Events, InteractionType, MessageFlags } from "discord.js";

// Module imports
import { validate } from "#modules/interactionValidator";
import { notify, LogType } from "#modules/notification";

// Class & type imports
import type { SavedEvent, SavedInteractionType } from "#types";

// Data imports
import { interactionTypes } from "#variables";

/**
 * Event handler for all Discord interactions. Routes interactions to their respective type handlers and manages blocked
 * users and bot interaction permissions. Provides user feedback for unhandled interaction types and manages error
 * handling for interaction execution failures.
 *
 * More information on interactions can be found on the
 * {@link https://discord.com/developers/docs/interactions/overview | Discord Developer Portal}.
 * @see {@linkcode SavedEvent}
 */
const interactionCreate: SavedEvent<Events.InteractionCreate> = {
	type: Events.InteractionCreate,

	async execute(interaction) {
		if (interaction.type !== InteractionType.ApplicationCommandAutocomplete) {
			if (!(await validate(interaction))) {
				return;
			}
		}

		/**
		 * Interaction type handler matching the interaction type
		 * @see {@linkcode SavedInteractionType}
		 */
		const interactionType = interactionTypes.get(interaction.type);

		if (!interactionType) {
			if (interaction.type !== InteractionType.ApplicationCommandAutocomplete) {
				interaction.reply({
					content: `I'm sorry, but it seems that interactions of the type ${bold(
						InteractionType[interaction.type],
					)} can't be processed at the moment.`,
					flags: MessageFlags.Ephemeral,
				});
			}

			notify(`Found no file handling interaction type '${InteractionType[interaction.type]}'`, {
				discordMessage: `I couldn't find any file handling the interaction type ${bold(InteractionType[interaction.type])}.`,
				type: LogType.ERROR,
			});

			return;
		}

		interactionType.execute(interaction).catch((error: Error) => {
			if (interaction.type !== InteractionType.ApplicationCommandAutocomplete) {
				interaction.reply({
					content: `I'm sorry, but there was an error handling your interaction of the type ${bold(
						InteractionType[interaction.type],
					)}.`,
					flags: MessageFlags.Ephemeral,
				});
			}

			notify(`Failed to execute interaction type '${InteractionType[interaction.type]}':`, {
				discordMessage: `I failed to execute the interaction type ${bold(InteractionType[interaction.type])}:\n${codeBlock(
					error.message,
				)}\nHave a look at the logs for more information.`,
				error,
			});
		});
	},
};

export default interactionCreate;

// External library imports
import { bold, codeBlock, InteractionType, ModalSubmitInteraction, MessageFlags } from "discord.js";

// Module imports
import { notify, LogType } from "#modules/notification";

// Class & type imports
import type { SavedInteractionType, SavedModal } from "#types";

// Data imports
import { modals } from "#variables";

/**
 * Interaction type handler for modal submissions. Processes form data from modals and applies cooldown restrictions to
 * prevent rapid resubmissions. Provides user feedback for unhandled modals and manages error handling for modal
 * execution failures.
 * @see {@linkcode SavedInteractionType}
 */
export const interactionType: SavedInteractionType = {
	type: InteractionType.ModalSubmit,

	async execute(interaction: ModalSubmitInteraction) {
		/**
		 * Modal that was interacted with
		 * @see {@linkcode SavedModal}
		 */
		const modal = modals.get(interaction.customId);

		if (!modal) {
			interaction.reply({
				content: `I'm sorry, but it seems like submissions of the modal you just interacted with can't be processed at the moment.`,
				flags: MessageFlags.Ephemeral,
			});

			notify(`Found no file handling modal '${interaction.customId}'`, {
				discordMessage: `I couldn't find any file handling the modal ${bold(interaction.customId)}.`,
				type: LogType.ERROR,
			});

			return;
		}

		// TODO: Replace name of modal file with title of modal received from interaction
		await modal.execute(interaction).catch(async (error: Error) => {
			interaction.reply({
				content: `I'm sorry, but there was an error handling your interaction with the modal ${bold(
					modal.name,
				)}.`,
				flags: MessageFlags.Ephemeral,
			});

			notify(`Failed to execute modal '${modal.name}':`, {
				discordMessage: `I failed to execute the modal ${bold(modal.name)}:\n${codeBlock(
					error.message,
				)}\nHave a look at the logs for more information.`,
				error,
			});
		});
	},
};

export default interactionType;

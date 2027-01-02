// External library imports
import { InteractionType } from "discord.js";

// Module imports
import { updateInteractionTypes } from "#modules/update";

// Class & type imports
import { type ConsoleCommand, ConsoleCommandParameterType } from "#modules/cli";

// Data imports
import { interactionTypes } from "#variables";

/** Console command to update interaction types */
const consoleCommand: ConsoleCommand = {
	description: "Updates all or specified interaction types",
	name: "INTERACTIONTYPES",
	parameters: [
		[
			{
				description: "List of interaction types to update",
				name: "interaction types",
				options: () => Object.keys(interactionTypes),
				type: ConsoleCommandParameterType.ARRAY,
			},
			{
				description: "Whether all interaction types should be updated regardless of changes",
				name: "force reload",
				type: ConsoleCommandParameterType.BOOLEAN,
			},
		],
	],

	async execute(...parameters: (keyof typeof InteractionType)[] | [boolean]) {
		if (parameters.length > 0) {
			if (typeof parameters[0] === "boolean") {
				updateInteractionTypes(parameters[0]);
			} else {
				updateInteractionTypes(parameters as (keyof typeof InteractionType)[]);
			}
		} else {
			updateInteractionTypes();
		}
	},
};

export default consoleCommand;

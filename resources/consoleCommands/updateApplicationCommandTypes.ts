// External library imports
import { ApplicationCommandType } from "discord.js";

// Module imports
import { updateApplicationCommandTypes } from "#modules/update";

// Class & type imports
import { type ConsoleCommand, ConsoleCommandParameterType } from "#modules/cli";

// Data imports
import { applicationCommandTypes } from "#variables";

/** Console command to update application command types */
const consoleCommand: ConsoleCommand = {
	description: "Updates all or specified application command types",
	name: "UPDATEAPPLICATIONCOMMANDTYPES",
	parameters: [
		[
			{
				description: "List of application command types to update",
				name: "application command types",
				options: () => Object.keys(applicationCommandTypes),
				type: ConsoleCommandParameterType.ARRAY,
			},
			{
				description: "Whether all application command types should be updated regardless of changes",
				name: "force reload",
				type: ConsoleCommandParameterType.BOOLEAN,
			},
		],
	],

	async execute(...parameters: (keyof typeof ApplicationCommandType)[] | [boolean]) {
		if (parameters.length > 0) {
			if (typeof parameters[0] === "boolean") {
				updateApplicationCommandTypes(parameters[0]);
			} else {
				updateApplicationCommandTypes(parameters as (keyof typeof ApplicationCommandType)[]);
			}
		} else {
			updateApplicationCommandTypes();
		}
	},
};

export default consoleCommand;

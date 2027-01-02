// Module imports
import { LogType, notify } from "#modules/notification";

// Class & type imports
import {
	type ConsoleCommand,
	type ConsoleCommandParameter,
	type ConsoleCommandParameterTree,
	ConsoleCommandParameterType,
} from "#modules/cli";

// Data imports
import { cli } from "#application";

/** Checks whether a parameter tree node is an array of nested parameter definitions */
function isParameterTreeArray(
	parameter: ConsoleCommandParameterTree,
): parameter is readonly ConsoleCommandParameterTree[] {
	return Array.isArray(parameter);
}

/** Flattens nested parameter alternative arrays into a list of single parameter definitions */
function flattenParameters(parameter: ConsoleCommandParameterTree): ConsoleCommandParameter[] {
	return isParameterTreeArray(parameter) ? parameter.flatMap(flattenParameters) : [parameter];
}

/** Describes a single console command parameter for the help output */
function describeParameter(parameter: ConsoleCommandParameter): string {
	return `- ${parameter.required ? "[REQUIRED]" : ""} ${parameter.name} (${parameter.type}): ${parameter.description}`;
}

/** Describes one argument position of a console command, including all of its alternatives */
function describePosition(parameter: ConsoleCommandParameterTree): string {
	return isParameterTreeArray(parameter)
		? `One of the following:\n${flattenParameters(parameter).map(describeParameter).join("\n")}`
		: describeParameter(parameter);
}

/** Template for console command */
const consoleCommand: ConsoleCommand = {
	description: "",
	name: "HELP",
	parameters: {
		description: "Name of the command to get help for",
		name: "command",
		options: () => cli.commands?.map((command) => command.name.toLowerCase()) ?? [],
		type: ConsoleCommandParameterType.STRING,
	},

	execute(...parameters: [string] | []) {
		if (parameters.length === 0) {
			notify(
				`Available commands:\n${cli.commands
					?.map((command) => `- ${command.name}: ${command.description}`)
					.join("\n")}\n\nUse HELP <command> to get more information about a specific command.`,
				LogType.INFORMATION,
			);
		} else {
			/**
			 * Command to get help for
			 * @see {@linkcode ConsoleCommand}
			 */
			const command = cli.commands?.find((consoleCommand) => consoleCommand.name === parameters[0].toUpperCase());

			if (command) {
				notify(
					`Help for command '${command.name}':\nDescription: ${command.description}\nParameters:\n${
						command.parameters
							? isParameterTreeArray(command.parameters)
								? command.parameters.map(describePosition).join("\n")
								: describePosition(command.parameters)
							: "None"
					}`,
					LogType.INFORMATION,
				);
			} else {
				notify(`No console command '${parameters[0]}'`, LogType.WARNING);
			}
		}
	},
};

export default consoleCommand;

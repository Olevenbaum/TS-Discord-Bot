// Class & type imports
import { ConsoleCommandParameterType, defineConsoleCommand } from "#modules/cli";

/** Template for console command */
const consoleCommand = defineConsoleCommand({
	description: "",
	name: "",

	parameters: [
		{
			description: "",
			name: "",
			type: ConsoleCommandParameterType.STRING,
		},
	],

	async execute(...parameters) {},
});

export default consoleCommand;

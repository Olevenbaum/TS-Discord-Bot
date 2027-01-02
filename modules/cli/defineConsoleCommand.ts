// Class & type imports
import type { ConsoleCommand, ConsoleCommandArguments, ConsoleCommandParameterTree } from "./types";

/**
 * Defines a console command with full type inference for its parameters. The generic `Parameters` type is inferred
 * from the command's `parameters` property, so the `execute` method's arguments are automatically typed to match the
 * parameter definition — including optional parameters, alternatives and typed array items.
 *
 * @example
 * ```ts
 * export default defineConsoleCommand({
 * 	name: "EXAMPLE",
 * 	description: "An example command",
 * 	parameters: [
 * 		{ type: ConsoleCommandParameterType.STRING, name: "text", description: "..." },
 * 		{ type: ConsoleCommandParameterType.NUMBER, name: "count", description: "...", required: true },
 * 	],
 * 	execute(...parameters) {
 * 		// parameters: [string] | [string, number] | [number]
 * 	},
 * });
 * ```
 * @param command The console command definition.
 * @returns The console command with inferred parameter types.
 * @see {@linkcode ConsoleCommand}
 */
export function defineConsoleCommand<
	const Parameters extends ConsoleCommandParameterTree | undefined = undefined,
>(command: {
	readonly aliases?: string[];
	readonly description: string;
	readonly name: string;
	readonly parameters?: Parameters;
	execute(...parameters: ConsoleCommandArguments<Parameters>): void;
}): ConsoleCommand<Parameters> {
	return command;
}

// Class & type imports
import type { ConsoleCommandArguments, ConsoleCommandParameterTree } from "./ConsoleCommandParameters";

/**
 * Represents a console command that can be executed from the terminal interface. Console commands are loaded from files
 * and provide a way to interact with the bot through a command-line interface, with built-in parameter validation.
 *
 * The `Parameters` type parameter describes the command's {@linkcode parameters | parameter} definition and determines
 * the arguments the {@linkcode execute | execute} method receives. Use {@linkcode defineConsoleCommand} to create
 * commands with automatically inferred parameter types.
 * @see {@linkcode defineConsoleCommand}
 */
interface ConsoleCommand<
	Parameters extends ConsoleCommandParameterTree | undefined = ConsoleCommandParameterTree | undefined,
> {
	/**
	 * Optional list of alternative names (aliases) for the command. These can be used interchangeably with the primary
	 * {@linkcode name}.
	 */
	readonly aliases?: string[];

	/** A human-readable description of what the command does. This is displayed in command help and suggestions. */
	readonly description: string;

	/**
	 * The primary name of the command, used to invoke it from the terminal. Command names are case-insensitive and
	 * should be unique.
	 */
	readonly name: string;

	/**
	 * Defines the parameters this command accepts. Parameters are validated upon execution, and the command will fail
	 * if invalid parameters are provided. Can be a single parameter, or a nested array of parameters (for complex
	 * parameter structures) of unlimited depth. The first level is for function overloads, so you can use different
	 * sets of parameters, while deeper levels are for the different parameters of one set or their alternatives.
	 * @see {@linkcode ConsoleCommandParameter}
	 * @see {@linkcode ConsoleCommandParameterTree}
	 */
	readonly parameters?: Parameters;

	/**
	 * The execution function for the command. This method is called when the command is invoked from the terminal,
	 * after parameter validation has passed.
	 * @param parameters The validated and transformed parameters passed to the command. Array parameters contribute
	 * their items as individual arguments, and optional or alternative parameters are reflected in the argument
	 * union.
	 * @see {@linkcode ConsoleCommandArguments}
	 */
	execute(...parameters: ConsoleCommandArguments<Parameters>): void;
}

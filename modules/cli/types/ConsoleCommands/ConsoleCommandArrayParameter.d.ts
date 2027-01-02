// Class & type imports
import { ConsoleCommandParameterType } from "../../classes";
import type { ConsoleCommandBaseParameter } from "./ConsoleCommandBaseParameter";
import type { ConsoleCommandBooleanParameter } from "./ConsoleCommandBooleanParameter";
import type { ConsoleCommandNumberParameter } from "./ConsoleCommandNumberParameter";
import type { ConsoleCommandStringParameter } from "./ConsoleCommandStringParameter";

/**
 * Parameter definitions that can describe the items of an {@linkcode ConsoleCommandArrayParameter}. Array items are
 * always scalar values, so array parameters themselves are not allowed here.
 */
type ConsoleCommandArrayItemParameter =
	ConsoleCommandBooleanParameter | ConsoleCommandNumberParameter | ConsoleCommandStringParameter;

/**
 * Defines an array parameter for console commands. Array parameters accept multiple values as an array and can
 * optionally restrict the values to a predefined set or require them to match a regular expression pattern. Arrays are
 * parsed from bracketed syntax like `"[item1, item2, item3]"` and their items are passed to the command's
 * {@linkcode ConsoleCommand.execute | execute} method as individual arguments.
 * @see {@linkcode ConsoleCommandBaseParameter}
 */
interface ConsoleCommandArrayParameter extends ConsoleCommandBaseParameter {
	/**
	 * Optional parameter definition (or list of alternative definitions) applied to each item of the array. This does
	 * not only document the expected item type for {@linkcode ConsoleCommand.execute | execute}, but also allows
	 * validating and parsing every item like a regular parameter. If omitted, items are treated as strings.
	 * @see {@linkcode ConsoleCommandArrayItemParameter}
	 */
	readonly items?: ConsoleCommandArrayItemParameter | readonly ConsoleCommandArrayItemParameter[];

	/**
	 * Optional list of acceptable values for array elements. If provided, each element in the array must be one of
	 * these options. Can be a static array or a function that returns the options dynamically. Useful for parameters
	 * requiring multiple choices from a fixed set.
	 */
	readonly options?: readonly string[] | (() => readonly string[]);

	/**
	 * Optional regular expression pattern that each array element must match. If provided, all elements are validated
	 * against this pattern during command execution. Useful for arrays requiring specific element formats.
	 * @see {@linkcode RegExp}
	 */
	readonly pattern?: RegExp;

	/**
	 * The data type of the parameter, fixed to {@linkcode ConsoleCommandParameterType.ARRAY}. Indicates that this
	 * parameter expects an array value.
	 * @override
	 */
	readonly type: ConsoleCommandParameterType.ARRAY;
}

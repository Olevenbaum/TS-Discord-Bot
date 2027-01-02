// Class & type imports
import type { ConsoleCommandBaseParameter } from "./ConsoleCommandBaseParameter";
import { ConsoleCommandParameterType } from "../../classes";

/**
 * Defines a numeric parameter for console commands. Number parameters accept numeric values and can optionally enforce
 * a value range. Values are parsed from strings and validated to ensure they fall within acceptable bounds.
 * @see {@linkcode ConsoleCommandBaseParameter}
 */
interface ConsoleCommandNumberParameter extends ConsoleCommandBaseParameter {
	/**
	 * Optional range constraint for the numeric value. If provided, the parameter value must be `>= range[0]` and `<=
	 * range[1]`. Useful for parameters that require values within specific bounds.
	 */
	readonly range?: readonly [number, number];

	/**
	 * The data type of the parameter, fixed to {@linkcode ConsoleCommandParameterType.NUMBER}. Indicates that this
	 * parameter expects a numeric value.
	 * @override
	 */
	readonly type: ConsoleCommandParameterType.NUMBER;
}

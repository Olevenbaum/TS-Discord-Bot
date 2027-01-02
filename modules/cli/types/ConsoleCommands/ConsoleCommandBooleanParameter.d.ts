// Class & type imports
import type { ConsoleCommandBaseParameter } from "./ConsoleCommandBaseParameter";
import { ConsoleCommandParameterType } from "../../classes";

/**
 * Defines a boolean parameter for console commands. Boolean parameters accept `true` / `false` values and are parsed
 * from strings like `"true"`, `"false"`, `"1"`, `"0"`, etc. This parameter type has no additional validation beyond
 * type checking.
 * @see {@linkcode ConsoleCommandBaseParameter}
 */
interface ConsoleCommandBooleanParameter extends ConsoleCommandBaseParameter {
	/**
	 * The data type of the parameter, fixed to {@linkcode ConsoleCommandParameterType.BOOLEAN}. Indicates that this
	 * parameter expects a boolean value.
	 * @override
	 */
	readonly type: ConsoleCommandParameterType.BOOLEAN;
}

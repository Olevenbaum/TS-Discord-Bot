// External library imports
import { BoxOptions } from "@opentui/core";

// Class & type imports
import { ButtonGroupRenderable } from "../classes";

/**
 * Options to pass when creating a {@linkcode ButtonGroupRenderable}.
 * @see {@linkcode BoxOptions}
 */
interface ButtonGroupOptions extends BoxOptions {
	/** Whether added buttons can be selected via pressing numbers on the keyboard */
	numKeyPress?: boolean;
}

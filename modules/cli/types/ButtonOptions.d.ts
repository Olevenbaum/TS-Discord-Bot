// External library imports
import { type BorderStyle, type BoxOptions, MouseEvent } from "@opentui/core";

// Class & type imports
import { ButtonRenderable } from "../classes";

/**
 * Options to pass when creating a {@linkcode ButtonRenderable}.
 * @see {@linkcode BoxOptions}
 */
interface ButtonOptions extends Omit<BoxOptions<ButtonRenderable>, "focusable"> {
	/** Description of the button and its use. */
	description: string;

	/**
	 * Border style of the button
	 * @override
	 */
	borderStyle: BorderStyle;

	/** Name to be shown in the center of the button. */
	name: string;

	/** Function to execute, when the button is pressed */
	onMouseDown: (this: ButtonRenderable, event: MouseEvent) => void;
}

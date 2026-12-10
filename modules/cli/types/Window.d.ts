// External library imports
import { Renderable } from "@opentui/core";

// Class & type imports
import { BlankWindow } from "./BlankWindow";
import { ButtonRenderable } from "../classes";

/**
 * Window that can be displayed in the main area of the CLI.
 * @see {@linkcode BlankWindow}
 */
export interface Window extends Omit<BlankWindow, "createMenuOptions" | "createWindow"> {
	/**
	 * The content displayed in the window.
	 * @see {@linkcode Renderable}
	 */
	readonly content: Renderable;

	/**
	 * The renderable to focus when the window becomes active.
	 * @see {@linkcode Renderable}
	 */
	readonly focusTarget: Renderable;

	/**
	 * Options of the context menu at the bottom.
	 * @see {@linkcode ButtonRenderable}
	 */
	readonly menuOptions: ButtonRenderable[];
}

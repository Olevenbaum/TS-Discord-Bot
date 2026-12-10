// External library imports
import { BoxRenderable, Renderable, type RenderableOptions } from "@opentui/core";

// Class & type imports
import { ButtonRenderable, CLIView, ConsoleHandler } from "../classes";

/** Window that can be displayed in the main area of the CLI. */
interface BlankWindow {
	/**
	 * ID of the window. For registration and access purposes only.
	 * @see {@linkcode CLIView}
	 */
	readonly id: CLIView;

	/** Description of the windows content. */
	readonly description: string;

	/** Title of the window. Displayed at the top and in the menu. */
	readonly title: string;

	/**
	 * Creates the options of the context menu at the bottom.
	 * @param handler The console handler all buttons are registered to.
	 * @returns A list of buttons for the context menu.
	 * @see {@linkcode ButtonRenderable}
	 */
	createMenuOptions?: (handler: ConsoleHandler<true>) => ButtonRenderable[];

	/**
	 * Creates the renderable to be added to the renderer.
	 * @param handler The console handler this window is registered to.
	 * @param options Defaults to an empty object.
	 * @returns A tuple containing the renderable to show in the main CLI area and a renderable to focus when the
	 * window becomes active.
	 * @see {@linkcode ConsoleHandler}
	 * @see {@linkcode Renderable}
	 * @see {@linkcode RenderableOptions}
	 */
	createWindow(handler: ConsoleHandler<true>, options?: RenderableOptions): [Renderable, Renderable?];
}

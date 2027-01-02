// External library imports
import {
	BoxRenderable,
	InputRenderable,
	InputRenderableEvents,
	type SelectOption,
	SelectRenderable,
	SelectRenderableEvents,
} from "@opentui/core";

// Module imports
import { type BlankWindow, CLIView } from "#modules/cli";

/**
 * A window of the CLI responsible for showing the content for {@linkcode CLIView.COMMANDS}.
 * @see {@linkcode BlankWindow}
 */
const window: BlankWindow = {
	description: "A window to enter various commands interacting with the bot.",

	id: CLIView.COMMANDS,

	title: "COMMANDS",

	createWindow: (cli) => {
		/**
		 * Base renderable all other renderables are added to
		 * @see {@linkcode BoxRenderable}
		 */
		const base = new BoxRenderable(cli.renderer!, { flexDirection: "row", height: "100%" });

		/**
		 * Box containing the command input
		 * @see {@linkcode BoxRenderable}
		 */
		const commandInputBox = new BoxRenderable(cli.renderer!, {
			border: ["right"],
			height: "100%",
			width: "50%",
		});

		/**
		 * Box containing the command selection
		 * @see {@linkcode BoxRenderable}
		 */
		const commandSelectBox = new BoxRenderable(cli.renderer!, {
			border: ["left"],
			height: "100%",
			width: "50%",
		});

		/**
		 * Input renderable to enter console commands in. Can be autocompleted using the select renderable.
		 * @see {@linkcode InputRenderable}
		 */
		const commandInput = new InputRenderable(cli.renderer!, {
			placeholder: "Enter command...",
			onKeyDown: (key) => {
				if (key.name === "up") {
					commandSelect.moveUp();
					commandSelect.focus();
				} else if (key.name === "down") {
					commandSelect.moveDown();
					commandSelect.focus();
				}
			},
		});

		const commandSelect = new SelectRenderable(cli.renderer!, {
			options: cli.suggestCommand(),
			width: "100%",
			height: "100%",
		});

		commandInputBox.add(commandInput);
		commandSelectBox.add(commandSelect);

		commandInput.on(InputRenderableEvents.INPUT, (input: string) => {
			commandSelect.options = cli.suggestCommand(input);
		});

		commandInput.on(InputRenderableEvents.ENTER, (input: string) => {
			try {
				/** Console command that was sent by the user */
				const command = cli.findCommand(input);

				if (!command) {
					cli.warn(`Unknown command '${input.trim()}' entered in console`);

					return;
				}

				const result = cli.validateParameters(command, input);

				if (!result.valid) {
					cli.warn(result.error);

					return;
				}

				command.execute(...result.values);

				commandInput.value = "";
			} catch (error) {
				cli.error(error);
			}
		});

		commandSelect.on(SelectRenderableEvents.ITEM_SELECTED, (_: number, option: SelectOption) => {
			commandInput.insertText((option.value as string).substring(commandInput.value.length));
			commandInput.focus();
		});

		base.add(commandInputBox);
		base.add(commandSelectBox);

		return [base, commandInput];
	},
};

export default window;

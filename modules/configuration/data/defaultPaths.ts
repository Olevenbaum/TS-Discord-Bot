// Development environment imports
import type { Path } from "typescript/unstable/ast";

// Class & type imports
import type { OptionalKeys } from "#types";
import type { UnresolvedPaths } from "../types";

/**
 * Default paths for the bot. Missing entries in the paths file are set with these values.
 * @see {@linkcode UnresolvedPaths}
 */
export const defaultPaths: Required<Pick<UnresolvedPaths, OptionalKeys<UnresolvedPaths>>> = {
	applicationCommandTypes: "./application/eventTypes/interactionTypes/applicationCommandTypes" as Path,
	chatInputCommands: "./resources/applicationCommands/chatInputCommands" as Path,
	components: "./resources/components" as Path,
	consoleCommands: "./resources/consoleCommands" as Path,
	databaseModels: "./resources/database" as Path,
	eventTypes: "./application/eventTypes" as Path,
	interactionTypes: "./application/eventTypes/interactionTypes" as Path,
	log: "./logs" as Path,
	messageCommands: "./resources/applicationCommands/messageCommands" as Path,
	componentTypes: "./application/eventTypes/interactionTypes/componentTypes" as Path,
	modals: "./resources/modals" as Path,
	userCommands: "./resources/applicationCommands/userCommands" as Path,
	windows: "./resources/windows" as Path,
} as const;

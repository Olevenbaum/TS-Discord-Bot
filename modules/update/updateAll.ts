// Module imports
import { updateApplicationCommandTypes } from "./updateApplicationCommandTypes";
import { updateApplicationCommands } from "./updateApplicationCommands";
import { updateEvents } from "./updateEvents";
import { updateInteractionTypes } from "./updateInteractionTypes";
import { updateComponentTypes } from "./updateComponentTypes";
import { updateModals } from "./updateModals";

// Class & type imports
import type { FileInclude } from "./types";

/**
 * Updates all changed files, adds new ones and deletes removed ones.
 * @param forceReload Whether to reload all files no matter if files were changed, added or removed. Defaults to
 * `false`.
 */
export function updateAll(forceReload?: boolean): Promise<void>;

/**
 * Updates all changed files, adds new ones and deletes removed ones.
 * @param files Files to reload. If `undefined` all files are reloaded. If an object is provided, the presence of a
 * key alone indicates whether to reload the specific file type or not, a boolean value indicates whether to force
 * reload all files of the specific type or not. If `exclude` is set to `true`, the value of any key is ignored
 * @param exclude Whether to include (`false`) or exclude (`true`) the specified files. Defaults to `false`.
 * @see {@link FileInclude}
 */
export function updateAll(files?: FileInclude | (keyof FileInclude)[], exclude?: boolean): Promise<void>;

export async function updateAll(x: boolean | FileInclude | (keyof FileInclude)[] = false, exclude: boolean = false) {
	/** Force reload overload parameter */
	const forceReload = typeof x === "boolean" ? x : false;

	/** Files overload parameter */
	const files = typeof x === "boolean" || Object.keys(x).length === 0 ? undefined : x;

	if (!files) {
		updateApplicationCommands(forceReload);
	} else if (Array.isArray(files)) {
		if (files.includes("applicationCommands") !== exclude) {
			updateApplicationCommands();
		}
	} else if ("applicationCommands" in files) {
		if (typeof files.applicationCommands === "boolean") {
			updateApplicationCommands(files.applicationCommands);
		} else {
			updateApplicationCommands(files.applicationCommands, exclude);
		}
	}

	if (!files) {
		updateApplicationCommandTypes(forceReload);
	} else if (Array.isArray(files)) {
		if (files.includes("applicationCommandTypes") !== exclude) {
			updateApplicationCommandTypes();
		}
	} else if ("applicationCommandTypes" in files) {
		if (Array.isArray(files.applicationCommandTypes)) {
			updateApplicationCommandTypes(files.applicationCommandTypes, exclude);
		} else {
			updateApplicationCommandTypes(files.applicationCommandTypes);
		}
	}

	if (!files) {
		updateEvents(forceReload);
	} else if (Array.isArray(files)) {
		if (files.includes("eventTypes") !== exclude) {
			updateEvents();
		}
	} else if ("eventTypes" in files) {
		if (Array.isArray(files.eventTypes)) {
			updateEvents(files.eventTypes, exclude);
		} else {
			updateEvents(files.eventTypes);
		}
	}

	if (!files) {
		updateInteractionTypes(forceReload);
	} else if (Array.isArray(files)) {
		if (files.includes("interactionTypes") !== exclude) {
			updateInteractionTypes();
		}
	} else if (Array.isArray(files.interactionTypes)) {
		updateInteractionTypes(files.interactionTypes, exclude);
	}

	if (!files) {
		updateComponentTypes(forceReload);
	} else if (Array.isArray(files)) {
		if (files.includes("messageComponentTypes") !== exclude) {
			updateComponentTypes();
		}
	} else if ("messageComponentTypes" in files) {
		if (Array.isArray(files.messageComponentTypes)) {
			updateComponentTypes(files.messageComponentTypes, exclude);
		} else {
			updateComponentTypes(files.messageComponentTypes);
		}
	}

	if (!files) {
		updateModals(forceReload);
	} else if (Array.isArray(files)) {
		if (files.includes("modals") !== exclude) {
			updateModals();
		}
	} else if ("modals" in files) {
		if (Array.isArray(files.modals)) {
			updateModals(files.modals, exclude);
		} else {
			updateModals(files.modals);
		}
	}
}

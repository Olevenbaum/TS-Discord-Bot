// External library imports
import { InteractionType } from "discord.js";

// Module imports
import { readFiles } from "#modules/fileReader";
import { notify, LogType } from "#modules/notification";

// Class & type imports
import type { SavedInteractionType } from "#types";

// Data imports
import { configuration, interactionTypes } from "#variables";

/**
 * Iterates all files in the interaction type directories. If files were deleted, the matching interaction types are
 * removed from the collection. If files were added the matching interaction types are added to the collection. On force
 * reload remaining interaction types are reloaded from the matching files.
 * @param forceReload - Whether to reload all existing interaction types. Defaults to `false`.
 */
export async function updateInteractionTypes(forceReload?: boolean): Promise<void>;

/**
 * Iterates all files in the interaction type directories. If files were deleted, the matching interaction types are
 * removed from the collection. If files were added the matching interaction types are added to the collection. Any
 * specified interaction types are either reloaded or excluded from reloading.
 * @param interactionTypes Interaction types to reload or exclude from reloading
 * @param exclude Whether to include (`false`) or exclude (`true`) the specified interaction types. Defaults to `false`.
 * @see {@link InteractionType}
 */
export async function updateInteractionTypes(
	interactionTypes: InteractionType[] | (keyof typeof InteractionType)[],
	exclude?: boolean,
): Promise<void>;

export async function updateInteractionTypes(
	x: boolean | InteractionType[] | (keyof typeof InteractionType)[] = false,
	exclude: boolean = false,
) {
	/** Force reload overload parameter */
	const forceReload = typeof x === "boolean" ? x : false;

	/** Interaction types overload parameter */
	const types =
		typeof x === "boolean" || x.length === 0
			? undefined
			: x.every((interactionType) => typeof interactionType === "string")
				? x.map((interactionType) => InteractionType[interactionType])
				: x;

	notify(
		`Updating interaction type${Array.isArray(types) && types.length === 1 ? "" : "s"}${
			Array.isArray(types)
				? ` ${types.map((interactionType) => `'${InteractionType[interactionType]}'`).join(", ")}`
				: ""
		}...`,
		LogType.INFORMATION,
	);

	/** List of interaction type files */
	const interactionTypeFiles = await readFiles<SavedInteractionType>(configuration.paths.interactionTypes);

	if (!types || exclude) {
		interactionTypes.sweep(
			(_, interactionType) =>
				!interactionTypeFiles.find((interactionTypeFile) => interactionTypeFile.type === interactionType),
		);
	}

	interactionTypeFiles.forEach((interactionTypeFile) => {
		if (
			forceReload ||
			(types && types.includes(interactionTypeFile.type)) !== exclude ||
			!interactionTypes.has(interactionTypeFile.type)
		) {
			interactionTypes.set(interactionTypeFile.type, interactionTypeFile);
		}
	});

	notify("Finished updating interaction types", LogType.SUCCESS);
}

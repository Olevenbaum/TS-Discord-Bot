// External library imports
import { type ClientEvents, Events } from "discord.js";

// Module imports
import { readFiles } from "#modules/fileReader";
import { notify, LogType } from "#modules/notification";

// Class & type imports
import type { SavedEvent } from "#types";

// Data imports
import { client } from "#application";
import { configuration } from "#variables";

/**
 * Iterates all files in the event type directories. If files were deleted, the matching event  types are removed from
 * the collection. If files were added the matching event types are added to the collection. On force reload remaining
 * event types are reloaded from the matching files.
 * @param forceReload - Whether to reload all existing component types. Defaults to `false`.
 */
export async function updateEvents(forceReload?: boolean): Promise<void>;

/**
 * Iterates all files in the event type directories. If files were deleted, the matching event types are removed from
 * the collection. If files were added the matching event types are added to the collection. Any specified event types
 * are either reloaded or excluded from reloading.
 * @param eventTypes - Event types to reload or exclude from reloading
 * @param exclude - Whether to include (`false`) or exclude (`true`) the specified event types. Defaults to `false`.
 * @see {@link ClientEvents}
 */
export async function updateEvents(eventTypes: (keyof ClientEvents)[], exclude?: boolean): Promise<void>;

export async function updateEvents(x: boolean | (keyof ClientEvents)[] = false, exclude: boolean = false) {
	/** Force reload overload parameter */
	const forceReload = typeof x === "boolean" ? x : false;

	/** Event types overload parameter */
	const eventTypes = typeof x === "boolean" || x.length === 0 ? undefined : x;

	notify(
		`Updating event type${!Array.isArray(eventTypes) || eventTypes.length > 1 ? "s" : ""}${
			Array.isArray(eventTypes)
				? eventTypes.map((eventType) => ` '${Events[eventType as keyof typeof Events]}'`).join(", ")
				: ""
		}...`,
		LogType.INFORMATION,
	);

	/** List of event type files */
	const eventTypeFiles = await readFiles<SavedEvent>(configuration.paths.eventTypes);

	(client.eventNames() as (keyof ClientEvents)[]).forEach((eventType) => {
		if (
			forceReload ||
			(eventTypes?.includes(eventType) ?? true) !== exclude ||
			!eventTypeFiles.some((eventTypeFile) => eventTypeFile.type === eventType)
		) {
			client.removeAllListeners(eventType);
		}
	});

	eventTypeFiles.forEach((eventTypeFile) => {
		if ((eventTypes?.includes(eventTypeFile.type) ?? true) !== exclude) {
			if (eventTypeFile.once) {
				client.once(eventTypeFile.type, (...args) => eventTypeFile.execute(...args));
			} else {
				client.on(eventTypeFile.type, (...args) => eventTypeFile.execute(...args));
			}
		}
	});

	notify("Finished updating event types", LogType.SUCCESS);
}

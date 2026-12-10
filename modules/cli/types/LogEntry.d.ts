// External library imports
import { StyledText } from "@opentui/core";

// Module imports
import { LogType } from "#modules/notification";

// Class & type imports
import type { Tag } from "./Tag";

/**
 * A log entry in a standardized form enabling filtering by {@linkcode type} and {@linkcode timestamp | date}.
 * {@linkcode tags} can be used to filter by origin, purpose or similar properties of the message, when provided.
 */
interface LogEntry {
	/**
	 * Content of the log entry.
	 * @see {@linkcode StyledText}
	 */
	readonly content: StyledText;

	/**
	 * Tags describing the origin and purpose of the log entry. Can be used for filtering.
	 * @see {@linkcode Tag}
	 */
	tags?: Tag[];

	/** Timestamp of the log entries creation. Can be used for filtering. */
	readonly timestamp: Date;

	/**
	 * Type of the log entry. Can be used for filtering.
	 * @see {@linkcode LogEntry}
	 */
	readonly type: LogType;
}

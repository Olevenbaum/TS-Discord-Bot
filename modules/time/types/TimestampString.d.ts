/** String representing a date */
export type DateString = `${string & { __brand: "" }}`;

/** String representing a time */
export type TimeString = `${string & { __brand: "" }}`;

/** String representing a timestamp */
export type TimestampString = `${DateString} ${TimeString}` | `${TimeString} ${DateString}`;

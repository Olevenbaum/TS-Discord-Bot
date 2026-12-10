/** ISO 8601 date format type */
export type ISO8601DateFormat = `${"calendar" | "ordinal" | "week"}`;

/** ISO 8601 time precision type */
export type ISO8601TimePrecision = `${"date only" | "hours" | "minutes" | "seconds" | "milliseconds"}`;

/** ISO 8601 timezone type */
export type ISO8601Timezone = `${"utc" | "local offset" | "no timezone"}`;

/** ISO 8601 separator style type */
export type ISO8601SeperatorStyle = `${"basic" | "extended"}`;

/** Combined ISO 8601 format string */
export type ISO8601FormatString =
	`${ISO8601DateFormat} ${ISO8601TimePrecision} ${ISO8601Timezone} ${ISO8601SeperatorStyle}`;

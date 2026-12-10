// Module imports
import { serializePreferences } from "./serializePreferences";

// Class & type imports
import type { Configuration, UnresolvedConfiguration } from "./types";

/**
 * Converts individual runtime notification preferences back to their JSON-compatible representation.
 * @param notifications Notification preferences to convert
 * @returns Converted notification preferences
 * @see {@linkcode Configuration}
 * @see {@linkcode UnresolvedConfiguration}
 */
export function serializeNotifications(
	notifications: Configuration["notifications"],
): NonNullable<UnresolvedConfiguration["notifications"]> {
	if (typeof notifications === "boolean") {
		return notifications;
	}

	const { excludedTypes, types, members, teamRoles, ...otherPreferences } = notifications;

	return {
		...otherPreferences,
		...(excludedTypes ? { excludedTypes: [...excludedTypes] } : {}),
		...(types ? { types: [...types] } : {}),
		members: Object.fromEntries(
			[...members].map(([member, preferences]) => [member, serializePreferences(preferences)]),
		),
		teamRoles: Object.fromEntries(
			[...teamRoles].map(([role, preferences]) => [role, serializePreferences(preferences)]),
		),
	};
}

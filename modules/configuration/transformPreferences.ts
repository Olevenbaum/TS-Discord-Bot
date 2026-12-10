// External library imports
import { Collection, TeamMemberRole } from "discord.js";

// Module imports
import { transformPreference } from "./transformPreference";

// Class & type imports
import type { NotificationPreferences, UnresolvedNotificationPreferences } from "./types";

/**
 * Transformes
 * {@link UnresolvedNotificationPreferences | notification preferences as imported from the configuration file} to the
 * {@link NotificationPreferences | expected type}
 * @param preferences Unresolved notification preferences
 * @returns Resolved/transformed notification preferences
 * @see {@linkcode NotificationPreferences}
 * @see {@linkcode UnresolvedNotificationPreferences}
 */
export function transformPreferences(preferences: UnresolvedNotificationPreferences): NotificationPreferences {
	return {
		...preferences,
		...transformPreference(preferences),
		members: new Collection(
			preferences.members
				? Object.entries(preferences.members).map(([member, individualPreference]) => [
						member,
						transformPreference(individualPreference),
					])
				: [],
		),
		teamRoles: new Collection(
			preferences.teamRoles
				? Object.entries(preferences.teamRoles).map(([role, individualPreference]) => [
						role as TeamMemberRole,
						transformPreference(individualPreference),
					])
				: [],
		),
	} as NotificationPreferences;
}

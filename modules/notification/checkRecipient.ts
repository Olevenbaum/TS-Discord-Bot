// External library imports
import { TeamMember } from "discord.js";

// Class & type imports
import { LogType } from "./classes";

// Data imports
import { configuration } from "#variables";

/**
 * Evaluates whether the member of the bot's team receives a notification.
 * @param type The type of the log message.
 * @param member The member to check. Providing no member checks the global preferences
 * @returns Whether the member receives a notification
 * @see {@linkcode LogType}
 */
export function checkRecipient(type: LogType, member?: TeamMember): boolean {
	/** Shortcut for {@linkcode configuration.notifications} */
	const preference = configuration.notifications;

	if (typeof preference === "boolean") {
		return preference;
	}

	if (member) {
		/** Preferences of the team member */
		const rolePreferences = preference.teamRoles.get(member.role);

		/** Individual team member preferences */
		const memberPreferences = preference.members.get(member.id);

		return (rolePreferences?.types ?? new Set())
			.union(memberPreferences?.types ?? new Set())
			.difference(
				(rolePreferences?.excludedTypes ?? new Set()).union(memberPreferences?.excludedTypes ?? new Set()),
			)
			.has(type);
	} else {
		if (typeof preference === "boolean") {
			return preference;
		}

		return (preference.types?.has(type) || !preference.excludedTypes?.has(type)) ?? true;
	}
}

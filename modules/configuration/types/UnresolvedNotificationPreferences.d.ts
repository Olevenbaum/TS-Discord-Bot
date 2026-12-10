// External library imports
import type { Snowflake, TeamMemberRole } from "discord.js";

// Module imports
import type { UnresolvedGeneralNotificationPreferences } from "./UnresolvedGeneralNotificationPreferences";

/** Notification preferences as represented in the configuration file. */
interface UnresolvedNotificationPreferences extends UnresolvedGeneralNotificationPreferences {
	/** A Discord channel in the associated guild to deliver the notifications to */
	forwardToChannel?: Snowflake;

	/** Team members with preferences that differ from the global settings */
	members?: Record<Snowflake, UnresolvedGeneralNotificationPreferences>;

	/** Team member roles with preferences that differ from the global settings */
	teamRoles?: Partial<Record<TeamMemberRole, UnresolvedGeneralNotificationPreferences>>;
}

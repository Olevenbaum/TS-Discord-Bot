// External library imports
import { Collection, type Snowflake, TeamMemberRole } from "discord.js";

// Class & type imports
import type { GeneralNotificationPreferences } from "./GeneralNotificationPreferences";
import type { UnresolvedNotificationPreferences } from "./UnresolvedNotificationPreferences";

/**
 * Represents the preferences for controlling bot notifications, including recipient, role and type filtering. This
 * allows fine-grained control over who receives notifications and their type.
 * @see {@linkcode GeneralNotificationPreferences}
 */
interface NotificationPreferences extends GeneralNotificationPreferences {
	/**
	 * A Discord channel in the associated guild to deliver the notifications to
	 * @see {@linkcode Snowflake}
	 */
	forwardToChannel?: Snowflake;

	/**
	 * Team members with special preferences that differ from the global settings.
	 * @see {@linkcode Collection}
	 * @see {@linkcode GeneralNotificationPreferences}
	 * @see {@linkcode Snowflake}
	 */
	readonly members: Collection<Snowflake, GeneralNotificationPreferences>;

	/**
	 * Team member roles with special preferences that differ from the global settings.
	 * @ee {@linkcode Collection}
	 * @see {@linkcode GeneralNotificationPreferences}
	 * @see {@linkcode TeamMemberRole}
	 */
	readonly teamRoles: Collection<TeamMemberRole, GeneralNotificationPreferences>;
}

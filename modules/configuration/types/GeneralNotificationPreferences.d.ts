// Module imports
import { LogType } from "#modules/notification";

// Class & type imports
import type { UnresolvedConfiguration } from "./UnresolvedConfiguration";
import type { UnresolvedGeneralNotificationPreferences } from "./UnresolvedGeneralNotificationPreferences";

/** General notification preferences that can be set globally and individually for each recipient. */
type GeneralNotificationPreferences = Omit<UnresolvedGeneralNotificationPreferences, "excludedTypes" | "types"> & {
	/**
	 * Types of notification not to deliver
	 * @see {@linkcode LogType}
	 */
	excludedTypes?: Set<LogType>;

	/**
	 * Types of notification to deliver
	 * @see {@linkcode LogType}
	 */
	types?: Set<LogType>;
};

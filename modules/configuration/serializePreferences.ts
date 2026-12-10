// Class & type imports
import type { GeneralNotificationPreferences, UnresolvedGeneralNotificationPreferences } from "./types";

/**
 * Converts individual runtime notification preferences back to their JSON-compatible representation.
 * @param preferences
 * @returns
 * @see {@linkcode GeneralNotificationPreferences}
 * @see {@linkcode UnresolvedGeneralNotificationPreferences}
 */
export function serializePreferences(
	preferences: GeneralNotificationPreferences,
): UnresolvedGeneralNotificationPreferences {
	const { excludedTypes, types, ...otherPreferences } = preferences;

	return {
		...otherPreferences,
		...(excludedTypes ? { excludedTypes: [...excludedTypes] } : {}),
		...(types ? { types: [...types] } : {}),
	};
}

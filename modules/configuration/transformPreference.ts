// Class & type imports
import type { GeneralNotificationPreferences, UnresolvedGeneralNotificationPreferences } from "./types";

/**
 * Transforms the preference from an array to a set as required for the finished configuration
 * @param preference The preferences to transform
 * @returns The transformed preferences
 */
export function transformPreference(
	preference: UnresolvedGeneralNotificationPreferences,
): GeneralNotificationPreferences {
	/**
	 * Transformed preferences
	 * @see {@linkcode GeneralNotificationPreferences}
	 */
	const transformedPreference = Object.fromEntries(
		Object.entries(preference).filter(([key]) => !["excludedTypes", "types"].includes(key)),
	) as GeneralNotificationPreferences;

	if (preference.excludedTypes) {
		transformedPreference.excludedTypes = new Set(preference.excludedTypes);
	}

	if (preference.types) {
		transformedPreference.types = new Set(preference.types);
	}

	return transformedPreference;
}

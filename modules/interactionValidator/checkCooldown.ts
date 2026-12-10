/**
 * Checks whether a single cooldown expired. Returns the duration a user has to wait to use the interaction again. If
 * the cooldown already expired or there is no active cooldown, `0` is returned.
 * @param duration Duration of the cooldown that has to expire between interactions
 * @param lastUsedAt Timestamp the interaction was called last
 * @param interactionTimestamp Timestamp of the current interaction
 * @returns The duration the user has to wait to use the interaction
 */
export function checkCooldown(duration?: number, lastUsedAt?: Date, interactionTimestamp?: Date): number {
	if (duration && lastUsedAt) {
		const remainingCooldown =
			duration - ((interactionTimestamp?.getTime() ?? Date.now()) - lastUsedAt.getTime()) / 1000;

		return remainingCooldown > 0 ? remainingCooldown : 0;
	}

	return 0;
}

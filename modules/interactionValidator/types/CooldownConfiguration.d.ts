/**
 * Defines cooldowns for different interactables. A cooldown can be set for {@linkcode user | users}, globally on a
 * {@linkcode guild | server} and per member on a server. A {@linkcode global} cooldown is valid all across Discord.
 * All cooldowns are counted in seconds.
 */
export interface CooldownConfiguration {
	/** Cooldown in seconds valid all across Discord */
	readonly global?: number;

	/** Cooldown in seconds on any server */
	readonly guild?:
		| number
		| {
				/** Cooldown in seconds for a single member on the server respectively */
				perMember: number;

				/** Cooldown of the guild-wide cooldown in seconds*/
				global: number;
		  };

	/** Cooldown in seconds for each single user respectively */
	readonly user?: number;
}

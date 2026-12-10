// Class & type imports
import type { OptionalKeys } from "#types";
import type { UnresolvedConfiguration } from "../types";

/**
 * Default values of the configuration. Missing entries in the configuration file are set with these default values.
 * @see {@linkcode UnresolvedConfiguration}
 */
export const defaultConfiguration: Required<Pick<UnresolvedConfiguration, OptionalKeys<UnresolvedConfiguration>>> = {
	autocompleteErrorCooldown: 300,
	autoUpdate: true,
	blockedUsers: true,
	botInteraction: false,
	logDate: false,
	logging: true,
	notifications: true,
} as const;

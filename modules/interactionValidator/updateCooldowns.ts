// External library imports
import type { Snowflake } from "discord.js";

// Class & type imports
import type { CooldownConfiguration } from "./types";

// Database model imports
import {
	Guild,
	GuildCooldown,
	GuildMember,
	GuildMemberCooldown,
	InteractableCooldown,
	User,
	UserCooldown,
} from "#databaseModels";

/**
 * Stores the use of an interactable for every cooldown scope that is configured. The global use time is always stored,
 * user, guild and guild member records are only stored if the respective cooldown is set. Required users, guilds and
 * guild members are created first, so the cooldown records can reference them.
 * @param cooldownConfiguration Cooldowns configured for the interactable
 * @param identifier Interactable that was used and the user and guild it was used by or in
 * @param timestamp Time of the interaction, defaults to the current time
 * @see {@linkcode CooldownConfiguration}
 */
export async function updateCooldowns(
	cooldownConfiguration: CooldownConfiguration,
	identifier: Pick<InteractableCooldown, "name" | "type"> & { guildId?: Snowflake; userId: Snowflake },
	timestamp: Date = new Date(),
): Promise<void> {
	/** Whether to store the use for the guild, the guild member and the user respectively */
	const store = {
		guild:
			identifier.guildId &&
			((typeof cooldownConfiguration.guild === "number"
				? cooldownConfiguration.guild
				: cooldownConfiguration.guild?.global) ??
				0 > 0),

		guildMember:
			identifier.guildId &&
			(typeof cooldownConfiguration.guild === "number" ? 0 : (cooldownConfiguration.guild?.perMember ?? 0) > 0),

		user: (cooldownConfiguration.user ?? 0) > 0,
	};

	const [[interactableCooldown]] = await Promise.all([
		InteractableCooldown.upsert({ lastUsedAt: timestamp, name: identifier.name, type: identifier.type }),

		store.user || store.guildMember
			? User.findOrCreate({ where: { id: identifier.userId }, defaults: { id: identifier.userId } })
			: undefined,

		store.guild || store.guildMember
			? Guild.findOrCreate({ where: { id: identifier.guildId! }, defaults: { id: identifier.guildId! } })
			: undefined,
	]);

	const [guildMember] = store.guildMember
		? await GuildMember.findOrCreate({
				where: { guildId: identifier.guildId!, userId: identifier.userId },
				defaults: { guildId: identifier.guildId!, userId: identifier.userId },
			})
		: [undefined];

	await Promise.all([
		store.user
			? UserCooldown.upsert({ cooldownId: interactableCooldown.id, timestamp, userId: identifier.userId })
			: undefined,

		store.guild
			? GuildCooldown.upsert({ cooldownId: interactableCooldown.id, guildId: identifier.guildId!, timestamp })
			: undefined,

		guildMember
			? GuildMemberCooldown.upsert({
					cooldownId: interactableCooldown.id,
					guildMemberId: guildMember.id,
					timestamp,
				})
			: undefined,
	]);
}

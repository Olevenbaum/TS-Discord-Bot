// External library imports
import {
	type CreationOptional,
	DataTypes,
	type InferAttributes,
	type InferCreationAttributes,
	Model,
	type NonAttribute,
} from "@sequelize/core";
import {
	Attribute,
	AutoIncrement,
	Default,
	HasMany,
	NotNull,
	PrimaryKey,
	Unique,
} from "@sequelize/core/decorators-legacy";
import type { Snowflake } from "discord.js";

// Class & type imports
import { GuildMemberCooldown } from "./GuildMemberCooldown";

/**
 * Stores a user's membership data for a guild.
 *
 * The unique {@linkcode userId} and {@linkcode guildId} pair prevents duplicate membership records, while
 * {@linkcode id} provides a single key for related cooldown records.
 * @see {@linkcode Model}
 */
export class GuildMember extends Model<InferAttributes<GuildMember>, InferCreationAttributes<GuildMember>> {
	/**
	 * Cooldown records for this guild member, when loaded in a query.
	 * @see {@linkcode GuildMemberCooldown}
	 */
	@HasMany(() => GuildMemberCooldown, { foreignKey: "guildMemberId" })
	declare cooldowns?: NonAttribute<GuildMemberCooldown[]>;

	/**
	 * When this membership record was created.
	 * @see {@linkcode Date}
	 */
	declare createdAt: CreationOptional<Date>;

	/** Auto-incrementing database ID used by related cooldown records. */
	@Attribute(DataTypes.INTEGER)
	@AutoIncrement
	@PrimaryKey
	declare id: CreationOptional<number>;

	/** Whether the user is blocked from interacting with the bot in this guild. */
	@Attribute(DataTypes.BOOLEAN)
	@Default(false)
	declare blocked: CreationOptional<boolean>;

	/**
	 * Discord ID of the user who blocked this member in the guild.
	 * @see {@linkcode Snowflake}
	 */
	@Attribute(DataTypes.STRING(20))
	declare blockedBy: Snowflake | null;

	/** Reason this member was blocked in the guild. */
	@Attribute(DataTypes.TEXT)
	declare blockReason: string | null;

	/**
	 * Discord ID of the guild this membership belongs to.
	 * @see {@linkcode Snowflake}
	 */
	@Attribute(DataTypes.STRING(20))
	@NotNull
	@Unique("uniqueGuildMember")
	declare guildId: Snowflake;

	/**
	 * When this membership record was last updated.
	 * @see {@linkcode Date}
	 */
	declare updatedAt: CreationOptional<Date>;

	/**
	 * Discord ID of the user who belongs to the guild.
	 * @see {@linkcode Snowflake}
	 */
	@Attribute(DataTypes.STRING(20))
	@NotNull
	@Unique("uniqueGuildMember")
	declare userId: Snowflake;
}

export { GuildMember as default };

// External library imports
import {
	type CreationOptional,
	DataTypes,
	type InferAttributes,
	type InferCreationAttributes,
	Model,
	type NonAttribute,
} from "@sequelize/core";
import { Attribute, BelongsToMany, Default, HasMany, PrimaryKey } from "@sequelize/core/decorators-legacy";
import type { Snowflake } from "discord.js";

// Class & type imports
import Guild from "./Guild";
import GuildMember from "./GuildMember";
import { UserCooldown } from "./UserCooldown";

/**
 * Represents a Discord user who has interacted with the bot. Stores global block status and links the user to guild
 * memberships and cooldown records.
 * @see {@linkcode Model}
 */
export class User extends Model<InferAttributes<User>, InferCreationAttributes<User>> {
	/**
	 * Timestamp when this user was first recorded in the database.
	 * @see {@linkcode Date}
	 */
	declare createdAt: CreationOptional<Date>;

	/**
	 * Cooldown records associated with this user. This association is available when included in a query.
	 * @see {@linkcode UserCooldown}
	 */
	@HasMany(() => UserCooldown, { foreignKey: "userId" })
	declare cooldowns?: NonAttribute<UserCooldown[]>;

	/** Whether this user is blocked from interacting with the bot in every guild and direct message. */
	@Attribute(DataTypes.BOOLEAN)
	@Default(false)
	declare blocked: CreationOptional<boolean>;

	/**
	 * Discord ID of the user who globally blocked this user.
	 * @see {@linkcode Snowflake}
	 */
	@Attribute(DataTypes.STRING(20))
	declare blockedBy: Snowflake | null;

	/** Reason this user was globally blocked. */
	@Attribute(DataTypes.TEXT)
	declare blockReason: string | null;

	/**
	 * Guilds this user is known in. The association includes the guild membership data when included in a query.
	 * @see {@linkcode Guild}
	 */
	@BelongsToMany(() => Guild, { through: () => GuildMember, inverse: { as: "members" } })
	declare guilds?: NonAttribute<Guild[]>;

	/**
	 * Discord ID of this user. Serves as the primary key.
	 * @see {@linkcode Snowflake}
	 */
	@Attribute(DataTypes.STRING(20))
	@PrimaryKey
	declare id: Snowflake;

	/**
	 * Timestamp when this user record was last updated.
	 * @see {@linkcode Date}
	 */
	declare updatedAt: CreationOptional<Date>;
}

export { User as default };

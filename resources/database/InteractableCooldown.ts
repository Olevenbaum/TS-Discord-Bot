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
	Table,
	Unique,
} from "@sequelize/core/decorators-legacy";
import { InteractionType } from "discord.js";

// Class & type imports
import { GuildCooldown } from "./GuildCooldown";
import { GuildMemberCooldown } from "./GuildMemberCooldown";
import { UserCooldown } from "./UserCooldown";

/**
 * Stores an interactable's global last-use time and identifies its scoped cooldown records.
 *
 * The unique {@linkcode type} and {@linkcode name} pair identifies an interactable; {@linkcode id} is the single key
 * referenced by related cooldown models.
 * @see {@linkcode Model}
 */
@Table({ timestamps: false })
export class InteractableCooldown extends Model<
	InferAttributes<InteractableCooldown>,
	InferCreationAttributes<InteractableCooldown>
> {
	/**
	 * Cooldown records scoped to guilds, when loaded in a query.
	 * @see {@linkcode GuildCooldown}
	 */
	@HasMany(() => GuildCooldown, { foreignKey: "cooldownId" })
	declare guildCooldowns?: NonAttribute<GuildCooldown[]>;

	/**
	 * Cooldown records scoped to guild members, when loaded in a query.
	 * @see {@linkcode GuildMemberCooldown}
	 */
	@HasMany(() => GuildMemberCooldown, { foreignKey: "cooldownId" })
	declare guildMemberCooldowns?: NonAttribute<GuildMemberCooldown[]>;

	/** Auto-incrementing database ID used by related cooldown records. */
	@Attribute(DataTypes.INTEGER)
	@AutoIncrement
	@PrimaryKey
	declare id: CreationOptional<number>;

	/**
	 * Cooldown records scoped to users, when loaded in a query.
	 * @see {@linkcode UserCooldown}
	 */
	@HasMany(() => UserCooldown, { foreignKey: "cooldownId" })
	declare userCooldowns?: NonAttribute<UserCooldown[]>;

	/** Time this interactable was last used globally. */
	@Attribute(DataTypes.DATE)
	@NotNull
	@Default(DataTypes.NOW)
	declare lastUsedAt: Date;

	/** Name of the interactable; unique together with {@linkcode type}. */
	@Attribute(DataTypes.STRING)
	@NotNull
	@Unique("uniqueInteractable")
	declare name: string;

	/**
	 * Discord interaction type this interactable refers to; unique together with {@linkcode name}.
	 * @see {@linkcode InteractionType}
	 */
	@Attribute(DataTypes.INTEGER)
	@NotNull
	@Unique("uniqueInteractable")
	declare type: InteractionType;
}

export { InteractableCooldown as default };

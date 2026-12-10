// External library imports
import {
	DataTypes,
	type InferAttributes,
	type InferCreationAttributes,
	Model,
	type NonAttribute,
} from "@sequelize/core";
import { Attribute, BelongsTo, NotNull, PrimaryKey, Table } from "@sequelize/core/decorators-legacy";
import type { Snowflake } from "discord.js";

// Class & type imports
import { Guild } from "./Guild";
import { InteractableCooldown } from "./InteractableCooldown";

/**
 * Stores the last use time for one interactable's cooldown in a guild.
 *
 * The composite primary key allows one cooldown record per interactable and guild.
 * @see {@linkcode Model}
 */
@Table({ timestamps: false })
export class GuildCooldown extends Model<InferAttributes<GuildCooldown>, InferCreationAttributes<GuildCooldown>> {
	/** ID of the interactable whose guild cooldown this records. */
	@Attribute(DataTypes.INTEGER)
	@NotNull
	@PrimaryKey
	declare cooldownId: number;

	/**
	 * Guild associated with this cooldown, when loaded in a query.
	 * @see {@linkcode Guild}
	 */
	@BelongsTo(() => Guild, { foreignKey: "guildId" })
	declare guild?: NonAttribute<Guild>;

	/**
	 * Discord ID of the guild this cooldown applies to.
	 * @see {@linkcode Snowflake}
	 */
	@Attribute(DataTypes.STRING(20))
	@NotNull
	@PrimaryKey
	declare guildId: Snowflake;

	/**
	 * Interactable associated with this cooldown, when loaded in a query.
	 * @see {@linkcode InteractableCooldown}
	 */
	@BelongsTo(() => InteractableCooldown, { foreignKey: "cooldownId" })
	declare interactable?: NonAttribute<InteractableCooldown>;

	/** Time this interactable was last used in the guild. */
	@Attribute(DataTypes.DATE)
	@NotNull
	declare timestamp: Date;
}

export { GuildCooldown as default };

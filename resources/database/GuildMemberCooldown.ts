// External library imports
import {
	DataTypes,
	type InferAttributes,
	type InferCreationAttributes,
	Model,
	type NonAttribute,
} from "@sequelize/core";
import { Attribute, BelongsTo, NotNull, PrimaryKey, Table } from "@sequelize/core/decorators-legacy";

// Class & type imports
import { GuildMember } from "./GuildMember";
import { InteractableCooldown } from "./InteractableCooldown";

/**
 * Stores the last use time for one interactable's cooldown for one guild member.
 *
 * The composite primary key allows one cooldown record per interactable and guild member.
 * @see {@linkcode Model}
 */
@Table({ timestamps: false })
export class GuildMemberCooldown extends Model<
	InferAttributes<GuildMemberCooldown>,
	InferCreationAttributes<GuildMemberCooldown>
> {
	/** ID of the interactable whose member cooldown this records. */
	@Attribute(DataTypes.INTEGER)
	@NotNull
	@PrimaryKey
	declare cooldownId: number;

	/**
	 * Guild member associated with this cooldown, when loaded in a query.
	 * @see {@linkcode GuildMember}
	 */
	@BelongsTo(() => GuildMember, { foreignKey: "guildMemberId" })
	declare guildMember?: NonAttribute<GuildMember>;

	/**
	 * Database ID of the guild member this cooldown applies to.
	 * @see {@linkcode GuildMember.id}
	 */
	@Attribute(DataTypes.INTEGER)
	@NotNull
	@PrimaryKey
	declare guildMemberId: number;

	/**
	 * Interactable associated with this cooldown, when loaded in a query.
	 * @see {@linkcode InteractableCooldown}
	 */
	@BelongsTo(() => InteractableCooldown, { foreignKey: "cooldownId" })
	declare interactable?: NonAttribute<InteractableCooldown>;

	/** Time this interactable was last used by the guild member. */
	@Attribute(DataTypes.DATE)
	@NotNull
	declare timestamp: Date;
}

export { GuildMemberCooldown as default };

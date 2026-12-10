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
import { InteractableCooldown } from "./InteractableCooldown";
import { User } from "./User";

/**
 * Stores the last use time for one interactable's cooldown for one user.
 *
 * The composite primary key allows one cooldown record per interactable and user.
 * @see {@linkcode Model}
 */
@Table({ timestamps: false })
export class UserCooldown extends Model<InferAttributes<UserCooldown>, InferCreationAttributes<UserCooldown>> {
	/** ID of the interactable whose user cooldown this records. */
	@Attribute(DataTypes.INTEGER)
	@NotNull
	@PrimaryKey
	declare cooldownId: number;

	/**
	 * Interactable associated with this cooldown, when loaded in a query.
	 * @see {@linkcode InteractableCooldown}
	 */
	@BelongsTo(() => InteractableCooldown, { foreignKey: "cooldownId" })
	declare interactable?: NonAttribute<InteractableCooldown>;

	/** Time this interactable was last used by the user. */
	@Attribute(DataTypes.DATE)
	@NotNull
	declare timestamp: Date;

	/**
	 * Discord ID of the user this cooldown applies to.
	 * @see {@linkcode Snowflake}
	 */
	@Attribute(DataTypes.STRING(20))
	@NotNull
	@PrimaryKey
	declare userId: Snowflake;

	/**
	 * User associated with this cooldown, when loaded in a query.
	 * @see {@linkcode User}
	 */
	@BelongsTo(() => User, { foreignKey: "userId" })
	declare user?: NonAttribute<User>;
}

export { UserCooldown as default };

// External library imports
import {
	type CreationOptional,
	DataTypes,
	type InferAttributes,
	type InferCreationAttributes,
	Model,
	type NonAttribute,
} from "@sequelize/core";
import { Attribute, PrimaryKey } from "@sequelize/core/decorators-legacy";
import type { Snowflake } from "discord.js";

// Class & type imports
import type User from "./User";

/**
 * A Discord guild (server) the bot has been used in.
 * @see {@linkcode Model}
 */
export class Guild extends Model<InferAttributes<Guild>, InferCreationAttributes<Guild>> {
	/**
	 * When this guild was first recorded in the database.
	 * @see {@linkcode Date}
	 */
	declare createdAt: CreationOptional<Date>;

	/**
	 * Discord ID of the guild.
	 * @see {@linkcode Snowflake}
	 */
	@Attribute(DataTypes.STRING(20))
	@PrimaryKey
	declare id: Snowflake;

	/**
	 * Users associated with this guild. This association is available when it is included in a query.
	 * @see {@linkcode User}
	 */
	declare members?: NonAttribute<User[]>;

	/**
	 * When this guild record was last updated.
	 * @see {@linkcode Date}
	 */
	declare updatedAt: CreationOptional<Date>;
}

export { Guild as default };

// External library imports
import { DataTypes, type InferAttributes, type InferCreationAttributes, Model } from "@sequelize/core";
import { Attribute, Default, NotNull, PrimaryKey, Table } from "@sequelize/core/decorators-legacy";

/**
 * To not receive error messages after each autocomplete error, timestamps are saved and error messages are printed after a given amount of time passed.
 * @see {@linkcode Model}
 */
@Table({ timestamps: false })
export class ApplicationCommandAutocompleteTimestamps extends Model<
	InferAttributes<ApplicationCommandAutocompleteTimestamps>,
	InferCreationAttributes<ApplicationCommandAutocompleteTimestamps>
> {
	/** ID of the chat input command this timestamp relates to */
	@Attribute(DataTypes.STRING)
	@PrimaryKey
	declare commandId: string;

	/** Timestamp of the last error message */
	@Attribute(DataTypes.DATE)
	@NotNull
	@Default(DataTypes.NOW)
	declare timestamp: Date;
}

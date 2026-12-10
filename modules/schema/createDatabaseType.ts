// Development environment imports
import {
	AnnotatedType,
	AnyType,
	DefinitionType,
	NumberType,
	ObjectProperty,
	ObjectType,
	StringType,
} from "ts-json-schema-generator";

/**
 *
 * @returns
 */
export function createDatabaseType(): DefinitionType {
	const describedString = (description: string) => new AnnotatedType(new StringType(), { description }, false);

	return new DefinitionType(
		"Options<PostgresDialect>",
		new AnnotatedType(
			new ObjectType(
				"Options<PostgresDialect>",
				[],
				[
					new ObjectProperty("database", describedString("Name of the database to connect to."), true),
					new ObjectProperty(
						"host",
						describedString("Hostname or IP address of the database server."),
						false,
					),
					new ObjectProperty("password", describedString("Password of the database user."), true),
					new ObjectProperty(
						"port",
						new AnnotatedType(
							new NumberType(),
							{ description: "Port the database server listens on." },
							false,
						),
						false,
					),
					new ObjectProperty("user", describedString("Name of the database user."), true),
				],
				new AnnotatedType(
					new AnyType(),
					{
						description:
							"Any other option Sequelize supports that can be written in JSON. These are not validated by the schema.",
					},
					false,
				),
			),
			{ description: "Connection options of the database as written in the configuration file." },
			false,
		),
	);
}

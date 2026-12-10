// Development environment imports
import type { Path } from "typescript/unstable/ast";

// Class & type imports
import type { SchemaPatterns } from "./SchemaPatterns";

/**
 * Describes the source type, defaults, and output file used to generate a JSON schema.
 * @template T Type represented by this schema definition.
 * @template Name Literal name used to identify the schema type.
 */
interface SchemaDefinition<T = object, Name extends string = string> {
	/** Default values to apply to the generated schema. */
	defaults?: Partial<T>;

	/**
	 * File name of the generated schema
	 * @default - {@linkcode type} in lower case
	 */
	fileName: string;

	/** Regular-expression patterns for string values in the type's nested structure. */
	patterns?: SchemaPatterns<T>;

	/** Path to find the type under */
	sourcePath: Path;

	/** Name of the type */
	type: Name;
}

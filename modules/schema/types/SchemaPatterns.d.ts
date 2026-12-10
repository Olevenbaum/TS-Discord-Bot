// Class & type imports
import type { SchemaPatternsFor } from "./SchemaPatternsFor";

/**
 * Creates a pattern shape from a type: string leaves become `RegExp`, non-string leaves are omitted, and object or
 * array structure is retained only when it contains a string leaf. Recursion is limited to five object or array
 * levels.
 * @template T Type from which to create the pattern shape.
 * @see {@linkcode SchemaPatternsFor}
 */
type SchemaPatterns<T> = SchemaPatternsFor<T, 5>;

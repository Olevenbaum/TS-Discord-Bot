// Class & type imports
import type { SchemaPatternsFor } from "./SchemaPatternsFor";

/**
 * Selects object keys whose values contain string leaves within the remaining pattern depth.
 * @template T Object shape whose keys are inspected.
 * @template Depth Remaining recursive depth passed to {@linkcode SchemaPatternsFor}.
 */
type PatternKeys<T extends object, Depth extends number> = {
	[Key in keyof T]-?: [SchemaPatternsFor<T[Key], Depth>] extends [never] ? never : Key;
}[keyof T];

// Class & type imports
import type { Decrement } from "#types";
import type { PatternKeys } from "./PatternKeys";

/**
 * Recursively maps string values to regular expressions while retaining supported array and object structure.
 * @template T Type being converted into a pattern shape.
 * @template Depth Maximum remaining object and array levels to inspect.
 */
type SchemaPatternsFor<T, Depth extends number> = T extends string
	? RegExp
	: Depth extends 0
		? never
		: T extends (...args: never[]) => unknown
			? never
			: T extends readonly (infer Element)[]
				? [SchemaPatternsFor<Element, Decrement<Depth>>] extends [never]
					? never
					: T extends unknown[]
						? SchemaPatternsFor<Element, Decrement<Depth>>[]
						: readonly SchemaPatternsFor<Element, Decrement<Depth>>[]
				: T extends object
					? [PatternKeys<T, Decrement<Depth>>] extends [never]
						? never
						: {
								[Key in PatternKeys<T, Decrement<Depth>>]?: SchemaPatternsFor<T[Key], Decrement<Depth>>;
							}
					: never;

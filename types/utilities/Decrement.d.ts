// Class & type imports
import { LengthTuple } from "./LengthTuple";

/**
 * Subtracts one from a numeric literal type, returning `never` when the tuple length cannot be decremented.
 * @template Number Numeric literal type to decrement.
 * @see {@linkcode LengthTuple}
 */
type Decrement<Number extends number> = LengthTuple<Number> extends [unknown, ...infer Rest] ? Rest["length"] : never;

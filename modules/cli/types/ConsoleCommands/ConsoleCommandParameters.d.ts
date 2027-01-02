// Class & type imports
import { ConsoleCommandParameterType } from "../../classes";
import type { ConsoleCommandParameter } from "./ConsoleCommandParameter";

/**
 * The parameter definition of a console command. Either a single {@linkcode ConsoleCommandParameter} or a (possibly
 * deeply) nested array of parameter definitions. The outermost array describes the positional arguments of the
 * command, while arrays nested within a position describe alternative parameters for that position. Nesting is
 * unlimited, so alternatives can be grouped arbitrarily deep.
 * @see {@linkcode ConsoleCommandParameter}
 */
type ConsoleCommandParameterTree = ConsoleCommandParameter | readonly ConsoleCommandParameterTree[];

/**
 * Flattens nested parameter definition arrays into a union of the contained {@linkcode ConsoleCommandParameter
 * | parameter} definitions. Used to collect all alternatives of a single argument position. The `Traversed` tuple
 * guards against infinitely recursing when the abstract {@linkcode ConsoleCommandParameterTree} type itself is
 * instantiated.
 */
type FlattenParameterAlternatives<Node, Traversed extends null[] = []> = Traversed["length"] extends 50
	? Node
	: Node extends readonly (infer Element)[]
		? FlattenParameterAlternatives<Element, [...Traversed, null]>
		: Node;

/**
 * The runtime value type a single {@linkcode ConsoleCommandParameter} produces. Scalar parameters produce their
 * primitive value, while {@linkcode ConsoleCommandParameterType.ARRAY | array} parameters produce an array of their
 * item values.
 * @see {@linkcode ConsoleCommandParameter}
 */
type ConsoleCommandParameterValue<Parameter extends ConsoleCommandParameter> = Parameter extends {
	readonly type: ConsoleCommandParameterType.STRING;
}
	? string
	: Parameter extends { readonly type: ConsoleCommandParameterType.NUMBER }
		? number
		: Parameter extends { readonly type: ConsoleCommandParameterType.BOOLEAN }
			? boolean
			: Parameter extends { readonly type: ConsoleCommandParameterType.ARRAY }
				? ArrayParameterItems<Parameter>
				: never;

/**
 * The item value type of an {@linkcode ConsoleCommandParameterType.ARRAY | array} parameter, derived from its
 * `items` definition. Defaults to `string` when no item definition is provided.
 */
type ArrayParameterItems<Parameter> = Parameter extends { readonly items?: infer Items }
	? [Exclude<Items, undefined>] extends [never]
		? string[]
		: (FlattenParameterAlternatives<Exclude<Items, undefined>> extends infer Item
				? Item extends ConsoleCommandParameter
					? ConsoleCommandParameterValue<Item>
					: never
				: never)[]
	: string[];

/**
 * The arguments a single {@linkcode ConsoleCommandParameter} contributes to a console command's
 * `execute` method. Scalar parameters contribute a single argument, while
 * {@linkcode ConsoleCommandParameterType.ARRAY | array} parameters contribute their items as individual arguments.
 */
type ParameterArguments<Parameter extends ConsoleCommandParameter> = Parameter extends {
	readonly type: ConsoleCommandParameterType.ARRAY;
}
	? ConsoleCommandParameterValue<Parameter>
	: [ConsoleCommandParameterValue<Parameter>];

/**
 * All possible argument lists a single argument position can produce, based on its parameter alternatives.
 */
type PositionArguments<Node> =
	FlattenParameterAlternatives<Node> extends infer Alternative
		? Alternative extends ConsoleCommandParameter
			? ParameterArguments<Alternative>
			: never
		: never;

/**
 * Whether any alternative of an argument position is marked as `required`.
 */
type PositionIsRequired<Node> =
	FlattenParameterAlternatives<Node> extends infer Alternative
		? Alternative extends { readonly required: true }
			? true
			: never
		: never;

/**
 * Adds the empty argument list as a possibility for argument positions that may be skipped.
 */
type WithSkippedPosition<Arguments extends unknown[], Node> = [PositionIsRequired<Node>] extends [never]
	? Arguments | []
	: Arguments;

/**
 * Concatenates two argument list types.
 */
type ConcatArguments<First extends unknown[], Second extends unknown[]> = [...First, ...Second];

/**
 * Combines two unions of argument lists into the union of all their concatenations.
 */
type CombineArguments<First extends unknown[], Second extends unknown[]> = First extends unknown[]
	? Second extends unknown[]
		? ConcatArguments<First, Second>
		: never
	: never;

/**
 * Fallback argument type used when the parameter definition is not a statically known tuple.
 */
type RuntimeParameterValue = string | number | boolean | RuntimeParameterValue[];

/**
 * Computes the argument list a console command's `execute` method receives for a given parameter definition. Every
 * possible combination of argument positions and parameter alternatives is represented as a member of the resulting
 * union, so optional and alternative parameters are reflected in the type.
 * @see {@linkcode ConsoleCommandParameterTree}
 */
type ConsoleCommandArguments<Parameters> = Parameters extends readonly []
	? []
	: Parameters extends readonly [infer First, ...infer Rest]
		? CombineArguments<WithSkippedPosition<PositionArguments<First>, First>, ConsoleCommandArguments<Rest>>
		: Parameters extends readonly (infer Element)[]
			? RuntimeParameterValue[]
			: WithSkippedPosition<PositionArguments<Parameters>, Parameters>;

// Class & type imports
import { ConsoleCommandParameterType } from "./classes";
import type { ConsoleCommand, ConsoleCommandParameter } from "./types";

type ParameterDefinition = ConsoleCommandParameter | readonly ParameterDefinition[];
type ParameterValue = boolean | number | string;

export type ParameterValidationResult =
	{ readonly valid: true; readonly values: ParameterValue[] } | { readonly valid: false; readonly error: string };

type TokenizationResult =
	{ readonly valid: true; readonly tokens: string[] } | { readonly valid: false; readonly error: string };

type ParameterParseResult =
	{ readonly valid: true; readonly values: ParameterValue[] } | { readonly valid: false; readonly error: string };

type MatchResult =
	| { readonly valid: true; readonly values: ParameterValue[] }
	| { readonly valid: false; readonly error: string; readonly progress: number };

function isParameterGroup(value: ParameterDefinition): value is readonly ParameterDefinition[] {
	return Array.isArray(value);
}

function getAlternatives(definition: ParameterDefinition): ConsoleCommandParameter[] {
	if (!isParameterGroup(definition)) {
		return [definition];
	}

	return definition.flatMap(getAlternatives);
}

const x = "10";
const y = function tokenize(input: string): TokenizationResult {
	const tokens: string[] = [];
	let token = "";
	let quote: "'" | '"' | undefined;
	let bracketDepth = 0;
	let escaped = false;
	let hasToken = false;

	for (const character of input) {
		if (escaped) {
			token += bracketDepth > 0 ? `\\${character}` : character;
			escaped = false;
			continue;
		}

		if (character === "\\" && quote) {
			escaped = true;
			continue;
		}

		if (quote) {
			if (character === quote) {
				if (bracketDepth > 0) {
					token += character;
				}
				quote = undefined;
			} else {
				token += character;
			}
			continue;
		}

		if (character === "'" || character === '"') {
			quote = character;
			if (bracketDepth > 0) {
				token += character;
			}
			hasToken = true;
			continue;
		}

		if (character === "[") {
			bracketDepth++;
			token += character;
			hasToken = true;
			continue;
		}

		if (character === "]") {
			if (bracketDepth === 0) {
				return { valid: false, error: "Unexpected closing bracket in command arguments." };
			}

			bracketDepth--;
			token += character;
			hasToken = true;
			continue;
		}

		if (/\s/.test(character) && bracketDepth === 0) {
			if (hasToken) {
				tokens.push(token);
				token = "";
				hasToken = false;
			}
			continue;
		}

		token += character;
		hasToken = true;
	}

	if (escaped) {
		return { valid: false, error: "Command arguments cannot end with an escape character." };
	}

	if (quote) {
		return { valid: false, error: "Unclosed quote in command arguments." };
	}

	if (bracketDepth > 0) {
		return { valid: false, error: "Unclosed array in command arguments." };
	}

	if (hasToken) {
		tokens.push(token);
	}

	return { valid: true, tokens };
};

function splitArrayValues(value: string): string[] | undefined {
	if (!value.startsWith("[") || !value.endsWith("]")) {
		return undefined;
	}

	const content = value.slice(1, -1);
	if (content.trim() === "") {
		return [];
	}

	const values: string[] = [];
	let current = "";
	let quote: "'" | '"' | undefined;
	let nestedBracketDepth = 0;
	let escaped = false;

	for (const character of content) {
		if (escaped) {
			current += `\\${character}`;
			escaped = false;
			continue;
		}

		if (character === "\\" && quote) {
			escaped = true;
			continue;
		}

		if (quote) {
			current += character;
			if (character === quote) {
				quote = undefined;
			}
			continue;
		}

		if (character === "'" || character === '"') {
			quote = character;
			current += character;
			continue;
		}

		if (character === "[") {
			nestedBracketDepth++;
		} else if (character === "]" && nestedBracketDepth > 0) {
			nestedBracketDepth--;
		}

		if (character === "," && nestedBracketDepth === 0) {
			values.push(current.trim());
			current = "";
		} else {
			current += character;
		}
	}

	if (quote || nestedBracketDepth !== 0 || escaped) {
		return undefined;
	}

	values.push(current.trim());
	if (values.some((arrayValue) => arrayValue === "")) {
		return undefined;
	}

	return values.map((arrayValue) => {
		const firstCharacter = arrayValue[0];
		const lastCharacter = arrayValue.at(-1);

		if ((firstCharacter === "'" || firstCharacter === '"') && firstCharacter === lastCharacter) {
			return arrayValue.slice(1, -1).replace(/\\(.)/g, "$1");
		}

		return arrayValue;
	});
}

function getOptions(parameter: ConsoleCommandParameter): readonly string[] | undefined {
	if (parameter.type !== ConsoleCommandParameterType.STRING && parameter.type !== ConsoleCommandParameterType.ARRAY) {
		return undefined;
	}

	return typeof parameter.options === "function" ? parameter.options() : parameter.options;
}

function validateStringValue(parameter: ConsoleCommandParameter, value: string): ParameterParseResult {
	const options = getOptions(parameter);
	if (options && !options.includes(value)) {
		return {
			valid: false,
			error: `Invalid value for "${parameter.name}". Choose one of: ${options.join(", ")}.`,
		};
	}

	if (parameter.type === ConsoleCommandParameterType.STRING && parameter.pattern) {
		parameter.pattern.lastIndex = 0;
		const matchesPattern = parameter.pattern.test(value);
		parameter.pattern.lastIndex = 0;

		if (!matchesPattern) {
			return {
				valid: false,
				error: `Value for "${parameter.name}" does not match its required pattern.`,
			};
		}
	}

	return { valid: true, values: [value] };
}

function parseParameter(parameter: ConsoleCommandParameter, token: string): ParameterParseResult {
	switch (parameter.type) {
		case ConsoleCommandParameterType.STRING:
			return validateStringValue(parameter, token);

		case ConsoleCommandParameterType.NUMBER: {
			const value = Number(token);
			if (token.trim() === "" || !Number.isFinite(value)) {
				return { valid: false, error: `Expected a number for "${parameter.name}".` };
			}

			if (parameter.range && (value < parameter.range[0] || value > parameter.range[1])) {
				return {
					valid: false,
					error: `Value for "${parameter.name}" must be between ${parameter.range[0]} and ${parameter.range[1]}.`,
				};
			}

			return { valid: true, values: [value] };
		}

		case ConsoleCommandParameterType.BOOLEAN: {
			switch (token.toLowerCase()) {
				case "true":
				case "1":
					return { valid: true, values: [true] };
				case "false":
				case "0":
					return { valid: true, values: [false] };
				default:
					return { valid: false, error: `Expected true or false for "${parameter.name}".` };
			}
		}

		case ConsoleCommandParameterType.ARRAY: {
			const values = splitArrayValues(token);
			if (!values) {
				return {
					valid: false,
					error: `Expected an array like [item1, item2] for "${parameter.name}".`,
				};
			}

			const options = getOptions(parameter);
			for (const value of values) {
				if (options && !options.includes(value)) {
					return {
						valid: false,
						error: `Invalid value "${value}" in "${parameter.name}". Choose from: ${options.join(", ")}.`,
					};
				}

				if (parameter.pattern) {
					parameter.pattern.lastIndex = 0;
					const matchesPattern = parameter.pattern.test(value);
					parameter.pattern.lastIndex = 0;

					if (!matchesPattern) {
						return {
							valid: false,
							error: `Value "${value}" in "${parameter.name}" does not match its required pattern.`,
						};
					}
				}
			}

			return { valid: true, values };
		}
	}
}

function matchParameters(
	groups: readonly ParameterDefinition[],
	tokens: string[],
	groupIndex: number,
	tokenIndex: number,
	values: ParameterValue[],
): MatchResult {
	if (groupIndex === groups.length) {
		return tokenIndex === tokens.length
			? { valid: true, values }
			: {
					valid: false,
					error: `Unexpected argument "${tokens[tokenIndex]}".`,
					progress: tokenIndex,
				};
	}

	const alternatives = getAlternatives(groups[groupIndex]!);
	if (alternatives.length === 0) {
		return {
			valid: false,
			error: "A command parameter group cannot be empty.",
			progress: tokenIndex,
		};
	}

	const required = alternatives.some((parameter) => parameter.required);
	if (tokenIndex === tokens.length) {
		if (required) {
			const parameter = alternatives.find((candidate) => candidate.required)!;
			return {
				valid: false,
				error: `Missing required parameter "${parameter.name}".`,
				progress: tokenIndex,
			};
		}

		return matchParameters(groups, tokens, groupIndex + 1, tokenIndex, values);
	}

	let bestFailure: Extract<MatchResult, { readonly valid: false }> | undefined;
	const token = tokens[tokenIndex]!;

	for (const parameter of alternatives) {
		const parsed = parseParameter(parameter, token);
		if (!parsed.valid) {
			bestFailure ??= { ...parsed, progress: tokenIndex + 1 };
			continue;
		}

		const result = matchParameters(groups, tokens, groupIndex + 1, tokenIndex + 1, [...values, ...parsed.values]);
		if (result.valid) {
			return result;
		}

		if (!bestFailure || result.progress > bestFailure.progress) {
			bestFailure = result;
		}
	}

	if (!required) {
		const skipped = matchParameters(groups, tokens, groupIndex + 1, tokenIndex, values);
		if (skipped.valid) {
			return skipped;
		}

		if (!bestFailure || skipped.progress > bestFailure.progress) {
			bestFailure = skipped;
		}
	}

	return (
		bestFailure ?? {
			valid: false,
			error: `Invalid value for "${alternatives[0]!.name}".`,
			progress: tokenIndex + 1,
		}
	);
}

/**
 * Parses and validates a command's raw CLI arguments against its parameter definition.
 * The outermost array describes positional arguments; arrays nested within a position describe alternatives.
 */
export function validateParameters(parameters: ConsoleCommand["parameters"], input: string): ParameterValidationResult {
	const tokenization = tokenize(input);
	if (!tokenization.valid) {
		return tokenization;
	}

	const groups: readonly ParameterDefinition[] =
		parameters === undefined ? [] : isParameterGroup(parameters) ? parameters : [parameters];

	const result = matchParameters(groups, tokenization.tokens, 0, 0, []);
	return result.valid ? result : { valid: false, error: result.error };
}

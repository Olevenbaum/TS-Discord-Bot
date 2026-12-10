// Development environment imports
import type { Schema } from "ts-json-schema-generator";

type SchemaNode = Schema | boolean;

function isPatternObject(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value) && !(value instanceof RegExp);
}

function getReferencedSchema(schema: Schema, reference: string): SchemaNode | undefined {
	const match = /^#\/(definitions|\$defs)\/(.+)$/.exec(reference);

	if (!match) {
		return;
	}

	const [, section, encodedName] = match;

	if (!section || !encodedName) {
		return;
	}

	const name = decodeURIComponent(encodedName).replace(/~1/g, "/").replace(/~0/g, "~");

	return section === "definitions" ? schema.definitions?.[name] : schema.$defs?.[name];
}

function collectPatternPaths(patterns: unknown, path: string = ""): string[] {
	if (patterns instanceof RegExp) {
		if (patterns.flags) {
			throw new Error(`JSON Schema patterns do not support RegExp flags at '${path || "<root>"}'.`);
		}

		return [path || "<root>"];
	}

	if (Array.isArray(patterns)) {
		return patterns.flatMap((pattern, index) => collectPatternPaths(pattern, `${path}[${index}]`));
	}

	if (isPatternObject(patterns)) {
		return Object.entries(patterns).flatMap(([key, pattern]) =>
			collectPatternPaths(pattern, path ? `${path}.${key}` : key),
		);
	}

	return [];
}

function addPattern(schema: Schema, pattern: RegExp): void {
	if (schema.pattern === undefined) {
		schema.pattern = pattern.source;
		return;
	}

	if (
		schema.pattern === pattern.source ||
		schema.allOf?.some((part) => typeof part !== "boolean" && part.pattern === pattern.source)
	) {
		return;
	}

	schema.allOf = [...(schema.allOf ?? []), { pattern: pattern.source }];
}

function applyPatternsToNode(
	root: Schema,
	schemaNode: SchemaNode | undefined,
	patterns: unknown,
	path: string,
	references: Set<string> = new Set(),
): Set<string> {
	const appliedPaths = new Set<string>();

	if (!schemaNode || typeof schemaNode === "boolean") {
		return appliedPaths;
	}

	if (schemaNode.$ref) {
		if (references.has(schemaNode.$ref)) {
			return appliedPaths;
		}

		const referencedSchema = getReferencedSchema(root, schemaNode.$ref);

		if (referencedSchema) {
			references.add(schemaNode.$ref);
			for (const matchedPath of applyPatternsToNode(root, referencedSchema, patterns, path, references)) {
				appliedPaths.add(matchedPath);
			}
			references.delete(schemaNode.$ref);
		}

		return appliedPaths;
	}

	for (const alternatives of [schemaNode.allOf, schemaNode.anyOf, schemaNode.oneOf]) {
		for (const alternative of alternatives ?? []) {
			for (const matchedPath of applyPatternsToNode(root, alternative, patterns, path, references)) {
				appliedPaths.add(matchedPath);
			}
		}
	}

	if (patterns instanceof RegExp) {
		const supportsString =
			schemaNode.type === undefined ||
			schemaNode.type === "string" ||
			(Array.isArray(schemaNode.type) && schemaNode.type.includes("string"));

		if (supportsString && !schemaNode.properties && !schemaNode.items && !schemaNode.anyOf && !schemaNode.oneOf) {
			addPattern(schemaNode, patterns);
			appliedPaths.add(path || "<root>");
		}

		return appliedPaths;
	}

	if (Array.isArray(patterns)) {
		const items = schemaNode.items;

		if (Array.isArray(items)) {
			patterns.forEach((pattern, index) => {
				for (const matchedPath of applyPatternsToNode(root, items[index], pattern, `${path}[${index}]`)) {
					appliedPaths.add(matchedPath);
				}
			});
		} else if (items) {
			patterns.forEach((pattern, index) => {
				for (const matchedPath of applyPatternsToNode(root, items, pattern, `${path}[${index}]`)) {
					appliedPaths.add(matchedPath);
				}
			});
		}

		return appliedPaths;
	}

	if (!isPatternObject(patterns)) {
		return appliedPaths;
	}

	if (schemaNode.properties) {
		for (const [key, nestedPatterns] of Object.entries(patterns)) {
			const propertySchema =
				schemaNode.properties[key] ??
				(schemaNode.additionalProperties !== undefined && typeof schemaNode.additionalProperties !== "boolean"
					? schemaNode.additionalProperties
					: undefined);

			for (const matchedPath of applyPatternsToNode(
				root,
				propertySchema,
				nestedPatterns,
				path ? `${path}.${key}` : key,
				references,
			)) {
				appliedPaths.add(matchedPath);
			}
		}
	} else if (schemaNode.items) {
		const itemSchemas = Array.isArray(schemaNode.items) ? schemaNode.items : [schemaNode.items];

		for (const itemSchema of itemSchemas) {
			for (const matchedPath of applyPatternsToNode(root, itemSchema, patterns, path, references)) {
				appliedPaths.add(matchedPath);
			}
		}
	} else if (schemaNode.additionalProperties && typeof schemaNode.additionalProperties !== "boolean") {
		for (const [key, nestedPatterns] of Object.entries(patterns)) {
			for (const matchedPath of applyPatternsToNode(
				root,
				schemaNode.additionalProperties,
				nestedPatterns,
				path ? `${path}.${key}` : key,
				references,
			)) {
				appliedPaths.add(matchedPath);
			}
		}
	}

	return appliedPaths;
}

/**
 * Applies the regular-expression leaves from a schema definition's pattern shape to the generated JSON schema.
 * Internal schema references, unions, nested object properties, records, and array items are followed as needed.
 * @template Patterns Type of the schema definition's pattern shape.
 * @param schema Generated JSON schema to update.
 * @param patterns Typed nested pattern shape from a schema mapping.
 * @throws If a pattern cannot be represented in the generated schema or uses unsupported RegExp flags.
 */
export function addPatterns<Patterns extends object>(schema: Schema, patterns: Patterns): void {
	const expectedPaths = collectPatternPaths(patterns);

	if (expectedPaths.length === 0) {
		return;
	}

	const appliedPaths = applyPatternsToNode(schema, schema, patterns, "");
	const missingPaths = expectedPaths.filter((path) => !appliedPaths.has(path));

	if (missingPaths.length > 0) {
		throw new Error(
			`Could not apply schema pattern${missingPaths.length === 1 ? "" : "s"} at: ${missingPaths.join(", ")}.`,
		);
	}
}

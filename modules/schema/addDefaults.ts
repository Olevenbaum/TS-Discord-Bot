// Development environment imports
import { isDeepStrictEqual } from "node:util";

// External library imports
import Ajv, { type AnySchema, type ValidateFunction } from "ajv";
import type { Schema } from "ts-json-schema-generator";

type SchemaNode = Schema | boolean;

interface SchemaSlot {
	get(): SchemaNode;
	set(node: SchemaNode): void;
}

function isSchemaObject(value: unknown): value is Schema {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
	if (!isSchemaObject(value)) {
		return false;
	}

	const prototype = Object.getPrototypeOf(value);
	return prototype === Object.prototype || prototype === null;
}

function isJsonValue(value: unknown, ancestors: Set<object> = new Set()): value is Schema["default"] {
	if (value === null || typeof value === "string" || typeof value === "boolean") {
		return true;
	}

	if (typeof value === "number") {
		return Number.isFinite(value);
	}

	if (typeof value !== "object") {
		return false;
	}

	if (ancestors.has(value)) {
		return false;
	}

	ancestors.add(value);
	const isValid = Array.isArray(value)
		? value.every((item) => isJsonValue(item, ancestors))
		: isPlainObject(value) && Object.values(value).every((item) => isJsonValue(item, ancestors));
	ancestors.delete(value);

	return isValid;
}

function getReferencedSchema(schema: Schema, reference: string): SchemaNode | undefined {
	if (!reference.startsWith("#/")) {
		return undefined;
	}

	let current: unknown = schema;

	for (const encodedPart of reference.slice(2).split("/")) {
		const part = decodeURIComponent(encodedPart).replace(/~1/g, "/").replace(/~0/g, "~");

		if (typeof current !== "object" || current === null || !(part in current)) {
			return undefined;
		}

		current = current[part as keyof typeof current];
	}

	return typeof current === "boolean" || isSchemaObject(current) ? current : undefined;
}

function createSlot(get: () => SchemaNode, set: (node: SchemaNode) => void): SchemaSlot {
	return { get, set };
}

function rootSlot(schema: Schema, type: string): SchemaSlot {
	if (schema.definitions?.[type] !== undefined) {
		return createSlot(
			() => schema.definitions?.[type] ?? false,
			(node) => {
				if (!schema.definitions) {
					schema.definitions = {};
				}
				schema.definitions[type] = node;
			},
		);
	}

	if (schema.$defs?.[type] !== undefined) {
		return createSlot(
			() => schema.$defs?.[type] ?? false,
			(node) => {
				if (!schema.$defs) {
					schema.$defs = {};
				}
				schema.$defs[type] = node;
			},
		);
	}

	return createSlot(
		() => schema,
		(node) => {
			if (typeof node === "boolean") {
				throw new Error(`The root schema for "${type}" cannot be replaced with a boolean schema.`);
			}

			for (const key of Object.keys(schema)) {
				Reflect.deleteProperty(schema, key);
			}
			Object.assign(schema, node);
		},
	);
}

function clearDefaultsFromSchemaValue(value: unknown, seen: WeakSet<object>): void {
	if (Array.isArray(value)) {
		for (const item of value) {
			clearDefaultsFromSchemaValue(item, seen);
		}
		return;
	}

	if (!isSchemaObject(value) || seen.has(value)) {
		return;
	}

	clearDefaults(value as Schema, seen);
}

function clearDefaults(node: Schema, seen: WeakSet<object> = new WeakSet()): void {
	if (seen.has(node)) {
		return;
	}

	seen.add(node);
	delete node.default;

	for (const field of [
		node.properties,
		node.patternProperties,
		node.additionalProperties,
		node.items,
		node.additionalItems,
		node.contains,
		node.propertyNames,
		node.dependencies,
		node.definitions,
		node.$defs,
		node.allOf,
		node.anyOf,
		node.oneOf,
		node.not,
		node.if,
		node.then,
		node.else,
	]) {
		clearDefaultsFromSchemaValue(field, seen);
	}
}

function expandReference(slot: SchemaSlot, schema: Schema): SchemaNode {
	const node = slot.get();

	if (typeof node === "boolean" || !node.$ref) {
		return node;
	}

	const referencedSchema = getReferencedSchema(schema, node.$ref);
	if (referencedSchema === undefined) {
		throw new Error(`Cannot apply defaults through unresolved schema reference "${node.$ref}".`);
	}

	const siblingSchema = { ...node };
	delete siblingSchema.$ref;
	const allOf = siblingSchema.allOf ?? [];
	delete siblingSchema.allOf;

	const expandedSchema: Schema = {
		...siblingSchema,
		allOf: [structuredClone(referencedSchema), ...allOf],
	};
	slot.set(expandedSchema);
	return expandedSchema;
}

function removeRootRequired(slot: SchemaSlot, schema: Schema, references: Set<string> = new Set()): void {
	let node = slot.get();
	if (typeof node === "boolean") {
		return;
	}

	if (node.$ref) {
		if (references.has(node.$ref)) {
			return;
		}

		references.add(node.$ref);
		node = expandReference(slot, schema) as Schema;
	}

	delete node.required;

	for (const keyword of ["allOf", "anyOf", "oneOf"] as const) {
		node[keyword]?.forEach((_, index) => {
			removeRootRequired(
				createSlot(
					() => node[keyword]?.[index] ?? false,
					(updatedSchema) => {
						if (node[keyword]) {
							node[keyword]![index] = updatedSchema;
						}
					},
				),
				schema,
				new Set(references),
			);
		});
	}
}

function createValidator(
	ajv: Ajv,
	rootSchema: Schema,
	node: SchemaNode,
	cache: WeakMap<object, ValidateFunction>,
): ValidateFunction | boolean {
	if (typeof node === "boolean") {
		return node;
	}

	let validator = cache.get(node);
	if (!validator) {
		const validationSchema: Schema = {
			$schema: rootSchema.$schema ?? "http://json-schema.org/draft-07/schema#",
			...(rootSchema.definitions ? { definitions: rootSchema.definitions } : {}),
			...(rootSchema.$defs ? { $defs: rootSchema.$defs } : {}),
			allOf: [node],
		};
		validator = ajv.compile(validationSchema as AnySchema);
		cache.set(node, validator);
	}

	return validator;
}

function matchesValue(
	ajv: Ajv,
	rootSchema: Schema,
	node: SchemaNode,
	value: unknown,
	cache: WeakMap<object, ValidateFunction>,
): boolean {
	const validator = createValidator(ajv, rootSchema, node, cache);
	return typeof validator === "boolean" ? validator : validator(value);
}

function getPropertySlots(
	slot: SchemaSlot,
	propertyName: string,
	rootSchema: Schema,
	ajv: Ajv,
	validatorCache: WeakMap<object, ValidateFunction>,
	references: Set<string> = new Set(),
	followCompositions = true,
	rootDefaults?: Record<string, unknown>,
): SchemaSlot[] {
	let node = slot.get();

	if (typeof node === "boolean") {
		if (!node) {
			return [];
		}

		node = {};
		slot.set(node);
	}

	if (node.$ref) {
		if (references.has(node.$ref)) {
			return [];
		}

		const reference = node.$ref;
		references.add(reference);
		expandReference(slot, rootSchema);
		const slots = getPropertySlots(
			slot,
			propertyName,
			rootSchema,
			ajv,
			validatorCache,
			references,
			followCompositions,
			rootDefaults,
		);
		references.delete(reference);
		return slots;
	}

	const propertySchemas: SchemaNode[] = [];
	if (node.properties?.[propertyName] !== undefined) {
		propertySchemas.push(node.properties[propertyName]);
	}

	for (const [pattern, patternSchema] of Object.entries(node.patternProperties ?? {})) {
		if (new RegExp(pattern).test(propertyName)) {
			propertySchemas.push(patternSchema);
		}
	}

	if (propertySchemas.length === 0 && node.additionalProperties !== undefined) {
		if (node.additionalProperties === false) {
			return [];
		}

		propertySchemas.push(node.additionalProperties);
	}

	const hasComposition = Boolean(node.allOf?.length || node.anyOf?.length || node.oneOf?.length);
	const types = node.type === undefined ? undefined : Array.isArray(node.type) ? node.type : [node.type];
	const allowsObject = types === undefined || types.includes("object");

	if (propertySchemas.length === 0 && !hasComposition && allowsObject && node.additionalProperties === undefined) {
		propertySchemas.push(true);
	}

	const slots: SchemaSlot[] = [];

	if (propertySchemas.length > 0) {
		const properties = node.properties ?? {};
		node.properties = properties;

		const propertySchema =
			propertySchemas.length === 1
				? structuredClone(propertySchemas[0]!)
				: { allOf: propertySchemas.map((property) => structuredClone(property)) };
		properties[propertyName] = propertySchema;
		slots.push(
			createSlot(
				() => properties[propertyName] ?? true,
				(updatedSchema) => {
					properties[propertyName] = updatedSchema;
				},
			),
		);
	}

	if (followCompositions) {
		for (const keyword of ["allOf", "anyOf", "oneOf"] as const) {
			const branches = node[keyword] ?? [];
			const compatibleBranches = branches.map((branch, index) => {
				if ((keyword !== "anyOf" && keyword !== "oneOf") || rootDefaults === undefined) {
					return { index, compatible: true };
				}

				let branchSchema: SchemaNode = structuredClone(branch);
				const branchSlot = createSlot(
					() => branchSchema,
					(updatedSchema) => {
						branchSchema = updatedSchema;
					},
				);
				removeRootRequired(branchSlot, rootSchema);

				return {
					index,
					compatible: matchesValue(ajv, rootSchema, branchSlot.get(), rootDefaults, validatorCache),
				};
			});
			const matchingBranches = compatibleBranches.filter(({ compatible }) => compatible);

			if (keyword === "oneOf" && matchingBranches.length > 1) {
				throw new Error("The root defaults match multiple branches of a oneOf schema.");
			}

			for (const { index, compatible } of compatibleBranches) {
				if (!compatible) {
					continue;
				}

				slots.push(
					...getPropertySlots(
						createSlot(
							() => node[keyword]?.[index] ?? false,
							(updatedSchema) => {
								if (node[keyword]) {
									node[keyword]![index] = updatedSchema;
								}
							},
						),
						propertyName,
						rootSchema,
						ajv,
						validatorCache,
						references,
						followCompositions,
						rootDefaults,
					),
				);
			}
		}
	}

	return slots;
}

function getCommonObjectValues(values: unknown[]): Record<string, unknown> | undefined {
	const objects = values.filter(isPlainObject);
	if (objects.length === 0 || objects.length !== values.length) {
		return undefined;
	}

	const common: Record<string, unknown> = {};

	for (const propertyName of Object.keys(objects[0]!)) {
		if (!objects.every((object) => Object.hasOwn(object, propertyName))) {
			continue;
		}

		const propertyValues = objects.map((object) => object[propertyName]);
		if (propertyValues.every((value) => isDeepStrictEqual(value, propertyValues[0]))) {
			common[propertyName] = propertyValues[0];
			continue;
		}

		const nestedValues = getCommonObjectValues(propertyValues);
		if (nestedValues && Object.keys(nestedValues).length > 0) {
			common[propertyName] = nestedValues;
		}
	}

	return common;
}

function applyObjectPropertyDefaults(
	slot: SchemaSlot,
	value: Record<string, unknown>,
	path: string,
	ajv: Ajv,
	rootSchema: Schema,
	cache: WeakMap<object, ValidateFunction>,
	allowMissing = false,
): void {
	for (const [propertyName, propertyValue] of Object.entries(value)) {
		const propertyPath = path ? `${path}.${propertyName}` : propertyName;
		const candidates = getPropertySlots(slot, propertyName, rootSchema, ajv, cache, new Set(), false);
		const validCandidates = candidates.filter((candidate) =>
			matchesValue(ajv, rootSchema, candidate.get(), propertyValue, cache),
		);

		if (validCandidates.length === 0) {
			if (allowMissing) {
				continue;
			}

			throw new Error(`The default at "${propertyPath}" is not represented by a compatible property schema.`);
		}

		const seen = new Set<SchemaNode>();
		for (const candidate of validCandidates) {
			const candidateSchema = candidate.get();
			if (seen.has(candidateSchema)) {
				continue;
			}
			seen.add(candidateSchema);

			applyValue(candidate, propertyValue, propertyPath, ajv, rootSchema, cache);
		}
	}
}

function applyValue(
	slot: SchemaSlot,
	value: unknown,
	path: string,
	ajv: Ajv,
	rootSchema: Schema,
	cache: WeakMap<object, ValidateFunction>,
	activeReferences: Set<string> = new Set(),
): void {
	let node = slot.get();

	if (typeof node === "boolean") {
		if (!node) {
			throw new Error(`Cannot apply a default at "${path}" because its schema rejects all values.`);
		}

		node = {};
		slot.set(node);
	}

	if (node.$ref) {
		if (activeReferences.has(node.$ref)) {
			return;
		}

		activeReferences.add(node.$ref);
		node = expandReference(slot, rootSchema) as Schema;
	}

	if (!isJsonValue(value)) {
		throw new Error(`The default at "${path}" is not a JSON-compatible value.`);
	}

	if (!matchesValue(ajv, rootSchema, node, value, cache)) {
		const validator = createValidator(ajv, rootSchema, node, cache);
		const detail = typeof validator === "boolean" ? "schema rejects all values" : ajv.errorsText(validator.errors);
		throw new Error(`The default at "${path}" does not match its schema: ${detail}.`);
	}

	node.default = value;

	const hasObjectConstraints = Boolean(
		node.properties || node.patternProperties || node.additionalProperties !== undefined,
	);
	const hasComposition = Boolean(node.allOf?.length || node.anyOf?.length || node.oneOf?.length);

	if (isPlainObject(value) && (hasObjectConstraints || !hasComposition)) {
		applyObjectPropertyDefaults(slot, value, path, ajv, rootSchema, cache, hasComposition);
	}

	if (Array.isArray(value)) {
		const tupleItems = node.items;
		if (Array.isArray(tupleItems)) {
			value.forEach((item, index) => {
				const itemSchema = tupleItems[index] ?? node.additionalItems;
				if (itemSchema === undefined) {
					return;
				}

				applyValue(
					createSlot(
						() => tupleItems[index] ?? node.additionalItems ?? false,
						(updatedSchema) => {
							if (index < tupleItems.length) {
								tupleItems[index] = updatedSchema;
							} else {
								node.additionalItems = updatedSchema;
							}
						},
					),
					item,
					`${path}[${index}]`,
					ajv,
					rootSchema,
					cache,
				);
			});
		} else if (node.items && value.length > 0) {
			const itemSlot = createSlot(
				() => (Array.isArray(node.items) ? node.items[0] : node.items) ?? false,
				(updatedSchema) => {
					if (!Array.isArray(node.items)) {
						node.items = updatedSchema;
					}
				},
			);

			if (value.every((item) => isDeepStrictEqual(item, value[0]))) {
				applyValue(itemSlot, value[0], `${path}[*]`, ajv, rootSchema, cache);
			} else {
				const commonValues = getCommonObjectValues(value);
				if (commonValues && Object.keys(commonValues).length > 0) {
					applyObjectPropertyDefaults(itemSlot, commonValues, `${path}[*]`, ajv, rootSchema, cache);
				}
			}
		}
	}

	for (const keyword of ["allOf", "anyOf", "oneOf"] as const) {
		node[keyword]?.forEach((branch, index) => {
			if (!matchesValue(ajv, rootSchema, branch, value, cache)) {
				return;
			}

			applyValue(
				createSlot(
					() => node[keyword]?.[index] ?? false,
					(updatedSchema) => {
						if (node[keyword]) {
							node[keyword]![index] = updatedSchema;
						}
					},
				),
				value,
				path,
				ajv,
				rootSchema,
				cache,
				new Set(activeReferences),
			);
		});
	}
}

function supportsObjectDefaults(node: SchemaNode, rootSchema: Schema, references: Set<string> = new Set()): boolean {
	if (typeof node === "boolean") {
		return false;
	}

	if (node.$ref) {
		if (references.has(node.$ref)) {
			return false;
		}

		const referenced = getReferencedSchema(rootSchema, node.$ref);
		if (referenced === undefined) {
			return false;
		}

		references.add(node.$ref);
		const result = supportsObjectDefaults(referenced, rootSchema, references);
		references.delete(node.$ref);
		return result;
	}

	const types = node.type === undefined ? undefined : Array.isArray(node.type) ? node.type : [node.type];
	if (types) {
		return types.includes("object");
	}

	if (node.properties || node.patternProperties || node.additionalProperties !== undefined) {
		return true;
	}

	return [node.allOf, node.anyOf, node.oneOf].some((branches) =>
		branches?.some((branch) => supportsObjectDefaults(branch, rootSchema, references)),
	);
}

/**
 * Adds and validates defaults in a generated JSON schema.
 * Object roots treat defaults as a partial map of property values; non-object roots treat them as the root value.
 * Nested objects, references, unions, and tuple items are followed. For homogeneous arrays, item defaults are applied
 * when all values agree; common object properties are applied when the array values differ.
 * @param schema Generated JSON schema to update.
 * @param type Name of the root schema type.
 * @param defaults Default values for the root type.
 * @throws If a default is not JSON-compatible, does not match its schema, or has no matching property schema.
 */
export function addDefaults(schema: Schema, type: string, defaults: unknown): void {
	clearDefaults(schema);
	if (defaults === undefined) {
		return;
	}

	const ajv = new Ajv({ allErrors: true, strict: false });
	const validatorCache = new WeakMap<object, ValidateFunction>();
	const root = rootSlot(schema, type);
	const rootSchema = root.get();

	if (isPlainObject(defaults) && supportsObjectDefaults(rootSchema, schema)) {
		for (const [propertyName, defaultValue] of Object.entries(defaults)) {
			const candidates = getPropertySlots(
				root,
				propertyName,
				schema,
				ajv,
				validatorCache,
				new Set(),
				true,
				defaults,
			);
			const validCandidates = candidates.filter((candidate) =>
				matchesValue(ajv, schema, candidate.get(), defaultValue, validatorCache),
			);

			if (validCandidates.length === 0) {
				throw new Error(
					`Default value "${propertyName}" is not represented by a compatible property schema in "${type}".`,
				);
			}

			const seen = new Set<SchemaNode>();
			for (const candidate of validCandidates) {
				const candidateSchema = candidate.get();
				if (seen.has(candidateSchema)) {
					continue;
				}
				seen.add(candidateSchema);

				applyValue(candidate, defaultValue, propertyName, ajv, schema, validatorCache);
			}
		}
		return;
	}

	applyValue(root, defaults, "<root>", ajv, schema, validatorCache);
}

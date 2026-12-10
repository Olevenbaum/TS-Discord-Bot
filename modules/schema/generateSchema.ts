// Development environment imports
import { writeFile } from "fs/promises";
import { resolve } from "path";
import { fileURLToPath } from "url";
import { format, resolveConfig } from "prettier";

// External library imports
import {
	createFormatter,
	createParser,
	createProgram,
	type CompletedConfig,
	DEFAULT_CONFIG,
	type NodeParser,
	SchemaGenerator,
	ts,
} from "ts-json-schema-generator";

// Module imports
import { addDefaults } from "./addDefaults";
import { addPatterns } from "./addPatterns";
import { createDatabaseType } from "./createDatabaseType";

// Data imports
import { mapping } from "./data";

/** Path of this script file */
const scriptDirectory = fileURLToPath(new URL(".", import.meta.url));
const projectDirectory = resolve(scriptDirectory, "../.."); // TODO remove

const requestedType = process.argv[2];
const selectedDefinitions = requestedType ? mapping.filter(({ type }) => type === requestedType) : mapping;

if (requestedType && selectedDefinitions.length === 0) {
	throw new Error(
		`Unknown schema type "${requestedType}". Expected one of: ${mapping.map(({ type }) => type).join(", ")}.`,
	);
}

function isSequelizeOptionsReference(node: ts.Node, typeChecker: ts.TypeChecker): boolean {
	if (!ts.isTypeReferenceNode(node) || !ts.isIdentifier(node.typeName) || node.typeName.text !== "Options") {
		return false;
	}

	const symbol = typeChecker.getSymbolAtLocation(node.typeName);
	return (
		symbol?.declarations?.some((declaration) => {
			if (!ts.isImportSpecifier(declaration)) {
				return false;
			}

			const importDeclaration = declaration.parent.parent.parent;
			return (
				ts.isImportDeclaration(importDeclaration) &&
				ts.isStringLiteral(importDeclaration.moduleSpecifier) &&
				importDeclaration.moduleSpecifier.text === "@sequelize/core"
			);
		}) ?? false
	);
}

for (const { type, sourcePath, fileName, defaults, patterns } of selectedDefinitions) {
	const generatorConfig: CompletedConfig = {
		...DEFAULT_CONFIG,
		path: resolve(projectDirectory, sourcePath),
		tsconfig: resolve(projectDirectory, "tsconfig.json"),
		type,
		jsDoc: "extended",
		skipTypeCheck: true,
	};
	const program = createProgram(generatorConfig);
	const typeChecker = program.getTypeChecker();
	const parser: NodeParser = createParser(program, generatorConfig, (parserChain) => {
		// Intercept Sequelize Options before the built-in parser expands its internal types.
		parserChain.addNodeParser({
			supportsNode: (node) => isSequelizeOptionsReference(node, typeChecker),
			createType: () => createDatabaseType(),
		});
	});
	const schema = new SchemaGenerator(program, parser, createFormatter(generatorConfig), generatorConfig).createSchema(
		type,
	);
	addDefaults(schema, type, defaults);
	if (patterns) {
		addPatterns(schema, patterns);
	}
	const outputPath = resolve(projectDirectory, "configuration", fileName);
	const formattingOptions = (await resolveConfig(outputPath)) ?? {};
	const formattedSchema = await format(JSON.stringify(schema), { ...formattingOptions, filepath: outputPath });

	await writeFile(outputPath, formattedSchema, "utf8");
	console.info(`Generated ${outputPath}`);
}

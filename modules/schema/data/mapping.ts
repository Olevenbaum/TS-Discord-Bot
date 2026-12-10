// Development environment imports
import type { Path } from "typescript/unstable/ast";

// Class & type imports
import { type UnresolvedConfiguration, type UnresolvedPaths } from "#modules/configuration/types";
import type { SchemaDefinition } from "../types";

// Data imports
import { TOKEN_VALIDATOR } from "#constants";
import { defaultConfiguration, defaultPaths } from "#modules/configuration/data";

/**
 * @see {@linkcode SchemaDefinition}
 */
export const mapping = [
	{
		defaults: defaultConfiguration,
		fileName: "configuration.schema.json",
		patterns: { botData: { token: TOKEN_VALIDATOR } },
		sourcePath: "modules/configuration/types/UnresolvedConfiguration.d.ts" as Path,
		type: "UnresolvedConfiguration",
	} satisfies SchemaDefinition<UnresolvedConfiguration, "UnresolvedConfiguration">,
	{
		defaults: defaultPaths,
		fileName: "paths.schema.json",
		sourcePath: "modules/configuration/types/UnresolvedPaths.d.ts" as Path,
		type: "UnresolvedPaths",
	} satisfies SchemaDefinition<UnresolvedPaths, "UnresolvedPaths">,
];

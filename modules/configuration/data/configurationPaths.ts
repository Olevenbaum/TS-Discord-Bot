// Development environment imports
import type { Path } from "typescript/unstable/ast";

/** Paths of the configuration files, since these paths cannot be in the configuration files itself. */
export namespace configurationPaths {
	/** Path of the configuration file */
	export const configuration = "./configuration/configuration.json" as Path;

	/** Path of the paths mapping file */
	export const paths = "./configuration/paths.json" as Path;
}

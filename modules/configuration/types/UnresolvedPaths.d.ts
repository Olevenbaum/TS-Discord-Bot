// Development environment imports
import type { Path } from "typescript/unstable/ast";

/**
 * Represents the file and directory paths used throughout the project for loading various bot components and
 * resources. These paths define the project structure and where different types of files are located.
 */
interface UnresolvedPaths {
	/** Path(s) of the directory/directories containing application command type definitions. */
	readonly applicationCommandTypes?: Path | Path[];

	/** Path(s) of the directory/directories containing chat input (slash) command definitions. */
	readonly chatInputCommands?: Path | Path[];

	/** Path(s) of the directory/directories containing message component definitions. */
	readonly components?: Path | Path[];

	/** Path(s) of the directory/directories containing console command definitions. */
	readonly consoleCommands?: Path | Path[];

	/** Path(s) of the directory/directories containing database model definitions. */
	readonly databaseModels?: Path | Path[];

	/** Path(s) of the directory/directories containing event type definitions. */
	readonly eventTypes?: Path | Path[];

	/** Path(s) of the directory/directories containing interaction type definitions. */
	readonly interactionTypes?: Path | Path[];

	/** Path of the directory log files are stored in. */
	readonly log?: Path;

	/** Path(s) of the directory/directories containing message context menu command definitions. */
	readonly messageCommands?: Path | Path[];

	/** Path(s) of the directory/directories containing message component type definitions. */
	readonly componentTypes?: Path | Path[];

	/** Path(s) of the directory/directories containing modal dialog definitions. */
	readonly modals?: Path | Path[];

	/** Path(s) of the directory/directories containing user context menu command definitions. */
	readonly userCommands?: Path | Path[];

	/** Path(s) of the directory/directories or directories containing CLI windows. */
	readonly windows?: Path | Path[];
}

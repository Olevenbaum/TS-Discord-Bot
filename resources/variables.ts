// External library imports
import { ApplicationCommandType, Collection, ComponentType, InteractionType } from "discord.js";

// Module imports
import { loadConfiguration } from "#modules/configuration";
import { relativePath } from "#modules/fileReader";

// Class & type imports
import type {
	SavedActionRow,
	SavedApplicationCommand,
	SavedApplicationCommandType,
	SavedButtonComponent,
	SavedChannelSelectMenuComponent,
	SavedChatInputCommand,
	SavedComponent,
	SavedComponentType,
	SavedInteractionType,
	SavedMentionableSelectMenuComponent,
	SavedMessageCommand,
	SavedModal,
	SavedRoleSelectMenuComponent,
	SavedSelectMenuComponent,
	SavedStringSelectMenuComponent,
	SavedTextInputComponent,
	SavedUserCommand,
	SavedUserSelectMenuComponent,
} from "#types";

// Data imports
import { configurationPaths } from "#modules/configuration";

/**
 * {@linkcode Collection} of locally saved application commands
 * @see {@linkcode ApplicationCommandType}
 * @see {@linkcode Collection}
 * @see {@linkcode SavedApplicationCommand}
 */
export const applicationCommands: Partial<Record<ApplicationCommandType, Collection<string, SavedApplicationCommand>>> =
	{
		/**
		 * Locally saved chat input application commands
		 * @see {@linkcode Collection}
		 * @see {@linkcode SavedChatInputCommand}
		 */
		1: new Collection<string, SavedChatInputCommand>(),

		/**
		 * Locally message application commands
		 * @see {@linkcode Collection}
		 * @see {@linkcode SavedMessageCommand}
		 */
		2: new Collection<string, SavedMessageCommand>(),

		/**
		 * Locally saved user application commands
		 * @see {@linkcode Collection}
		 * @see {@linkcode SavedUserCommand}
		 */
		3: new Collection<string, SavedUserCommand>(),
	};

/**
 * {@linkcode Collection} of locally saved application command types
 * @see {@linkcode ApplicationCommandType}
 * @see {@linkcode Collection}
 * @see {@linkcode SavedApplicationCommandType}
 */
export const applicationCommandTypes: Collection<ApplicationCommandType, SavedApplicationCommandType> =
	new Collection();

/**
 * {@linkcode Collection} of locally saved (message) components
 * @see {@linkcode Collection}
 * @see {@linkcode ComponentType}
 * @see {@linkcode SavedComponent}
 */
export const components: Partial<Record<ComponentType, Collection<string, SavedComponent>>> = {
	/**
	 * Action rows
	 * @see {@linkcode Collection}
	 * @see {@linkcode SavedActionRow}
	 */
	1: new Collection<string, SavedActionRow>(),

	/**
	 * Button components
	 * @see {@linkcode Collection}
	 * @see {@linkcode SavedButtonComponent}
	 */
	2: new Collection<string, SavedButtonComponent>(),

	/**
	 * Channel select components
	 * @see {@linkcode Collection}
	 * @see {@linkcode SavedChannelSelectComponent}
	 */
	3: new Collection<string, SavedChannelSelectMenuComponent>(),

	/**
	 * Mentionable select components
	 * @see {@linkcode Collection}
	 * @see {@linkcode SavedMentionableSelectComponent}
	 */
	4: new Collection<string, SavedMentionableSelectMenuComponent>(),

	/**
	 * Role select components
	 * @see {@linkcode Collection}
	 * @see {@linkcode SavedRoleSelectMenuComponent}
	 */
	5: new Collection<string, SavedRoleSelectMenuComponent>(),

	/**
	 * Select menu components
	 * @see {@linkcode Collection}
	 * @see {@linkcode SavedSelectMenuComponent}
	 */
	6: new Collection<string, SavedSelectMenuComponent>(),

	/**
	 * String select components
	 * @see {@linkcode Collection}
	 * @see {@linkcode SavedStringSelectComponent}
	 */
	7: new Collection<string, SavedStringSelectMenuComponent>(),

	/**
	 * Text input components
	 * @see {@linkcode Collection}
	 * @see {@linkcode SavedTextInputComponent}
	 */
	8: new Collection<string, SavedTextInputComponent>(),

	/**
	 * User select components
	 * @see {@linkcode Collection}
	 * @see {@linkcode SavedUserSelectComponent}
	 */
	9: new Collection<string, SavedUserSelectMenuComponent>(),
};

/**
 * {@linkcode Collection} of locally saved component types
 * @see {@linkcode Collection}
 * @see {@linkcode ComponentType}
 * @see {@linkcode SavedComponentType}
 */
export const componentTypes: Collection<ComponentType, SavedComponentType> = new Collection();

/**
 * Configuration of the bot, constants and restrictions provided by discord and paths to various files
 * @see {@linkcode Configuration}
 */
export const configuration = await loadConfiguration(
	relativePath(configurationPaths.configuration),
	relativePath(configurationPaths.paths),
);

/**
 * {@linkcode Collection} of locally saved interaction types
 * @see {@linkcode Collection}
 * @see {@linkcode InteractionType}
 * @see {@linkcode SavedInteractionType}
 */
export const interactionTypes: Collection<InteractionType, SavedInteractionType> = new Collection();

/**
 * {@linkcode Collection} of locally saved modals
 * @see {@linkcode Collection}
 * @see {@linkcode SavedModal}
 */
export const modals: Collection<string, SavedModal> = new Collection();

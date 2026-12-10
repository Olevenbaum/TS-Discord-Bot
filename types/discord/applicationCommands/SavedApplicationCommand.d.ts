// External library imports
import {
	ApplicationCommandType,
	CommandInteraction,
	ContextMenuCommandBuilder,
	SlashCommandBuilder,
	type SlashCommandOptionsOnlyBuilder,
	SlashCommandSubcommandGroupBuilder,
	type SlashCommandSubcommandsOnlyBuilder,
} from "discord.js";

// Module imports
import type { CooldownConfiguration } from "#modules/interactionValidator";

/**
 * Represents a Discord application command loaded from a local file. Application commands are slash commands or context
 * menu commands that users can invoke in Discord. This interface defines the structure for command definitions that
 * include metadata, cooldowns, and execution logic.
 */
interface SavedApplicationCommand {
	/**
	 * Whether this command is restricted to bot owners or team members only. If `true`, the command will check user
	 * permissions before execution.
	 */
	readonly owner?: boolean;

	/**
	 * Cooldown configuration for the command to prevent spam or abuse. Can specify different cooldowns with custom
	 * durations regarding servers and DMs.
	 * @see {@linkcode CooldownObject}
	 */
	readonly cooldown?: CooldownConfiguration;

	/**
	 * The command definition data used to register the command with Discord. Contains the command name, description,
	 * options, and other metadata. The specific builder type depends on the command structure.
	 * @see {@linkcode ContextMenuCommandBuilder}
	 * @see {@linkcode SlashCommandBuilder}
	 * @see {@linkcode SlashCommandOptionsOnlyBuilder}
	 * @see {@linkcode SlashCommandSubcommandGroupBuilder}
	 * @see {@linkcode SlashCommandSubcommandsOnlyBuilder}
	 */
	readonly data:
		| ContextMenuCommandBuilder
		| SlashCommandBuilder
		| SlashCommandOptionsOnlyBuilder
		| SlashCommandSubcommandGroupBuilder
		| SlashCommandSubcommandsOnlyBuilder;

	/**
	 * The type of application command. Determines how the command appears and behaves in Discord.
	 * @see {@linkcode ApplicationCommandType}
	 */
	readonly type: ApplicationCommandType;

	/**
	 * Executes the command logic when a user invokes the application command. Receives the interaction object and
	 * handles the response, which may include replying, editing, or performing other Discord API actions.
	 * @param interaction The Discord interaction object containing command details and context.
	 * @see {@linkcode CommandInteraction}
	 */
	execute(interaction: CommandInteraction): Promise<void>;
}

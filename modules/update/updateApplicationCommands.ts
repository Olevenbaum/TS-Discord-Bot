// External library imports
import {
	type ApplicationCommandData,
	ApplicationCommandType,
	bold,
	chatInputApplicationCommandMention,
	codeBlock,
} from "discord.js";

// Module imports
import { readFiles } from "#modules/fileReader";
import { notify, LogType } from "#modules/notification";

// Class & type imports
import type { SavedChatInputCommand, SavedMessageCommand, SavedUserCommand, Task } from "#types";

// Data imports
import { client } from "#application";
import { applicationCommands as savedApplicationCommands, configuration } from "#variables";

/**
 * Iterates all files in the application command directoryies. If files were deleted, the matching application commands
 * are removed from the collection. If files were added the matching application commands are added to the collection.
 * On force reload remaining application commands are reloaded from the matching files.
 * @param forceReload - Whether to reload all existing application commands. Defaults to `false`.
 */
export async function updateApplicationCommands(forceReload?: boolean): Promise<void>;

/**
 * Iterates all files in the application command directories. If files were deleted, the matching application commands
 * are removed from the collection. If files were added the matching application commands are added to the collection.
 * Any specified application commands either reloaded or are excluded from reloading.
 * @param applicationCommands - Application commands to reload or exclude from reloading
 * @param exclude - Whether to include (`false`) or exclude (`true`) the specified application commands. Defaults to
 * `false`.
 * @see {@link ApplicationCommandType}
 */
export async function updateApplicationCommands(
	applicationCommands:
		| Partial<Record<ApplicationCommandType, string[]>>
		| Partial<Record<keyof typeof ApplicationCommandType, string[]>>,
	exclude?: boolean,
): Promise<void>;

export async function updateApplicationCommands(
	x:
		| boolean
		| Partial<Record<ApplicationCommandType, string[]>>
		| Partial<Record<keyof typeof ApplicationCommandType, string[]>> = false,
	exclude: boolean = false,
) {
	/** Application commands overload parameter */
	const commands: Partial<Record<ApplicationCommandType, string[]>> | undefined =
		typeof x === "boolean"
			? undefined
			: Object.keys(x).every((applicationCommandType) => typeof applicationCommandType === "string")
				? Object.fromEntries(
						Object.entries(x as Partial<Record<keyof typeof ApplicationCommandType, string[]>>).map(
							([applicationCommandType, applicationCommandColletion]) => [
								ApplicationCommandType[applicationCommandType as keyof typeof ApplicationCommandType],
								applicationCommandColletion,
							],
						),
					)
				: (x as Partial<Record<ApplicationCommandType, string[]>>);

	/** Force reload overload parameter */
	const forceReload = typeof x === "boolean" ? x : false;

	notify(
		`Updating application command${Object.values(commands ?? {}).flat().length === 1 ? "" : "s"}${
			Object.values(commands ?? {}).flat().length === 1
				? ` ${Object.values(commands ?? {})
						.flat()
						.map((applicationCommand) => `'${applicationCommand}'`)
						.join(", ")}`
				: ""
		}... `,
		LogType.INFORMATION,
	);

	/** List of chat input command files */
	const chatInputCommandFiles = await readFiles<SavedChatInputCommand>(configuration.paths.chatInputCommands);

	/** List of message command files */
	const messageCommandFiles = await readFiles<SavedMessageCommand>(configuration.paths.messageCommands);

	/** List of user command files */
	const userCommandFiles = await readFiles<SavedUserCommand>(configuration.paths.userCommands);

	if (commands) {
		Object.entries(commands).forEach(([applicationCommandTypeKey, applicationCommands]) => {
			/**
			 * Application command type of the application command.
			 * @see {@linkcode ApplicationCommandType}
			 */
			const applicationCommandType = Number(applicationCommandTypeKey) as ApplicationCommandType;

			commands[applicationCommandType] = applicationCommands.filter((applicationCommand) => {
				if (
					!savedApplicationCommands[applicationCommandType]?.some(
						(savedApplicationCommand) => savedApplicationCommand.data.name === applicationCommand,
					)
				) {
					notify(
						`No application commands of type '${ApplicationCommandType[applicationCommandType]}' exist`,
						LogType.WARNING,
					);

					return false;
				}

				switch (applicationCommandType) {
					case ApplicationCommandType.ChatInput:
						return chatInputCommandFiles.some(
							(chatInputCommandFile) => chatInputCommandFile.data.name === applicationCommand,
						);

					case ApplicationCommandType.Message:
						return messageCommandFiles.some(
							(messageCommandFile) => messageCommandFile.data.name === applicationCommand,
						);

					case ApplicationCommandType.User:
						return userCommandFiles.some(
							(userCommandFile) => userCommandFile.data.name === applicationCommand,
						);

					default:
						return false;
				}
			});
		});
	}

	Object.keys(savedApplicationCommands).forEach((applicationCommmandTypeKey) => {
		/**
		 * Application command type of the application command.
		 * @see {@linkcode ApplicationCommandType}
		 */
		const applicationCommmandType = Number(applicationCommmandTypeKey) as ApplicationCommandType;

		savedApplicationCommands[applicationCommmandType]!.sweep((_, applicationCommandName) => {
			switch (applicationCommmandType) {
				case ApplicationCommandType.ChatInput:
					return !chatInputCommandFiles.some(
						(chatInputCommandFile) => chatInputCommandFile.data.name === applicationCommandName,
					);
				case ApplicationCommandType.Message:
					return !messageCommandFiles.some(
						(messageCommandFile) => messageCommandFile.data.name === applicationCommandName,
					);
				case ApplicationCommandType.User:
					return !userCommandFiles.some(
						(userCommandFile) => userCommandFile.data.name === applicationCommandName,
					);
				default:
					return false;
			}
		});
	});

	for (const applicationCommandFiles of [chatInputCommandFiles, messageCommandFiles, userCommandFiles]) {
		applicationCommandFiles.forEach((applicationCommandFile) => {
			if (
				forceReload ||
				(commands &&
					(commands[applicationCommandFile.type]!.includes(`${applicationCommandFile.data.name}`) ??
						false)) !== exclude ||
				!savedApplicationCommands[applicationCommandFile.type]!.has(applicationCommandFile.data.name)
			) {
				savedApplicationCommands[applicationCommandFile.type]!.set(
					applicationCommandFile.data.name,
					applicationCommandFile,
				);
			}
		});
	}

	if (client.isReady()) {
		/** Registered application commands */
		const registeredApplicationCommands = await client.application.commands.fetch();

		/** Default values of a saved application command */
		const defaultValues = {
			contexts: null,
			default_member_permissions: null,
			integration_types: client.application.integrationTypesConfig
				? Object.keys(client.application.integrationTypesConfig).map((key) => parseInt(key))
				: [],
			nsfw: false,
		};

		/** Promises to send to Discord API */
		const tasks: { add: Task<void>[]; remove: Task<void>[]; update: Task<void>[] } = {
			add: [],
			remove: [],
			update: [],
		};

		Object.values(savedApplicationCommands).forEach((applicationCommandCollection) => {
			applicationCommandCollection
				.filter(
					(applicationCommand) =>
						commands &&
						(commands[applicationCommand.type]!.includes(`${applicationCommand.data.name}`) ?? false) !==
							exclude,
				)
				.forEach((savedApplicationCommand, savedApplicationCommandName) => {
					/** Registered application command matching the saved application command */
					const registeredApplicationCommand = registeredApplicationCommands.find(
						(registeredApplicationCommand) =>
							registeredApplicationCommand.name === savedApplicationCommandName,
					);

					/** Data of the saved application command with added default values */
					const savedApplicationCommandData = Object.fromEntries([
						...Object.entries(savedApplicationCommand.data).map(([key, value]) => {
							if (
								(typeof value === "undefined" || (Array.isArray(value) && value.length === 0)) &&
								key in defaultValues
							) {
								return [key, defaultValues[key as keyof typeof defaultValues]];
							}

							return [key, value];
						}),
						["type", savedApplicationCommand.type],
					]) as ApplicationCommandData;

					if (!registeredApplicationCommand) {
						tasks.add.push(async () =>
							client.application?.commands
								.create(savedApplicationCommand.data as ApplicationCommandData)
								.then((createdApplicationCommand) => {
									notify(`Added new application command '${savedApplicationCommandName}'`, {
										discordMessage: `I learned a new trick! You can now use the application command ${
											savedApplicationCommand.type === ApplicationCommandType.ChatInput
												? chatInputApplicationCommandMention(
														createdApplicationCommand.name,
														createdApplicationCommand.id,
													)
												: `'${bold(savedApplicationCommandName)}'`
										}!`,
										type: LogType.SUCCESS,
									});
								})
								.catch((error: Error) => {
									notify(`Failed to reload application command '${savedApplicationCommandName}':`, {
										discordMessage: `I tried to learn a new trick, but failed! The application command ${bold(
											savedApplicationCommandName,
										)} could not be added:\n${codeBlock(error.message)}!`,
										error,
									});
								}),
						);
					} else if (forceReload || !registeredApplicationCommand.equals(savedApplicationCommandData)) {
						tasks.update.push(async () =>
							registeredApplicationCommand
								.edit(savedApplicationCommand.data as ApplicationCommandData)
								.then((updatedApplicationCommand) => {
									notify(`Updated application command '${savedApplicationCommandName}'`, {
										discordMessage: `I've spent some time training my tricks! The application command ${
											savedApplicationCommand.type === ApplicationCommandType.ChatInput
												? chatInputApplicationCommandMention(
														updatedApplicationCommand.name,
														updatedApplicationCommand.id,
													)
												: `'${bold(savedApplicationCommandName)}'`
										} just got an update!`,
										type: LogType.SUCCESS,
									});
								})
								.catch((error: Error) => {
									notify(`Failed to update application command '${savedApplicationCommandName}':`, {
										discordMessage: `I tried to update a trick, but failed! The application command '${bold(
											savedApplicationCommandName,
										)}' could not be reloaded:\n${codeBlock(error.message)}!`,
										error,
									});
								}),
						);
					}
				});
		});

		registeredApplicationCommands.forEach((registeredApplicationCommand) => {
			if (!savedApplicationCommands[registeredApplicationCommand.type]?.has(registeredApplicationCommand.name)) {
				tasks.remove.push(async () =>
					registeredApplicationCommand
						.delete()
						.then(() => {
							notify(`Removed deprecated application command '${registeredApplicationCommand.name}'`, {
								discordMessage: `I forgot a trick! The application command ${bold(
									registeredApplicationCommand.name,
								)} is no longer available.`,
								type: LogType.SUCCESS,
							});
						})
						.catch((error: Error) => {
							notify(
								`Failed to remove deprecated application command '${registeredApplicationCommand.name}':`,
								{
									discordMessage: `I tried to forget a trick, but failed! The application command ${bold(
										registeredApplicationCommand.name,
									)} could not be removed:\n${codeBlock(error.message)}!`,
									error,
								},
							);
						}),
				);
			}
		});

		await Promise.all(
			Object.values(tasks)
				.flat()
				.map((task) => task()),
		)
			.then(() =>
				notify(
					`Added ${tasks.add.length}, deleted ${tasks.remove.length} and updated ${tasks.update.length} application commands`,
					{
						discordMessage: `My update was completed! I've added ${bold(tasks.add.length.toString())}, deleted ${bold(
							tasks.remove.length.toString(),
						)} and updated ${bold(tasks.update.length.toString())} application commands!`,
						type: LogType.SUCCESS,
					},
				),
			)
			.catch((error: Error) => {
				notify(`Failed to update application commands:`, {
					discordMessage: `I tried to update my tricks, but failed! None of the application commands could be reloaded:\n${codeBlock(
						error.message,
					)}!`,
					error,
				});
			});
	}
}

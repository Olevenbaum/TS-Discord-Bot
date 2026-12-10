// External library imports
import { bold, PermissionFlagsBits, Team, User, userMention } from "discord.js";

// Module imports
import { checkRecipient } from "./checkRecipient";

// Class & type imports
import { LogType } from "./classes";
import type { NotificationOption } from "./types";

// Data imports
import { cli, client } from "#application";
import { configuration } from "#variables";

/**
 * Sends a log message to the console.
 * @param message Message to print
 * @param options Options to modify the message or add details.
 * @see {@linkcode NotificationOption}
 */
export async function notify(message: string, options: NotificationOption): Promise<void>;

/**
 * Sends a log message to the console.
 * @param message Message to print
 * @param type The type of notification. Defaults to `false`.
 * @see {@linkcode NotificationOption}
 */
export async function notify(message: string, type: LogType): Promise<void>;

export async function notify(message: string, x: LogType | NotificationOption): Promise<void> {
	/**
	 * @see {@linkcode NotificationOption}
	 */
	const options: NotificationOption = typeof x === "number" ? { type: x } : x;

	if (options.error) {
		options.type = LogType.ERROR;
	}

	if (options.discordMessage) {
		options.discord = true;
	}

	/** Shortcut for {@linkcode configuration.notifications} */
	const preference = configuration.notifications;

	switch (options.type) {
		case LogType.DEBUG:
			cli.debug(message);

			break;

		case LogType.ERROR:
			if (options.error) {
				cli.error(message, options.error);

				break;
			}

			cli.error(message);

			break;

		case LogType.WARNING:
			cli.warn(message);

			break;

		case LogType.INFORMATION:
			cli.info(message);

			break;

		case LogType.SUCCESS:
			cli.success(message);

			break;

		default:
			cli.debug(message);

			options.type = LogType.DEBUG;
	}

	if (options.discord && checkRecipient(options.type) && client.isReady()) {
		await client.application.fetch();

		if (client.application.owner) {
			/** Message to send to bot owner or team members */
			const discordMessage = (
				typeof options.discordMessage !== "string"
					? (options.discordMessage?.content ?? message)
					: options.discordMessage
			)
				.replaceAll("@bot", userMention(client.user.id))
				.replaceAll(
					"@owner",
					client.application.owner instanceof User
						? userMention(client.application.owner.id)
						: userMention(client.application.owner.ownerId!),
				)
				.replaceAll(
					"@team",
					client.application.owner instanceof Team
						? bold(client.application.owner.name)
						: userMention(client.application.owner.id),
				);

			/**
			 * Discord users to receive the notification
			 * @see {@linkcode User}
			 */
			const receivers: User[] = [];

			if (client.application.owner instanceof User) {
				receivers.push(client.application.owner);
			} else if (client.application.owner instanceof Team) {
				client.application.owner.members.forEach((teamMember) => {
					if (checkRecipient(options.type!, teamMember)) {
						receivers.push(teamMember.user);
					}
				});
			}

			Promise.all(
				receivers.map((receiver) =>
					receiver.send(discordMessage.replaceAll("@member", userMention(receiver.id))),
				),
			);

			if (typeof preference !== "boolean" && preference.forwardToChannel) {
				client.channels
					.fetch(preference.forwardToChannel)
					.then((channel) => {
						if (
							channel?.isTextBased() &&
							!channel.isDMBased() &&
							channel?.isSendable() &&
							channel.permissionsFor(client.application!.id)?.has([PermissionFlagsBits.SendMessages])
						) {
							channel.send(
								typeof options.discordMessage === "string"
									? discordMessage.replaceAll("@member", "@here")
									: { ...options, content: discordMessage.replaceAll("@member", "@here") },
							);
						}
					})
					.catch((error) => {
						notify("", { error, type: LogType.ERROR });
						delete preference.forwardToChannel;
					});
			}
		}
	}
}

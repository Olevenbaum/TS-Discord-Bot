// External library imports
import { MessageFlags, type Interaction, InteractionType } from "discord.js";

// Module imports
import { checkCooldown } from "./checkCooldown";
import { updateCooldowns } from "./updateCooldowns";

// Class & type imports
import type { SavedMessageComponent } from "#types";

// Database model imports
import { GuildMember, InteractableCooldown, User } from "#databaseModels";

// Data imports
import { applicationCommands, components, configuration, modals } from "#variables";

/**
 * Checks whether the user and, when applicable, the guild member may interact with the bot.
 * @param interaction The interaction to validate
 */
export async function validate(interaction: Interaction): Promise<boolean> {
	if (!configuration.botInteraction && interaction.user.bot) {
		if (interaction.isRepliable()) {
			interaction.reply({ content: "", flags: MessageFlags.Ephemeral });
		}

		return false;
	}

	/**
	 * User that interacted with the bot fetched from database
	 * @see {@linkcode User}
	 */
	const user = await User.findByPk(interaction.user.id);

	if (user?.blocked) {
		if (interaction.isRepliable()) {
			interaction.reply({ content: "", flags: MessageFlags.Ephemeral });
		}

		return false;
	}

	/**
	 * Server member that interacted with the bot, if it is already known in the database
	 * @see {@linkcode GuildMember}
	 */
	let member: GuildMember | null = null;

	if (interaction.inGuild()) {
		member = await GuildMember.findOne({
			where: { userId: interaction.user.id, guildId: interaction.guildId },
		});

		if (member?.blocked) {
			if (interaction.isRepliable()) {
				interaction.reply({ content: "", flags: MessageFlags.Ephemeral });
			}

			return false;
		}
	}

	const { interactable, name: interactableName } = (() => {
		switch (interaction.type) {
			case InteractionType.ApplicationCommand:
				return {
					interactable: applicationCommands[interaction.commandType]?.get(interaction.commandName),
					name: interaction.commandName,
				};

			case InteractionType.MessageComponent:
				return {
					interactable: components[interaction.componentType]?.get(interaction.customId) as
						SavedMessageComponent | undefined,
					name: interaction.customId,
				};

			case InteractionType.ModalSubmit:
				return { interactable: modals.get(interaction.customId), name: interaction.customId };

			default:
				return { interactable: undefined, name: undefined };
		}
	})();

	if (interactable?.cooldown && interactableName) {
		/**
		 * @see {@linkcode InteractableCooldown}
		 */
		const interactableCooldown = await InteractableCooldown.findOne({
			where: { type: interaction.type, name: interactableName },
			include: [
				{
					association: InteractableCooldown.associations.userCooldowns!,
					where: { userId: interaction.user.id },
					required: false,
				},
				...(interaction.inGuild()
					? [
							{
								association: InteractableCooldown.associations.guildCooldowns!,
								where: { guildId: interaction.guildId },
								required: false,
							},
							...(member
								? [
										{
											association: InteractableCooldown.associations.guildMemberCooldowns!,
											where: { guildMemberId: member.id },
											required: false,
										},
									]
								: []),
						]
					: []),
			],
		});

		if (interactableCooldown) {
			/** Remaining time in seconds for each of the four scopes, if available */
			const scopeCooldowns: number[] = [
				checkCooldown(interactable.cooldown.global, interactableCooldown.lastUsedAt, interaction.createdAt),
				checkCooldown(
					interactable.cooldown.user,
					interactableCooldown.userCooldowns?.[0]?.timestamp,
					interaction.createdAt,
				),
				typeof interactable.cooldown.guild === "number"
					? checkCooldown(
							interactable.cooldown.guild,
							interactableCooldown.guildCooldowns?.[0]?.timestamp,
							interaction.createdAt,
						)
					: [
							checkCooldown(
								interactable.cooldown.guild?.global,
								interactableCooldown.guildCooldowns?.[0]?.timestamp,
								interaction.createdAt,
							),
							checkCooldown(
								interactable.cooldown.guild?.perMember,
								interactableCooldown.guildMemberCooldowns?.[0]?.timestamp,
								interaction.createdAt,
							),
						],
			]
				.flat()
				.filter((scopeCooldown) => typeof scopeCooldown !== "undefined");

			if (Math.max(...scopeCooldowns) > 0) {
				if (interaction.isRepliable()) {
					interaction.reply({ content: "", flags: MessageFlags.Ephemeral });
				}

				return false;
			}
		}

		await updateCooldowns(
			interactable.cooldown,
			{
				...(interaction.inGuild() ? { guildId: interaction.guildId } : {}),
				name: interactableName,
				type: interaction.type,
				userId: interaction.user.id,
			},
			interaction.createdAt,
		);
	}

	return true;
}

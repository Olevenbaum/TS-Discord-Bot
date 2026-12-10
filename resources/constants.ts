/**
 * Maximal number of autocomplete options Discord allows to be shown.
 * @see {@link https://docs.discord.com/developers/interactions/application-commands#application-command-object}
 */
export const MAXIMAL_AUTOCOMPLETE_RESULTS = 25;

/**
 * Regex to validate bot tokens against. A token consists of three base64url segments separated by dots: the bot's ID
 * (23 to 27 characters, depending on the number of digits of the ID), a timestamp (6 characters) and a signature (27
 * characters for legacy tokens, 38 for current ones).
 *
 * This pattern is added to the generated JSON schema by the schema generation script.
 */
export const TOKEN_VALIDATOR = /^[\w-]{23,27}\.[\w-]{6}\.[\w-]{27,38}$/;

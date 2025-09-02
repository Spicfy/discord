const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

const { royaleToken } = require('../../config.json');
const axios = require("axios");

const getPlayerData = async (playerTag) => {

    try {
        const response = await axios.get(`https://api.clashroyale.com/v1/players/${encodeURIComponent(playerTag)}`,
            {
                headers: {
                    Authorization: `Bearer ${royaleToken}`,
                }
            });
        console.log(response.data);
        return response.data;

    } catch (error) {
        console.error(error);
    }
}
const getBattleLog = async (playerTag) => {
    try {
        const response = await axios.get(`https://api.clashroyale.com/v1/players/${encodeURIComponent(playerTag)}/battlelog`,
            {
                headers: {
                    Authorization: `Bearer ${royaleToken}`
                }
            }
        )
        return response.data
    } catch (error) {
        console.error(error);
    }
}

module.exports = {
    cooldown: 3,
    category: 'utility',
    data: new SlashCommandBuilder()
        .setName('clashroyale')
        .setDescription('Get Clash Royale player data')
        .addSubcommand(subcommand =>
            subcommand
                .setName('player-stats')
                .setDescription('Get Clash Royale player statistics')
                .addStringOption(option =>
                    option.setName('player_tag')
                        .setDescription('The player tag of the Clash Royale player')
                        .setRequired(true)
                ))
        .addSubcommand(subcommand =>
            subcommand
                .setName('favourite-card')
                .setDescription("Get players favourite card")
                .addStringOption(option =>
                    option.setName('player_tag')
                        .setDescription("The player tag of the Clash Royale player")
                        .setRequired(true)

                ))
        .addSubcommand(subcommand =>
            subcommand
                .setName('current-deck')
                .setDescription("Get player's current deck")
                .addStringOption(option =>
                    option.setName('player_tag')
                        .setDescription("The player tag of the Clash Royale player")
                        .setRequired(true)
                )
        )
    ,
    async execute(interaction) {
        try {
            // Defer the reply immediately to get more time
            await interaction.deferReply();

            if (interaction.options.getSubcommand() === 'player-stats') {
                const playerTag = interaction.options.getString('player_tag', true);
                const playerData = await getPlayerData(playerTag);

                if (!playerData) {
                    await interaction.editReply('Player not found or API error occurred.');
                    return;
                }
                const winRate = ((playerData.wins / playerData.battleCount) * 100).toFixed(2);
                await interaction.editReply(`Player Name: ${playerData.name}\nTrophies: ${playerData.trophies}\nLevel: ${playerData.expLevel}`);
                await interaction.followUp(`The player has played a total of ${playerData.battleCount} battles with ${playerData.wins} wins and ${playerData.losses} losses\n a ${winRate}% winrate`);

            } else if (interaction.options.getSubcommand() === 'favourite-card') {
                const playerTag = interaction.options.getString('player_tag', true);
                const playerData = await getPlayerData(playerTag);

                if (!playerData) {
                    await interaction.editReply('Player not found or API error occurred.');
                    return;
                }
                const fav = playerData.currentFavouriteCard;
                if (!fav) {
                    await interaction.editReply('No favourite card data available for this player.');
                    return;
                }
                await interaction.editReply(`The player's favourite card is ${fav.name} (ID: ${fav.id})`);
            } else if (interaction.options.getSubcommand() === 'current-deck') {
                const playerTag = interaction.options.getString('player_tag', true);
                const battles = await getBattleLog(playerTag);
                if (!battles) {
                    await interaction.editReply('Player not found or API error occurred.');
                    return;
                }
                const currentDeck = battles[0]?.team[0].cards;
                let deckDisplay = `Current deck for this player:\n`;

                currentDeck.forEach((card, index) => {
                    if(index == 4){
                        deckDisplay+='\n'
                    }
                    deckDisplay+=`${card.iconUrls.medium}`
                })
                // Send each card icon as a separate message
                await interaction.editReply(deckDisplay);
            }
        } catch (error) {
            console.error(error);
            if (interaction.deferred) {
                await interaction.editReply('An error occurred while fetching player data.');
            } else {
                await interaction.reply('An error occurred while fetching player data.');
            }
        }
    }

}
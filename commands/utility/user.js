const {SlashCommandBuilder} = require('discord.js')

module.exports = {
    cooldown: 5,
    category: 'utility',
    data: new SlashCommandBuilder()
    .setName('user')
    .setDescription('Provides information about the user.'),

    async execute(interaction){
        // interaction.user is the object representing the User who ran the command 
        //interaction.member is the guildMember object. which represents the specific guild 
        
        await interaction.reply(`This command was run by ${interaction.user} `)
    }


}

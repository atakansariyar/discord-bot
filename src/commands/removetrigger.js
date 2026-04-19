const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, ChannelType } = require('discord.js');
const store = require('../store');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('removetrigger')
        .setDescription('Trigger listesinden bir ses kanalını kaldırır')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addChannelOption(option =>
            option
                .setName('kanal')
                .setDescription('Trigger listesinden çıkarılacak ses kanalı')
                .addChannelTypes(ChannelType.GuildVoice)
                .setRequired(true)
        ),

    async execute(interaction) {
        const channel = interaction.options.getChannel('kanal');
        const triggers = store.getTriggers(interaction.guild.id);

        if (!triggers.includes(channel.id)) {
            return interaction.reply({
                content: `⚠️ **${channel.name}** zaten trigger listesinde değil.`,
                ephemeral: true,
            });
        }

        store.removeTrigger(interaction.guild.id, channel.id);

        const embed = new EmbedBuilder()
            .setColor(0xed4245)
            .setTitle('🗑️ Trigger Kanal Kaldırıldı')
            .setDescription(`**${channel.name}** trigger listesinden çıkarıldı.`)
            .addFields({ name: '📋 Kalan Trigger', value: `${store.getTriggers(interaction.guild.id).length}`, inline: true })
            .setTimestamp();

        await interaction.reply({ embeds: [embed], ephemeral: true });
    },
};

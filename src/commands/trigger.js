const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const store = require('../store');
const config = require('../config');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('trigger')
        .setDescription('Mevcut trigger kanalını gösterir')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
        const triggerId = store.getTrigger(interaction.guild.id) || config.triggerChannelId;

        if (!triggerId) {
            return interaction.reply({
                content: '⚠️ Henüz bir trigger kanal ayarlanmadı.\n`/settrigger` komutunu kullan.',
                ephemeral: true,
            });
        }

        const channel = interaction.guild.channels.cache.get(triggerId);
        const embed = new EmbedBuilder()
            .setColor(0x5865f2)
            .setTitle('📌 Mevcut Trigger Kanal')
            .setDescription(channel ? `${channel} (\`${triggerId}\`)` : `\`${triggerId}\` (kanal bulunamadı)`)
            .setTimestamp();

        await interaction.reply({ embeds: [embed], ephemeral: true });
    },
};

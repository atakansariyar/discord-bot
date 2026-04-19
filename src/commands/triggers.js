const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const store = require('../store');
const config = require('../config');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('triggers')
        .setDescription('Tüm aktif trigger kanallarını listeler')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
        const triggerIds = store.getTriggers(interaction.guild.id);

        // env var fallback'i de listeye ekle (eğer store'da yoksa)
        if (config.triggerChannelId && !triggerIds.includes(config.triggerChannelId)) {
            triggerIds.push(config.triggerChannelId);
        }

        if (triggerIds.length === 0) {
            return interaction.reply({
                content: '⚠️ Henüz hiç trigger kanal ayarlanmadı.\n`/addtrigger` komutunu kullan.',
                ephemeral: true,
            });
        }

        const lines = triggerIds.map((id, i) => {
            const ch = interaction.guild.channels.cache.get(id);
            return ch
                ? `${i + 1}. ${ch} (\`${id}\`)`
                : `${i + 1}. ~~\`${id}\`~~ *(kanal bulunamadı)*`;
        });

        const embed = new EmbedBuilder()
            .setColor(0x5865f2)
            .setTitle(`📋 Trigger Kanallar (${triggerIds.length})`)
            .setDescription(lines.join('\n'))
            .setFooter({ text: 'Ekle: /addtrigger • Kaldır: /removetrigger' })
            .setTimestamp();

        await interaction.reply({ embeds: [embed], ephemeral: true });
    },
};

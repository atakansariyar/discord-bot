const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, ChannelType } = require('discord.js');
const store = require('../store');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('addtrigger')
        .setDescription('Trigger listesine yeni bir ses kanalı ekler')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addChannelOption(option =>
            option
                .setName('kanal')
                .setDescription('Trigger olarak eklenecek ses kanalı')
                .addChannelTypes(ChannelType.GuildVoice)
                .setRequired(true)
        ),

    async execute(interaction) {
        const channel = interaction.options.getChannel('kanal');

        store.addTrigger(interaction.guild.id, channel.id);
        const total = store.getTriggers(interaction.guild.id).length;

        const embed = new EmbedBuilder()
            .setColor(0x57f287)
            .setTitle('✅ Trigger Kanal Eklendi')
            .setDescription(
                `**${channel.name}** trigger listesine eklendi.\n` +
                `Kullanıcılar bu kanala girdiğinde otomatik kişisel ses kanalı oluşturulacak.`
            )
            .addFields(
                { name: '📌 Kanal', value: `${channel} (\`${channel.id}\`)`, inline: true },
                { name: '📋 Toplam Trigger', value: `${total}`, inline: true }
            )
            .setFooter({ text: 'Tüm trigger\'ları görmek için: /triggers' })
            .setTimestamp();

        await interaction.reply({ embeds: [embed], ephemeral: true });
    },
};

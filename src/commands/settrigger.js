const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, ChannelType } = require('discord.js');
const store = require('../store');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('settrigger')
        .setDescription('Otomatik kanal oluşturmak için trigger ses kanalını ayarlar')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addChannelOption(option =>
            option
                .setName('kanal')
                .setDescription('Trigger olarak ayarlanacak ses kanalı')
                .addChannelTypes(ChannelType.GuildVoice)
                .setRequired(true)
        ),

    async execute(interaction) {
        const channel = interaction.options.getChannel('kanal');

        store.setTrigger(interaction.guild.id, channel.id);

        const embed = new EmbedBuilder()
            .setColor(0x57f287)
            .setTitle('✅ Trigger Kanal Ayarlandı')
            .setDescription(
                `**${channel.name}** artık trigger kanal olarak ayarlandı.\n` +
                `Kullanıcılar bu kanala girdiğinde otomatik olarak kişisel ses kanalı oluşturulacak.`
            )
            .addFields({ name: '📌 Kanal', value: `${channel} (\`${channel.id}\`)`, inline: true })
            .setFooter({ text: 'Not: Bot yeniden başlatılırsa bu ayarı tekrar girmen gerekir.' })
            .setTimestamp();

        await interaction.reply({ embeds: [embed], ephemeral: true });
    },
};

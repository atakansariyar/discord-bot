const { Events, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const store = require('../store');

const PREFIX = '!';

module.exports = {
    name: Events.MessageCreate,
    async execute(message) {
        // Bot mesajlarını ve prefix olmayan mesajları yoksay
        if (message.author.bot) return;
        if (!message.content.startsWith(PREFIX)) return;

        const args = message.content.slice(PREFIX.length).trim().split(/\s+/);
        const command = args.shift().toLowerCase();

        // ─── !settrigger ──────────────────────────────────────────────────────
        // Kullanım: !settrigger <kanal_id veya #kanal_mention>
        if (command === 'settrigger') {
            // Sadece yöneticiler kullanabilir
            if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
                return message.reply('❌ Bu komutu sadece yöneticiler kullanabilir.');
            }

            // Kanal ID'sini mention'dan veya direkt argümandan al
            let channelId = args[0];
            if (!channelId) {
                return message.reply(
                    '❌ Kullanım: `!settrigger <kanal_id>` veya `!settrigger #kanal`'
                );
            }

            // #kanal mention formatını temizle: <#1234567890> → 1234567890
            channelId = channelId.replace(/[<#>]/g, '');

            // Kanalın gerçekten var olup olmadığını kontrol et
            const channel = message.guild.channels.cache.get(channelId);
            if (!channel) {
                return message.reply(`❌ \`${channelId}\` ID'sine sahip bir kanal bulunamadı.`);
            }

            // Sadece ses kanalı olabilir
            const { ChannelType } = require('discord.js');
            if (channel.type !== ChannelType.GuildVoice) {
                return message.reply(`❌ ${channel} bir ses kanalı değil. Lütfen bir ses kanalı seçin.`);
            }

            // Store'a kaydet
            store.setTrigger(message.guild.id, channelId);

            const embed = new EmbedBuilder()
                .setColor(0x57f287)
                .setTitle('✅ Trigger Kanal Ayarlandı')
                .setDescription(
                    `**${channel.name}** artık trigger kanal olarak ayarlandı.\n` +
                    `Kullanıcılar bu kanala girdiğinde otomatik olarak kişisel ses kanalı oluşturulacak.`
                )
                .addFields({ name: '📌 Kanal', value: `${channel} (\`${channelId}\`)`, inline: true })
                .setFooter({ text: 'Not: Bot yeniden başlatılırsa bu ayarı tekrar girmen gerekir.' })
                .setTimestamp();

            return message.reply({ embeds: [embed] });
        }

        // ─── !trigger ─────────────────────────────────────────────────────────
        // Mevcut trigger kanalını göster
        if (command === 'trigger') {
            if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
                return message.reply('❌ Bu komutu sadece yöneticiler kullanabilir.');
            }

            const triggerId = store.getTrigger(message.guild.id);
            if (!triggerId) {
                return message.reply(
                    '⚠️ Henüz bir trigger kanal ayarlanmadı.\n' +
                    'Kullanım: `!settrigger <kanal_id>`'
                );
            }

            const channel = message.guild.channels.cache.get(triggerId);
            const embed = new EmbedBuilder()
                .setColor(0x5865f2)
                .setTitle('📌 Mevcut Trigger Kanal')
                .setDescription(channel ? `${channel} (\`${triggerId}\`)` : `\`${triggerId}\` (kanal bulunamadı)`)
                .setTimestamp();

            return message.reply({ embeds: [embed] });
        }

        // ─── !yardım / !help ──────────────────────────────────────────────────
        if (command === 'yardım' || command === 'help') {
            const embed = new EmbedBuilder()
                .setColor(0x5865f2)
                .setTitle('🤖 Bot Komutları')
                .addFields(
                    {
                        name: '`!settrigger <kanal_id>`',
                        value: 'Otomatik kanal oluşturmak için trigger ses kanalını ayarlar.\nÖrnek: `!settrigger 1234567890` veya `!settrigger #kanal`',
                    },
                    {
                        name: '`!trigger`',
                        value: 'Mevcut trigger kanalını gösterir.',
                    },
                    {
                        name: '`!yardım`',
                        value: 'Bu yardım mesajını gösterir.',
                    }
                )
                .setFooter({ text: 'Yönetici izni gerektirir.' })
                .setTimestamp();

            return message.reply({ embeds: [embed] });
        }
    },
};

const {
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
} = require('discord.js');

// ─── Color Palette ────────────────────────────────────────────────────────────
const COLORS = {
    PRIMARY: 0x5865f2,   // Discord Blurple
    SUCCESS: 0x57f287,   // Green
    DANGER: 0xed4245,    // Red
    WARNING: 0xfee75c,   // Yellow
    INFO: 0x5865f2,      // Blurple
};

/**
 * Builds the main config panel embed + buttons
 */
function buildPanel(member, voiceChannel, state = {}) {
    const { userLimit = 0, isLocked = false, isHidden = false } = state;

    // ─── Embed ────────────────────────────────────────────────────────
    const embed = new EmbedBuilder()
        .setColor(COLORS.PRIMARY)
        .setTitle('🎛️ Kanal Kontrol Paneli')
        .setDescription(
            `**${voiceChannel.name}** kanalının ayarlarını buradan yönetebilirsin.`
        )
        .addFields(
            {
                name: '👑 Kanal Sahibi',
                value: `<@${member.id}>`,
                inline: true,
            },
            {
                name: '🔢 Kişi Limiti',
                value: userLimit === 0 ? 'Sınırsız' : `${userLimit} kişi`,
                inline: true,
            },
            {
                name: '🔒 Durum',
                value: isLocked ? '🔒 Kilitli' : '🔓 Açık',
                inline: true,
            },
            {
                name: '👁️ Görünürlük',
                value: isHidden ? '👻 Gizli' : '👁️ Görünür',
                inline: true,
            }
        )
        .setFooter({
            text: 'Kanal boşaldığında otomatik olarak silinir.',
        })
        .setTimestamp();

    // ─── Buttons Row 1 ───────────────────────────────────────────────
    const row1 = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId('jtc_limit')
            .setLabel('Kişi Limiti')
            .setEmoji('🔢')
            .setStyle(ButtonStyle.Secondary),

        new ButtonBuilder()
            .setCustomId('jtc_lock')
            .setLabel(isLocked ? 'Kilidi Aç' : 'Kilitle')
            .setEmoji(isLocked ? '🔓' : '🔒')
            .setStyle(isLocked ? ButtonStyle.Success : ButtonStyle.Danger),

        new ButtonBuilder()
            .setCustomId('jtc_invite')
            .setLabel('Davet Et')
            .setEmoji('👤')
            .setStyle(ButtonStyle.Primary),

        new ButtonBuilder()
            .setCustomId('jtc_rename')
            .setLabel('Yeniden Adlandır')
            .setEmoji('✏️')
            .setStyle(ButtonStyle.Secondary),
    );

    // ─── Buttons Row 2 ───────────────────────────────────────────────
    const row2 = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId('jtc_hide')
            .setLabel(isHidden ? 'Göster' : 'Gizle')
            .setEmoji(isHidden ? '👁️' : '👻')
            .setStyle(ButtonStyle.Secondary),

        new ButtonBuilder()
            .setCustomId('jtc_kick')
            .setLabel('Kullanıcı At')
            .setEmoji('🚪')
            .setStyle(ButtonStyle.Danger),

        new ButtonBuilder()
            .setCustomId('jtc_delete')
            .setLabel('Kanalı Sil')
            .setEmoji('🗑️')
            .setStyle(ButtonStyle.Danger),
    );

    return { embeds: [embed], components: [row1, row2] };
}

/**
 * Builds a simple response embed
 */
function buildResponse(title, description, color = COLORS.SUCCESS) {
    const embed = new EmbedBuilder()
        .setColor(color)
        .setDescription(`${title}\n${description}`)
        .setTimestamp();

    return { embeds: [embed], ephemeral: true };
}

module.exports = { buildPanel, buildResponse, COLORS };

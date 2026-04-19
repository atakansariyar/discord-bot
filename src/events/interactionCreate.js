const {
    Events,
    ModalBuilder,
    TextInputBuilder,
    TextInputStyle,
    ActionRowBuilder,
    UserSelectMenuBuilder,
    PermissionFlagsBits,
} = require('discord.js');
const store = require('../store');
const channelManager = require('../handlers/channelManager');
const panelBuilder = require('../handlers/panelBuilder');

module.exports = {
    name: Events.InteractionCreate,
    async execute(interaction) {
        // ─── Slash Commands ───────────────────────────────────────────────
        if (interaction.isChatInputCommand()) {
            const command = interaction.client.commands.get(interaction.commandName);
            if (!command) return;
            try {
                await command.execute(interaction);
            } catch (error) {
                console.error(`❌ /${interaction.commandName} hatası:`, error);
                const msg = { content: '❌ Komut çalıştırılırken bir hata oluştu.', ephemeral: true };
                interaction.replied || interaction.deferred
                    ? await interaction.followUp(msg)
                    : await interaction.reply(msg);
            }
            return;
        }

        // ─── Button Interactions ──────────────────────────────────────────
        if (interaction.isButton()) {
            await handleButton(interaction);
            return;
        }

        // ─── Modal Submit ────────────────────────────────────────────────
        if (interaction.isModalSubmit()) {
            await handleModal(interaction);
            return;
        }

        // ─── User Select Menu ────────────────────────────────────────────
        if (interaction.isUserSelectMenu()) {
            await handleUserSelect(interaction);
            return;
        }
    },
};


// ═══════════════════════════════════════════════════════════════════════════════
// Button Handler
// ═══════════════════════════════════════════════════════════════════════════════

async function handleButton(interaction) {
    const customId = interaction.customId;
    if (!customId.startsWith('vc_')) return;

    // Find the temp channel data from the config channel
    const tempData = store.getByConfig(interaction.channelId);
    if (!tempData) {
        return interaction.reply({
            ...panelBuilder.buildResponse(
                '❌ Hata',
                'Bu kanal artık aktif değil.',
                panelBuilder.COLORS.DANGER
            ),
        });
    }

    // Check ownership — only the channel owner can use buttons
    if (interaction.user.id !== tempData.ownerId) {
        return interaction.reply({
            ...panelBuilder.buildResponse(
                '❌ Yetki Hatası',
                'Bu paneli sadece kanal sahibi kullanabilir.',
                panelBuilder.COLORS.DANGER
            ),
        });
    }

    const guild = interaction.guild;
    const voiceChannel = guild.channels.cache.get(tempData.voiceChannelId);
    if (!voiceChannel) {
        store.delete(tempData.voiceChannelId);
        return interaction.reply({
            ...panelBuilder.buildResponse(
                '❌ Hata',
                'Ses kanalı bulunamadı. Kanal silinmiş olabilir.',
                panelBuilder.COLORS.DANGER
            ),
        });
    }

    switch (customId) {
        case 'vc_limit':
            await showLimitModal(interaction);
            break;

        case 'vc_lock':
            await toggleLock(interaction, voiceChannel, tempData);
            break;

        case 'vc_invite':
            await showInviteMenu(interaction);
            break;

        case 'vc_rename':
            await showRenameModal(interaction);
            break;

        case 'vc_hide':
            await toggleHide(interaction, voiceChannel, tempData);
            break;

        case 'vc_kick':
            await showKickMenu(interaction, voiceChannel);
            break;

        case 'vc_delete':
            await deleteChannel(interaction, guild, tempData);
            break;
    }
}

// ═══════════════════════════════════════════════════════════════════════════════
// Actions
// ═══════════════════════════════════════════════════════════════════════════════

// ─── Limit Modal ──────────────────────────────────────────────────────────────

async function showLimitModal(interaction) {
    const modal = new ModalBuilder()
        .setCustomId('vc_limit_modal')
        .setTitle('🔢 Kişi Limiti Ayarla');

    const input = new TextInputBuilder()
        .setCustomId('limit_value')
        .setLabel('Kişi limiti (0 = sınırsız, max 99)')
        .setStyle(TextInputStyle.Short)
        .setPlaceholder('Örn: 5')
        .setRequired(true)
        .setMinLength(1)
        .setMaxLength(2);

    modal.addComponents(new ActionRowBuilder().addComponents(input));
    await interaction.showModal(modal);
}

// ─── Rename Modal ─────────────────────────────────────────────────────────────

async function showRenameModal(interaction) {
    const modal = new ModalBuilder()
        .setCustomId('vc_rename_modal')
        .setTitle('✏️ Kanalı Yeniden Adlandır');

    const input = new TextInputBuilder()
        .setCustomId('name_value')
        .setLabel('Yeni kanal adı')
        .setStyle(TextInputStyle.Short)
        .setPlaceholder('Örn: Takım Odası')
        .setRequired(true)
        .setMinLength(1)
        .setMaxLength(50);

    modal.addComponents(new ActionRowBuilder().addComponents(input));
    await interaction.showModal(modal);
}

// ─── Lock/Unlock ──────────────────────────────────────────────────────────────

async function toggleLock(interaction, voiceChannel, tempData) {
    const newLocked = !tempData.isLocked;

    await voiceChannel.permissionOverwrites.edit(interaction.guild.id, {
        Connect: newLocked ? false : null,
    });

    store.update(tempData.voiceChannelId, { isLocked: newLocked });

    // Update the panel
    await updatePanel(interaction, tempData);

    await interaction.reply({
        ...panelBuilder.buildResponse(
            newLocked ? '🔒 Kanal Kilitlendi' : '🔓 Kilit Açıldı',
            newLocked
                ? 'Artık sadece davet edilen kişiler katılabilir.'
                : 'Herkes kanala katılabilir.',
            newLocked ? panelBuilder.COLORS.WARNING : panelBuilder.COLORS.SUCCESS
        ),
    });
}

// ─── Hide/Show ────────────────────────────────────────────────────────────────

async function toggleHide(interaction, voiceChannel, tempData) {
    const newHidden = !tempData.isHidden;

    await voiceChannel.permissionOverwrites.edit(interaction.guild.id, {
        ViewChannel: newHidden ? false : null,
    });

    store.update(tempData.voiceChannelId, { isHidden: newHidden });

    // Update the panel
    await updatePanel(interaction, tempData);

    await interaction.reply({
        ...panelBuilder.buildResponse(
            newHidden ? '👻 Kanal Gizlendi' : '👁️ Kanal Görünür',
            newHidden
                ? 'Kanal artık diğer kullanıcılara görünmüyor.'
                : 'Kanal artık herkese görünür.',
            newHidden ? panelBuilder.COLORS.WARNING : panelBuilder.COLORS.SUCCESS
        ),
    });
}

// ─── Invite Menu ──────────────────────────────────────────────────────────────

async function showInviteMenu(interaction) {
    const row = new ActionRowBuilder().addComponents(
        new UserSelectMenuBuilder()
            .setCustomId('vc_invite_select')
            .setPlaceholder('Davet etmek istediğin kişiyi seç...')
            .setMinValues(1)
            .setMaxValues(10)
    );

    await interaction.reply({
        content: '👤 **Kanala davet etmek istediğin kişileri seç:**',
        components: [row],
        ephemeral: true,
    });
}

// ─── Kick Menu ────────────────────────────────────────────────────────────────

async function showKickMenu(interaction, voiceChannel) {
    const members = voiceChannel.members
        .filter(m => m.id !== interaction.user.id && !m.user.bot);

    if (members.size === 0) {
        return interaction.reply({
            ...panelBuilder.buildResponse(
                '🚪 Atılacak Kimse Yok',
                'Kanalda senden başka kimse yok.',
                panelBuilder.COLORS.WARNING
            ),
        });
    }

    const row = new ActionRowBuilder().addComponents(
        new UserSelectMenuBuilder()
            .setCustomId('vc_kick_select')
            .setPlaceholder('Atmak istediğin kişiyi seç...')
            .setMinValues(1)
            .setMaxValues(1)
    );

    await interaction.reply({
        content: '🚪 **Kanaldan atmak istediğin kişiyi seç:**',
        components: [row],
        ephemeral: true,
    });
}

// ─── Delete Channel ───────────────────────────────────────────────────────────

async function deleteChannel(interaction, guild, tempData) {
    await interaction.reply({
        ...panelBuilder.buildResponse(
            '🗑️ Kanal Siliniyor',
            'Ses kanalı ve bu config kanalı siliniyor...',
            panelBuilder.COLORS.DANGER
        ),
    });

    // Small delay so user can see the message
    setTimeout(async () => {
        await channelManager.deleteTempChannel(guild, tempData);
    }, 1500);
}

// ═══════════════════════════════════════════════════════════════════════════════
// Modal Handler
// ═══════════════════════════════════════════════════════════════════════════════

async function handleModal(interaction) {
    const tempData = store.getByConfig(interaction.channelId);
    if (!tempData) return;

    const guild = interaction.guild;
    const voiceChannel = guild.channels.cache.get(tempData.voiceChannelId);
    if (!voiceChannel) return;

    // ─── Limit Modal ──────────────────────────────────────────────────
    if (interaction.customId === 'vc_limit_modal') {
        const raw = interaction.fields.getTextInputValue('limit_value');
        const limit = parseInt(raw, 10);

        if (isNaN(limit) || limit < 0 || limit > 99) {
            return interaction.reply({
                ...panelBuilder.buildResponse(
                    '❌ Geçersiz Değer',
                    'Lütfen 0 ile 99 arasında bir sayı gir. (0 = sınırsız)',
                    panelBuilder.COLORS.DANGER
                ),
            });
        }

        await voiceChannel.setUserLimit(limit);
        store.update(tempData.voiceChannelId, { userLimit: limit });

        await updatePanel(interaction, tempData);

        await interaction.reply({
            ...panelBuilder.buildResponse(
                '🔢 Kişi Limiti Güncellendi',
                limit === 0
                    ? 'Kanal limiti kaldırıldı (sınırsız).'
                    : `Kanal limiti **${limit} kişi** olarak ayarlandı.`,
                panelBuilder.COLORS.SUCCESS
            ),
        });
    }

    // ─── Rename Modal ─────────────────────────────────────────────────
    if (interaction.customId === 'vc_rename_modal') {
        const newName = interaction.fields.getTextInputValue('name_value').trim();

        if (!newName) {
            return interaction.reply({
                ...panelBuilder.buildResponse(
                    '❌ Geçersiz İsim',
                    'Kanal adı boş olamaz.',
                    panelBuilder.COLORS.DANGER
                ),
            });
        }

        await voiceChannel.setName(newName);
        store.update(tempData.voiceChannelId, { channelName: newName });

        await updatePanel(interaction, tempData);

        await interaction.reply({
            ...panelBuilder.buildResponse(
                '✏️ Kanal Adı Güncellendi',
                `Kanal adı **${newName}** olarak değiştirildi.`,
                panelBuilder.COLORS.SUCCESS
            ),
        });
    }
}

// ═══════════════════════════════════════════════════════════════════════════════
// User Select Handler
// ═══════════════════════════════════════════════════════════════════════════════

async function handleUserSelect(interaction) {
    const tempData = store.getByConfig(interaction.channelId);
    if (!tempData) return;

    // Re-check ownership for select menus
    if (interaction.user.id !== tempData.ownerId) {
        return interaction.reply({
            ...panelBuilder.buildResponse(
                '❌ Yetki Hatası',
                'Bu paneli sadece kanal sahibi kullanabilir.',
                panelBuilder.COLORS.DANGER
            ),
        });
    }

    const guild = interaction.guild;
    const voiceChannel = guild.channels.cache.get(tempData.voiceChannelId);
    if (!voiceChannel) return;

    // ─── Invite Select ────────────────────────────────────────────────
    if (interaction.customId === 'vc_invite_select') {
        const users = interaction.values;
        const invited = [];

        for (const userId of users) {
            await voiceChannel.permissionOverwrites.edit(userId, {
                Connect: true,
                ViewChannel: true,
            });
            invited.push(`<@${userId}>`);
        }

        await interaction.update({
            content: null,
            ...panelBuilder.buildResponse(
                '✅ Davet Gönderildi',
                `${invited.join(', ')} artık kanala katılabilir.`,
                panelBuilder.COLORS.SUCCESS
            ),
            components: [],
        });
    }

    // ─── Kick Select ──────────────────────────────────────────────────
    if (interaction.customId === 'vc_kick_select') {
        const userId = interaction.values[0];
        const member = guild.members.cache.get(userId);

        if (member && member.voice.channelId === tempData.voiceChannelId) {
            await member.voice.disconnect();
            // Remove their connect permission if they were invited
            await voiceChannel.permissionOverwrites.delete(userId).catch(() => {});
        }

        await interaction.update({
            content: null,
            ...panelBuilder.buildResponse(
                '🚪 Kullanıcı Atıldı',
                `<@${userId}> kanaldan atıldı.`,
                panelBuilder.COLORS.SUCCESS
            ),
            components: [],
        });
    }
}

// ═══════════════════════════════════════════════════════════════════════════════
// Helper: Update the config panel embed
// ═══════════════════════════════════════════════════════════════════════════════

async function updatePanel(interaction, tempData) {
    // Re-read the latest data from store
    const latestData = store.get(tempData.voiceChannelId);
    if (!latestData) return;

    const guild = interaction.guild;
    const voiceChannel = guild.channels.cache.get(latestData.voiceChannelId);
    const configChannel = guild.channels.cache.get(latestData.configChannelId);
    const owner = guild.members.cache.get(latestData.ownerId);

    if (!voiceChannel || !configChannel || !owner) return;

    const panel = panelBuilder.buildPanel(owner, voiceChannel, {
        userLimit: latestData.userLimit,
        isLocked: latestData.isLocked,
        isHidden: latestData.isHidden,
    });

    // Find the bot's first message in the config channel and edit it
    try {
        const messages = await configChannel.messages.fetch({ limit: 5 });
        const botMessage = messages.find(m => m.author.id === interaction.client.user.id);
        if (botMessage) {
            await botMessage.edit(panel);
        }
    } catch (error) {
        console.error('Panel güncellenemedi:', error);
    }
}

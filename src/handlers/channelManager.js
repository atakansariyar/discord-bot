const { ChannelType, PermissionFlagsBits } = require('discord.js');
const store = require('../store');
const panelBuilder = require('./panelBuilder');

/**
 * Creates a temporary voice channel and its config text channel
 */
async function createTempChannel(member, triggerChannel) {
    const guild = member.guild;
    const categoryId = triggerChannel.parentId;
    const channelName = `🎮 ${member.user.displayName}'in Kanalı`;

    // ─── Create Voice Channel ─────────────────────────────────────────
    const voiceChannel = await guild.channels.create({
        name: channelName,
        type: ChannelType.GuildVoice,
        parent: categoryId,
        permissionOverwrites: [
            {
                id: member.id,
                allow: [
                    PermissionFlagsBits.Connect,
                    PermissionFlagsBits.Speak,
                    PermissionFlagsBits.Stream,
                    PermissionFlagsBits.MuteMembers,
                    PermissionFlagsBits.DeafenMembers,
                    PermissionFlagsBits.MoveMembers,
                ],
            },
        ],
    });

    // ─── Create Config Text Channel ───────────────────────────────────
    const configChannel = await guild.channels.create({
        name: `⚙️-${member.user.username}-config`,
        type: ChannelType.GuildText,
        parent: categoryId,
        permissionOverwrites: [
            {
                // @everyone — hide from all
                id: guild.id,
                deny: [PermissionFlagsBits.ViewChannel],
            },
            {
                // Channel owner — can see but not type (interact via buttons only)
                id: member.id,
                allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.ReadMessageHistory],
                deny: [PermissionFlagsBits.SendMessages],
            },
            {
                // Bot itself — needs to send/edit messages
                id: guild.members.me.id,
                allow: [
                    PermissionFlagsBits.ViewChannel,
                    PermissionFlagsBits.SendMessages,
                    PermissionFlagsBits.EmbedLinks,
                ],
            },
        ],
    });

    // ─── Send Config Panel ────────────────────────────────────────────
    const panel = panelBuilder.buildPanel(member, voiceChannel, {
        userLimit: 0,
        isLocked: false,
        isHidden: false,
    });
    await configChannel.send(panel);

    // ─── Move member to the new voice channel ─────────────────────────
    await member.voice.setChannel(voiceChannel);

    // ─── Save to in-memory store (including which trigger was used) ───
    store.add(voiceChannel.id, configChannel.id, guild.id, member.id, channelName, triggerChannel.id);

    // ─── Hide trigger channel only for this member ────────────────────
    // (Sadece kanal oluşturan kişiye gizle — diğerleri etkilenmez)
    await triggerChannel.permissionOverwrites.edit(member.id, { ViewChannel: false })
        .catch(err => console.error('⚠️ Trigger kanalı gizlenemedi:', err));

    console.log(`✅ Kanal oluşturuldu: "${channelName}" (${member.user.tag})`);
}

/**
 * Deletes a temporary voice channel and its config channel,
 * then removes the trigger channel hide for the owner.
 */
async function deleteTempChannel(guild, tempChannelData) {
    const { voiceChannelId, configChannelId, channelName, triggerChannelId, guildId, ownerId } = tempChannelData;

    // Delete voice channel
    const voiceChannel = guild.channels.cache.get(voiceChannelId);
    if (voiceChannel) {
        await voiceChannel.delete().catch(() => {});
    }

    // Delete config channel
    const configChannel = guild.channels.cache.get(configChannelId);
    if (configChannel) {
        await configChannel.delete().catch(() => {});
    }

    // Remove from store
    store.delete(voiceChannelId);

    // ─── Show trigger channel again for this member ───────────────────
    if (triggerChannelId && ownerId) {
        const triggerChannel = guild.channels.cache.get(triggerChannelId);
        if (triggerChannel) {
            await triggerChannel.permissionOverwrites.delete(ownerId)
                .catch(err => console.error('⚠️ Trigger kanalı override silinemedi:', err));
        }
    }

    console.log(`🗑️ Kanal silindi: "${channelName}"`);
}

module.exports = { createTempChannel, deleteTempChannel };

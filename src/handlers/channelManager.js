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

    // ─── Hide trigger channel (same category) until temp channel is gone
    await triggerChannel.permissionOverwrites.edit(guild.id, { ViewChannel: false })
        .catch(err => console.error('⚠️ Trigger kanalı gizlenemedi:', err));

    console.log(`✅ Kanal oluşturuldu: "${channelName}" (${member.user.tag})`);
}

/**
 * Deletes a temporary voice channel and its config channel,
 * then shows the trigger channel again if no other temp channels remain from it.
 */
async function deleteTempChannel(guild, tempChannelData) {
    const { voiceChannelId, configChannelId, channelName, triggerChannelId, guildId } = tempChannelData;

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

    // Remove from store first (so this channel is excluded from countByTrigger)
    store.delete(voiceChannelId);

    // ─── Show trigger channel again if no more active temp channels from same trigger ───
    if (triggerChannelId) {
        const remaining = store.countByTrigger(guildId, triggerChannelId);
        if (remaining === 0) {
            const triggerChannel = guild.channels.cache.get(triggerChannelId);
            if (triggerChannel) {
                await triggerChannel.permissionOverwrites.edit(guild.id, { ViewChannel: null })
                    .catch(err => console.error('⚠️ Trigger kanalı gösterilemedi:', err));
                console.log(`👁️ Trigger kanalı tekrar görünür: "${triggerChannel.name}"`);
            }
        }
    }

    console.log(`🗑️ Kanal silindi: "${channelName}"`);
}

module.exports = { createTempChannel, deleteTempChannel };

const { Events } = require('discord.js');
const config = require('../config');
const store = require('../store');
const channelManager = require('../handlers/channelManager');

module.exports = {
    name: Events.VoiceStateUpdate,
    async execute(oldState, newState) {
        const member = newState.member || oldState.member;
        if (!member || member.user.bot) return;

        // ─── User joined a channel ───────────────────────────────────────
        if (newState.channelId && newState.channelId !== oldState.channelId) {
            // Trigger kanalını store'dan al, yoksa env var'dan fallback
            const triggerChannelId =
                store.getTrigger(newState.guild.id) || config.triggerChannelId;

            if (triggerChannelId && newState.channelId === triggerChannelId) {
                // Check if user already has a temp channel
                const existing = store.getByOwner(member.id, newState.guild.id);
                if (existing) {
                    const existingChannel = newState.guild.channels.cache.get(existing.voiceChannelId);
                    if (existingChannel) {
                        await member.voice.setChannel(existingChannel).catch(() => {});
                        return;
                    } else {
                        store.delete(existing.voiceChannelId);
                    }
                }

                try {
                    await channelManager.createTempChannel(member, newState.channel);
                } catch (error) {
                    console.error('❌ Geçici kanal oluşturulamadı:', error);
                    await member.voice.disconnect().catch(() => {});
                }
            }
        }

        // ─── User left a channel ─────────────────────────────────────────
        if (oldState.channelId && oldState.channelId !== newState.channelId) {
            // Trigger kanalını asla silme — kesin güvence
            const triggerChannelId =
                store.getTrigger(oldState.guild.id) || config.triggerChannelId;
            if (triggerChannelId && oldState.channelId === triggerChannelId) return;

            const tempChannel = store.get(oldState.channelId);
            if (!tempChannel) return;

            const voiceChannel = oldState.guild.channels.cache.get(oldState.channelId);
            if (voiceChannel && voiceChannel.members.size === 0) {
                try {
                    await channelManager.deleteTempChannel(oldState.guild, tempChannel);
                } catch (error) {
                    console.error('❌ Geçici kanal silinemedi:', error);
                }
            }
        }
    },
};

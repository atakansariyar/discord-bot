const {
    Client,
    GatewayIntentBits,
    Partials,
} = require('discord.js');
const config = require('./config');

// ─── Create Client ────────────────────────────────────────────────────────────
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildVoiceStates,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,  // Privileged — Developer Portal'da açık olmalı
    ],
    partials: [
        Partials.Channel,
    ],
});

// ─── Load Events ──────────────────────────────────────────────────────────────
const readyEvent = require('./events/ready');
const voiceStateEvent = require('./events/voiceStateUpdate');
const interactionEvent = require('./events/interactionCreate');
const messageEvent = require('./events/messageCreate');

// Register events
if (readyEvent.once) {
    client.once(readyEvent.name, (...args) => readyEvent.execute(...args));
} else {
    client.on(readyEvent.name, (...args) => readyEvent.execute(...args));
}

client.on(voiceStateEvent.name, (...args) => voiceStateEvent.execute(...args));
client.on(interactionEvent.name, (...args) => interactionEvent.execute(...args));
client.on(messageEvent.name, (...args) => messageEvent.execute(...args));

// ─── Error Handling ───────────────────────────────────────────────────────────
client.on('error', (error) => {
    console.error('❌ Client hatası:', error);
});

process.on('unhandledRejection', (error) => {
    console.error('❌ Yakalanmamış Promise hatası:', error);
});

process.on('uncaughtException', (error) => {
    console.error('❌ Yakalanmamış hata:', error);
});

// ─── Login ────────────────────────────────────────────────────────────────────
client.login(config.token);

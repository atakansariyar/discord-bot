const {
    Client,
    GatewayIntentBits,
    Partials,
    Collection,
} = require('discord.js');
const path = require('path');
const fs = require('fs');
const config = require('./config');

// ─── Create Client ────────────────────────────────────────────────────────────
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildVoiceStates,
    ],
    partials: [Partials.Channel],
});

// ─── Load Slash Commands ──────────────────────────────────────────────────────
client.commands = new Collection();
const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter(f => f.endsWith('.js'));

for (const file of commandFiles) {
    const command = require(path.join(commandsPath, file));
    if (command.data && command.execute) {
        client.commands.set(command.data.name, command);
        console.log(`📦 Komut yüklendi: /${command.data.name}`);
    }
}

// ─── Load Events ──────────────────────────────────────────────────────────────
const eventsPath = path.join(__dirname, 'events');
const eventFiles = fs.readdirSync(eventsPath).filter(f => f.endsWith('.js'));

for (const file of eventFiles) {
    const event = require(path.join(eventsPath, file));
    if (event.once) {
        client.once(event.name, (...args) => event.execute(...args));
    } else {
        client.on(event.name, (...args) => event.execute(...args));
    }
}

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

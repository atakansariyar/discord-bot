require('dotenv').config();
const { REST, Routes } = require('discord.js');
const path = require('path');
const fs = require('fs');

const token = process.env.DISCORD_TOKEN;
const clientId = process.env.CLIENT_ID;

if (!token || !clientId) {
    console.error('❌ DISCORD_TOKEN veya CLIENT_ID eksik!');
    process.exit(1);
}

// Komut dosyalarını otomatik yükle
const commands = [];
const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter(f => f.endsWith('.js'));

for (const file of commandFiles) {
    const command = require(path.join(commandsPath, file));
    if (command.data && command.execute) {
        commands.push(command.data.toJSON());
        console.log(`📦 Komut yüklendi: /${command.data.name}`);
    }
}

const rest = new REST({ version: '10' }).setToken(token);

(async () => {
    try {
        console.log(`🔄 ${commands.length} slash komutu Discord'a kayıt ediliyor...`);

        // Global komut olarak kaydet (tüm sunucularda çalışır, ~1 saat sürer yayılması)
        await rest.put(
            Routes.applicationCommands(clientId),
            { body: commands }
        );

        console.log('✅ Slash komutları başarıyla kayıt edildi!');
    } catch (error) {
        console.error('❌ Komut kayıt hatası:', error);
    }
})();

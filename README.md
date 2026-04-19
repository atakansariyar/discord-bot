# 🎮 Discord Join-to-Create (JTC) Bot

Belirli bir ses kanalına girildiğinde otomatik olarak kişiye özel ses kanalı ve yönetim paneli oluşturan Discord botu.

## ✨ Özellikler

- **🎤 Otomatik Kanal Oluşturma** — Trigger kanala girince kişiye özel ses kanalı oluşturulur
- **⚙️ Config Paneli** — Sadece kanal sahibine ve yöneticilere görünür metin kanalı
- **🔢 Kişi Limiti** — Kanala max kaç kişi girebileceğini ayarlama
- **🔒 Kilit Sistemi** — Kilitlenince sadece davetliler girebilir
- **👤 Davet Sistemi** — Kilitli kanala kişi davet etme
- **👻 Gizleme** — Kanalı diğer kullanıcılardan gizleme
- **✏️ Yeniden Adlandırma** — Kanal adını değiştirme
- **🚪 Kullanıcı Atma** — Kanaldan kişi atma
- **🗑️ Kanal Silme** — Kanalı manuel silme
- **🧹 Otomatik Temizlik** — Kanal boşaldığında otomatik silinir

## 🚀 Kurulum

### 1. Discord Bot Oluşturma

1. [Discord Developer Portal](https://discord.com/developers/applications)'a gidin
2. **New Application** → İsim verin → Create
3. **Bot** sekmesine gidin → **Add Bot**
4. **Token** kısmından **Reset Token** → Token'ı kopyalayın
5. **Privileged Gateway Intents** altında şunları açın:
   - ✅ Server Members Intent
   - ✅ Message Content Intent
6. **General Information** sekmesinden **Application ID**'yi kopyalayın

### 2. Botu Sunucuya Ekleme

Aşağıdaki URL'deki `CLIENT_ID` kısmını kendi Application ID'nizle değiştirin:

```
https://discord.com/api/oauth2/authorize?client_id=CLIENT_ID&permissions=286274576&scope=bot
```

**Gerekli Bot İzinleri:**
- Manage Channels
- Manage Roles
- Move Members
- View Channels
- Send Messages
- Embed Links
- Connect
- Speak

### 3. Trigger Kanal ID'sini Alma

1. Discord'da **Ayarlar > Gelişmiş > Geliştirici Modu**'nu açın
2. Trigger olarak kullanacağınız ses kanalına **sağ tıklayın**
3. **"Kanal Kimliğini Kopyala"** seçin

### 4. Lokal Çalıştırma

```bash
# Bağımlılıkları yükle
npm install

# .env dosyası oluştur
cp .env.example .env

# .env dosyasını düzenle ve token, client ID, trigger channel ID ekle
nano .env

# Botu başlat
npm start
```

### 5. Render.com'a Deploy

1. Bu repo'yu GitHub'a push'layın
2. [Render.com](https://render.com)'da yeni bir **Background Worker** oluşturun
3. GitHub repo'nuzu bağlayın
4. **Environment Variables** ekleyin:
   - `DISCORD_TOKEN` = Bot token'ınız
   - `CLIENT_ID` = Application ID
   - `TRIGGER_CHANNEL_ID` = Trigger ses kanalı ID'si
5. **Build Command:** `npm install`
6. **Start Command:** `node src/index.js`
7. Deploy!

## 📁 Proje Yapısı

```
├── src/
│   ├── index.js              # Ana giriş noktası
│   ├── config.js             # Environment değişkenleri
│   ├── store.js              # In-memory veri deposu
│   ├── events/
│   │   ├── ready.js          # Bot hazır event'i
│   │   ├── voiceStateUpdate.js  # Ses kanalı olayları
│   │   └── interactionCreate.js # Buton & modal etkileşimleri
│   └── handlers/
│       ├── channelManager.js    # Kanal oluşturma/silme
│       └── panelBuilder.js      # Config paneli oluşturma
├── .env.example
├── .gitignore
├── package.json
├── Procfile
└── README.md
```

## 🔧 Nasıl Çalışır

1. Kullanıcı **trigger ses kanalına** girer
2. Bot otomatik olarak:
   - `🎮 {kullanıcı adı}'in Kanalı` ses kanalı oluşturur
   - `⚙️-{kullanıcı adı}-config` metin kanalı oluşturur (sadece sahip ve yöneticiler görür)
   - Config kanalına kontrol paneli gönderir
   - Kullanıcıyı yeni ses kanalına taşır
3. Kullanıcı config panelindeki butonlarla kanalı yönetir
4. Kanal boşaldığında her iki kanal da otomatik silinir

## 📝 Lisans

MIT

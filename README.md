<div align="center">

<h1>Noxa Bot</h1>

<p><strong>Base bot WhatsApp ringan & modular</strong>, dibangun di atas <a href="https://www.npmjs.com/package/zapo-js">Zapo-JS</a>. Plugin otomatis, sesi SQLite, dan hot-reload tanpa restart.</p>

<p>
  <img src="https://img.shields.io/badge/node-%3E%3D%2020-3c873a?logo=node.js&logoColor=white" alt="Node">
  <img src="https://img.shields.io/badge/powered%20by-Zapo--JS-25D366?logo=whatsapp&logoColor=white" alt="Zapo-JS">
  <img src="https://img.shields.io/badge/license-MIT-blue" alt="License">
</p>

</div>

---

## Quick Start

```bash
# 1. Clone repository
git clone https://github.com/ZoraHost/Noxa-Base
cd Noxa-Base

# 2. Install dependency
npm install

# 3. Sesuaikan settings.js (nomor owner, nama bot, mode)

# 4. Jalankan bot
npm start
```

Saat pertama dijalankan, bot menampilkan menu **AUTENTIKASI** (QR atau pairing). Kalau pilih pairing, masukkan nomor WhatsApp lalu tautkan pakai kode yang tampil (`N9XABT52`). Sesi tersimpan di `session/`, jadi run berikutnya langsung tersambung.

## Tentang

Noxa adalah base bot WhatsApp yang fokus ke **kesederhanaan** dan **modularitas**. Semua command adalah plugin mandiri — cukup taruh satu file `.js` di folder kategori, loader otomatis mengenalinya, dan perubahan langsung dimuat ulang tanpa restart.

Proyek memakai **ESM** (`"type": "module"`) dan menyimpan sesi WhatsApp di SQLite. Inti bot sengaja dibuat tipis: `index.js` urus koneksi dan event, `handler.js` urus parsing pesan serta permission, sisanya diserahkan ke plugin.

## Fitur

- **Koneksi fleksibel** — QR code atau pairing code.
- **Pairing custom** — kode pairing dikunci di `N9XABT52`.
- **Arsitektur plugin** — command terpisah per file, kategori otomatis dari nama folder.
- **Hot-reload** — plugin, `settings.js`, dan `handler.js` dimuat ulang tanpa restart.
- **Kontrol akses** — owner, admin grup, bot-admin, grup/pribadi, mode self.
- **Sesi SQLite** — login sekali, tidak perlu pairing ulang.
- **Owner fleksibel** — lewat `settings.js` maupun `data/owners.json`.
- **Pesan serbaguna** — teks, reaction, dokumen, sampai rich message.
- **Log command** — box rapi di terminal lengkap dengan fitur, user, nomor, dan chat.
- **Tampilan terminal** — logo, welcome box, dan footer.

## Arsitektur

```text
                 ┌───────────────────────┐
     WhatsApp ──►│  Zapo-JS (WaClient)   │
                 └───────────┬───────────┘
                             │ event
                             ▼
                        index.js
                 (koneksi, event, hot-reload)
                             │
                             ▼
                       handler.js
        (filter chat → parsing prefix → permission → context)
                             │
                             ▼
                     lib/loader.js
                  (lookup command + alias)
                             │
                             ▼
             plugins/<kategori>/<file>.js
                    (feature.run(context))
```

**Alur pesan masuk:**

1. `index.js` menerima event pesan dari client dan meneruskannya ke `route`.
2. `handler.js` membuang pesan status/newsletter, unwrap pesan, dan ambil teks.
3. Prefix dicek, command di-lookup lewat `lib/loader.js`.
4. Metadata grup dan permission (owner/admin/bot-admin) dihitung.
5. Context lengkap dibangun, lalu `feature.run(context)` dijalankan.

## Struktur Direktori

```text
.
├── index.js                  # Bootstrap: client, login, terminal UI, hot-reload
├── handler.js                # Routing pesan, permission, context plugin
├── settings.js               # Konfigurasi bot
├── lib/
│   ├── colors.js             # Helper warna terminal
│   ├── connectionManager.js  # Reconnect dan status koneksi
│   ├── groups.js             # Helper grup, nomor, mention, metadata
│   ├── loader.js             # Loader + hot-reload plugin
│   ├── logger.js             # Logger terminal
│   ├── pairingHandler.js     # Alur pairing code
│   ├── qrHandler.js          # Alur QR code
│   ├── state.js              # Mode, owner, bot JID, permission
│   └── ui.js                 # Separator terminal
├── plugins/
│   └── general/
│       ├── menu.js
│       ├── owner.js
│       └── ping.js
├── session/                  # Sesi WhatsApp (gitignored)
└── data/                     # State & owner runtime (gitignored)
```

## Tech Stack

| Teknologi | Peran |
| --- | --- |
| [`zapo-js`](https://www.npmjs.com/package/zapo-js) | Engine WhatsApp Web |
| `@zapo-js/store-sqlite` | Penyimpanan sesi (auth, signal, session) |
| `better-sqlite3` | Driver database SQLite |
| `chalk` | Warna output terminal |
| `boxen` | Kotak info terminal |
| `figlet` + `lolcatjs` | Logo ASCII berwarna |
| `qrcode-terminal` | Render QR di terminal |

## Instalasi

```bash
npm install
```

> Node.js **20.9+** disarankan. `better-sqlite3` adalah modul native; kalau install gagal, pakai Node LTS atau pasang build tools.

### Windows

1. Install [Node.js LTS](https://nodejs.org) dan [Git](https://git-scm.com).
2. Buka CMD/PowerShell:

```bash
git clone https://github.com/ZoraHost/Noxa-Base
cd Noxa-Base
npm install
npm start
```

Kalau `better-sqlite3` error, pasang **Visual Studio Build Tools** (C++ build tools) dan Python, lalu ulangi `npm install`.

### macOS

```bash
brew install node
git clone https://github.com/ZoraHost/Noxa-Base
cd Noxa-Base
npm install
npm start
```

Kalau build gagal, jalankan `xcode-select --install` dulu.

### Linux

Debian/Ubuntu:

```bash
sudo apt update
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
git clone https://github.com/ZoraHost/Noxa-Base
cd Noxa-Base
npm install
npm start
```

Distro lain tinggal install Node 20+ sesuai package manager masing-masing.

### VPS

Sama seperti Linux. Supaya bot tetap hidup setelah terminal ditutup, pakai `screen`:

```bash
sudo apt install -y screen
screen -S noxa
npm start
# Ctrl+A lalu D untuk keluar
```

Atau `pm2`:

```bash
sudo npm install -g pm2
pm2 start index.js --name noxa
pm2 save
pm2 startup
```

### Panel

Untuk Pterodactyl atau sejenisnya:

1. Buat server dengan egg **Node.js** versi 20+.
2. Upload semua file ke folder server (biasanya `/home/container`).
3. Jalankan `npm install` dari Console.
4. Set startup command ke `npm start` atau `node index.js`.
5. Start server, lalu ikuti menu login di console.

## Konfigurasi

Semua pengaturan umum ada di `settings.js`:

| Field | Default | Keterangan |
| --- | --- | --- |
| `botName` | `Noxa Bot` | Nama bot. Logo terminal pakai kata pertama. |
| `mode` | `public` | `public` = semua orang, `self` = hanya owner. |
| `scriptUrl` | `https://github.com/ZoraHost/Nova-Bot` | Link script/repo. |
| `prefixes` | `['.', '!', '/', '#']` | Daftar prefix command. |
| `mainPrefix` | `.` | Prefix utama untuk tampilan menu. |
| `noPrefix` | `false` | `true` = command tanpa prefix juga direspon. |
| `staff` | `[{ number, role, label }]` | Owner/admin bot. |
| `autoRead` | `false` | `true` = otomatis centang biru. |
| `reconnect` | `maxAttempts`, `baseDelayMs`, `maxDelayMs` | Pengaturan reconnect. |
| `messages` | — | Template balasan bawaan (error, ownerOnly, dll). |
| `logLevel` | `info` | Level log: `debug`, `info`, `warn`, `error`. |
| `libraryLogLevel` | `error` | Level log internal library. |

### Jadikan bot pribadi

Minimal ubah tiga hal ini:

```js
export default {
  botName: 'Noxa Bot',   // nama bot kamu
  mode: 'self',          // hanya owner yang bisa pakai
  staff: [
    { number: '628xxxxxxxxxx', role: 'owner', label: 'Owner' }, // nomor kamu
  ],
  // ...
};
```

- `staff[0].number` wajib format `628...` (tanpa `+` atau `0`).
- Kalau mau semua orang bisa pakai, biarkan `mode: 'public'`.
- `prefixes` dan `mainPrefix` bebas diganti.
- `autoRead: true` kalau mau pesan otomatis dibaca.
- `messages` bisa disesuaikan bahasa/tipenya.
- `timeZone` opsional; kalau ditambahkan, jam log mengikuti zona itu (default `Asia/Jakarta`).

Beberapa hal sengaja dikunci di `index.js` dan tidak ikut `settings.js`:

| Konstanta | Nilai | Fungsi |
| --- | --- | --- |
| `PAIRING_CUSTOM_CODE` | `N9XABT52` | Kode pairing custom |
| `SESSION_ID` | `default` | Nama sesi |
| `SESSION_DIR` | `./session` | Folder sesi |

## Menjalankan

```bash
npm start
```

Saat start akan muncul logo dan info bot, lalu bila belum paired:

```text
AUTENTIKASI
[1] QR Code
[2] Pairing Code

PAIRING WHATSAPP
  Nomor : 628xxxxxxxxxx

─────────────────────────────
        KODE PAIRING KAMU
─────────────────────────────

        N9XA-BT52
```

Tautkan dari WhatsApp: **Perangkat Tertaut → Tautkan Perangkat → Tautkan dengan nomor telepon**, lalu masukkan kode.

## Membuat Plugin

Buat file `.js` di bawah `plugins/<kategori>/`. Loader mendeteksi plugin dari `name` dan `run`; kategori otomatis diambil dari nama folder (bisa dioverride lewat `category`). Simpan file, langsung hot-reload.

```js
// plugins/general/hello.js
export default {
  name: 'hello',
  aliases: ['hai'],
  description: 'Contoh plugin sapaan',

  async run({ reply, pushName, args }) {
    const nama = args.length ? args.join(' ') : pushName;
    await reply(`Halo, ${nama}!`);
  },
};
```

### Context plugin

| Bagian | Properti |
| --- | --- |
| Client | `client`, `event`, `key` |
| Chat | `chat`, `isGroup`, `groupMetadata`, `participants` |
| Pesan | `message`, `text`, `prefix`, `command`, `args` |
| Pengirim | `sender`, `senderNumber`, `pushName` |
| Referensi | `mentionedJids`, `quotedSender` |
| Permission | `isOwner`, `isCreator`, `isAdmin`, `isAdmins`, `isBotAdmin`, `isBotAdmins`, `isBot` |
| Aksi | `reply(content, options)` |

### Flag plugin

| Flag | Efek |
| --- | --- |
| `ownerOnly` | Hanya owner |
| `groupOnly` | Hanya di grup |
| `adminOnly` | Hanya admin grup |
| `botAdminRequired` | Bot harus admin grup |
| `bypassSelf` | Tetap jalan saat mode `self` walau bukan owner |

Kalau butuh cek permission manual:

```js
import { isOwner, resolvePermissions } from '../../lib/state.js';
import { findParticipant, getGroupMetadata, digits } from '../../lib/groups.js';
```

### Mengirim pesan

```js
// ke chat saat ini
await reply('Halo!');

// ke chat lain
await client.message.send(chat, 'Halo dari bot');

// reaction
await client.message.send(chat, { type: 'reaction', emoji: 'OK', target: event });

// dokumen
await client.message.send(chat, {
  type: 'document',
  media: './file.pdf',
  fileName: 'file.pdf',
  caption: 'Ini dokumennya',
});
```

Contoh rich message lengkap ada di `plugins/general/ping.js`.

### Hot-reload

- Plugin di `plugins/` otomatis dimuat ulang.
- `settings.js` dan `handler.js` otomatis reload.
- Perubahan `index.js` dan `lib/` butuh restart manual (cache ESM).

## Command Bawaan

| Command | Alias | Fungsi |
| --- | --- | --- |
| `menu` | `help` | Daftar command per kategori |
| `owner` | — | Kontak owner |
| `ping` | `p` | Cek latency dan status bot |

## Kustomisasi

Beberapa titik yang biasa diubah saat recode:

- **Nama & branding** — `botName` di `settings.js`, lalu kotak info/footer di `index.js` (`displayInfo`, `displayFooter`).
- **Kode pairing** — `PAIRING_CUSTOM_CODE` di `index.js`.
- **Sesi** — `SESSION_ID` dan `SESSION_DIR` di `index.js`. Ganti `SESSION_ID` berarti sesi lama tidak terbaca dan harus pairing ulang.
- **Owner** — `staff` di `settings.js`, atau API `addOwner`, `removeOwner`, `listOwners` dari `lib/state.js`.
- **Fitur** — tambah/hapus file di `plugins/`. Kalau menghapus fitur, cek juga tombolnya di `plugins/general/menu.js`.

Sebelum push ke GitHub, jangan commit sesi dan data runtime. Tambahkan `.gitignore`:

```gitignore
node_modules/
session/
data/
tmp/
*.log
.env
```

## Troubleshooting

- **`npm install` gagal di `better-sqlite3`** — pakai Node LTS, atau install build tools sesuai OS.
- **Pairing gagal terus** — pastikan nomor `628xxx`/`08xxx`, koneksi stabil, jangan spam request.
- **Plugin tidak muncul** — cek `name` dan `run`, pastikan alias tidak bentrok, lihat error di terminal.
- **Bot tidak merespons di mode self** — pastikan nomor kamu ada di `staff` atau `data/owners.json`.
- **Perubahan core tidak terasa** — restart manual untuk `index.js`/`lib/`.

## Lisensi

MIT © 2026 Zora. Bebas dipakai dan dimodifikasi; sertakan kredit bila dipublikasikan ulang.

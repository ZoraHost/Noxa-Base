# Noxa Bot

Base bot WhatsApp pakai `zapo-js`. Semua command dibikin sebagai plugin di folder `plugins/`, jadi nambah atau hapus fitur cukup main di situ tanpa ngoprek inti bot. Sesi disimpan di SQLite, jadi sekali login gak perlu pairing ulang.

Beberapa hal yang sudah beres di dalamnya: login QR/pairing, hot reload plugin dan `settings.js`, permission owner/admin, mode public/self, dan log command yang rapi di terminal.

## Yang perlu disiapin

- Node.js 20.9.0 ke atas (paling aman pakai LTS 20 atau 22)
- npm
- Git (opsional, kalau mau clone)

`better-sqlite3` itu modul native. Kalau `npm install` gagal, biasanya karena Node terlalu baru atau belum ada build tools. Pakai Node LTS dulu.

## Cara install

### Windows

1. Install Node.js LTS dari https://nodejs.org
2. Install Git dari https://git-scm.com (kalau mau clone)
3. Buka CMD atau PowerShell, lalu:

```bash
git clone <url-repo-kamu>
cd noxa-base-bot
npm install
npm start
```

Kalau `better-sqlite3` error saat install, install **Visual Studio Build Tools** (pilih C++ build tools) dan Python, lalu ulangi `npm install`.

### macOS

Install Node lewat Homebrew:

```bash
brew install node
git clone <url-repo-kamu>
cd noxa-base-bot
npm install
npm start
```

Kalau build `better-sqlite3` gagal, jalankan `xcode-select --install` dulu.

### Linux

Debian/Ubuntu, pakai NodeSource biar versinya baru:

```bash
sudo apt update
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
git clone <url-repo-kamu>
cd noxa-base-bot
npm install
npm start
```

Untuk distro lain, install Node 20+ lewat package manager masing-masing (misal Arch: `sudo pacman -S nodejs npm`), sisanya sama.

### VPS

Caranya sama seperti Linux di atas. Bedanya, di VPS bot harus tetap jalan setelah terminal ditutup. Pilih salah satu:

Pakai `screen`:

```bash
sudo apt install -y screen
screen -S noxa
npm start
# tekan Ctrl+A lalu D untuk keluar tanpa mematikan bot
```

Pakai `pm2`:

```bash
sudo npm install -g pm2
pm2 start index.js --name noxa
pm2 save
pm2 startup
```

Cek log dengan `pm2 logs noxa`.

### Panel

Kalau pakai panel Pterodactyl atau sejenisnya:

1. Buat server dengan egg **Node.js** versi 20 ke atas.
2. Upload semua file project ke folder server (biasanya `/home/container`), bisa lewat File Manager atau ZIP.
3. Buka Console, jalankan `npm install`.
4. Set startup command ke `npm start` (atau `node index.js`).
5. Start server, lalu ikuti menu login di console.

Kalau panel tidak menyediakan tombol install, cukup jalankan `npm install` manual lewat console sebelum start.

## Login pertama

Saat belum ada sesi, bot nampilin menu:

```text
AUTENTIKASI
[1] QR Code
[2] Pairing Code
```

Pilih `1` buat scan QR, atau `2` lalu masukin nomor WhatsApp (boleh `628xxx` atau `08xxx`). Kode pairing-nya sudah dikunci di **`N9XABT52`**.

Di HP:

1. Buka WhatsApp
2. Masuk **Perangkat Tertaut**
3. Pilih **Tautkan Perangkat**
4. Pilih **Tautkan dengan nomor telepon**
5. Masukin kode yang muncul di terminal

Setelah berhasil, sesi tersimpan di `./session` dan run berikutnya langsung nyambung.

## Ubah settings.js biar jadi bot kamu

Ini bagian yang paling sering diedit. Buka `settings.js`, lalu sesuaikan:

```js
export default {
  botName: 'Noxa Bot',   // ganti nama bot kamu
  mode: 'public',        // 'self' kalau cuma mau owner yang bisa pakai
  scriptUrl: 'https://github.com/ZoraHost/Nova-Bot',

  prefixes: ['.', '!', '/', '#'],
  mainPrefix: '.',
  noPrefix: false,

  staff: [
    { number: '6282124186488', role: 'owner', label: 'Owner' }, // WAJIB ganti ke nomor kamu
  ],

  autoRead: false,

  reconnect: {
    maxAttempts: 10,
    baseDelayMs: 1000,
    maxDelayMs: 30000,
  },

  messages: {
    error: 'Terjadi kesalahan, coba lagi nanti.',
    ownerOnly: 'Fitur ini khusus owner.',
    groupOnly: 'Fitur ini khusus grup.',
    adminOnly: 'Fitur ini khusus admin grup.',
    botAdmin: 'Jadikan bot sebagai admin grup terlebih dahulu.',
    notFound: 'Command tidak ditemukan.',
  },

  logLevel: 'info',
  libraryLogLevel: 'error',
};
```

Yang paling penting buat bot pribadi:

- `botName` — nama bot. Logo terminal ambil kata pertama dari nama ini.
- `staff[0].number` — ganti ke nomor WhatsApp kamu, format `628...`. Kalau ini salah, bot gak akan ngenalin kamu sebagai owner.
- `mode` — `public` kalau mau semua orang bisa pakai, `self` kalau cuma owner.
- `prefixes` dan `mainPrefix` — sesuaikan prefix command kalau gak suka titik.
- `autoRead` — `true` kalau mau pesan otomatis dicentang biru.
- `messages` — teks balasan bawaan, bebas diganti.
- `scriptUrl` — link script/repo kamu, biasanya dipakai command menu atau owner.
- `logLevel` — biarin `info`. Ubah ke `debug` kalau lagi nyari error.
- `timeZone` — opsional. Kalau mau jam log beda, tambah `timeZone: 'Asia/Jakarta'`.

Ada beberapa yang sengaja gak ditaruh di `settings.js`, jadi gak bisa diubah sembarang orang:

- Kode pairing: `PAIRING_CUSTOM_CODE` di `index.js`
- Nama sesi dan folder sesi: `SESSION_ID` dan `SESSION_DIR` di `index.js`

## Bikin plugin

Taruh file baru di `plugins/<kategori>/`, nanti otomatis kebaca. Nama folder jadi kategori (huruf pertama kapital), tapi bisa diganti lewat `category`.

Contoh `plugins/general/halo.js`:

```js
export default {
  name: 'halo',
  aliases: ['hi'],
  description: 'Sapaan sederhana',
  run: async ({ reply, pushName, args }) => {
    const nama = args.length ? args.join(' ') : pushName;
    await reply(`Halo, ${nama}!`);
  },
};
```

Yang wajib cuma `name` dan `run`. Kalau salah satu gak ada, plugin dilewati dan muncul warning. Alias yang bentrok sama plugin lain juga otomatis dilewati.

Flag yang bisa dipakai:

```js
export default {
  name: 'kick',
  groupOnly: true,        // cuma di grup
  adminOnly: true,        // cuma admin grup
  botAdminRequired: true, // bot harus admin grup
  ownerOnly: false,       // cuma owner bot
  bypassSelf: false,      // tetap jalan saat mode self walau bukan owner
  run: async (ctx) => {},
};
```

Isi `context` yang diterima `run`:

| Field | Isi |
| --- | --- |
| `client` | Client zapo |
| `event`, `key`, `message` | Data pesan |
| `chat` | JID chat |
| `text`, `prefix`, `command`, `args` | Hasil parsing command |
| `sender`, `senderNumber`, `pushName` | Data pengirim |
| `isGroup`, `groupMetadata`, `participants` | Info grup |
| `mentionedJids`, `quotedSender` | Mention dan pesan yang di-reply |
| `isOwner`, `isCreator`, `isAdmin`, `isAdmins`, `isBotAdmin`, `isBotAdmins`, `isBot` | Permission |
| `reply(content, options)` | Kirim pesan ke chat sekarang |

Kalau butuh cek permission manual:

```js
import { isOwner, resolvePermissions } from '../../lib/state.js';
import { findParticipant, getGroupMetadata, digits } from '../../lib/groups.js';
```

Kirim pesan:

```js
await reply('Halo!');
await client.message.send(chat, 'Ke chat lain');

await client.message.send(chat, { type: 'reaction', emoji: '✅', target: event });

await client.message.send(chat, {
  type: 'document',
  media: './file.pdf',
  fileName: 'file.pdf',
  caption: 'Ini dokumennya',
});
```

Contoh rich message lengkap ada di `plugins/general/ping.js`.

Edit file plugin, `settings.js`, atau `handler.js` bakal ke-reload otomatis. Tapi kalau ngubah `index.js`, `lib/`, atau `scrape/`, harus restart manual karena cache ESM.

## Kalau mau recode jadi versi sendiri

Beberapa titik yang biasa diubah:

- Nama bot dan branding: `botName` di `settings.js`, lalu kotak info dan footer di `index.js` (`displayInfo`, `displayFooter`).
- Kode pairing: `PAIRING_CUSTOM_CODE` di `index.js`.
- Sesi: `SESSION_ID` dan `SESSION_DIR` di `index.js`. Kalau ganti `SESSION_ID` di bot yang sudah login, sesinya gak kebaca dan harus pairing lagi.
- Owner: `staff` di `settings.js`. Bisa juga lewat API `addOwner`, `removeOwner`, `listOwners` dari `lib/state.js`.
- Fitur: tambah file di `plugins/`, atau hapus file plugin kalau gak dipakai. Jangan lupa hapus tombolnya di `plugins/general/menu.js` kalau ada.

Alur pesan singkatnya:

```text
index.js -> handler.js -> lib/loader.js -> plugin.run(context)
```

Jadi `index.js` urus koneksi dan event, `handler.js` urus prefix, mode, dan permission, `loader.js` kumpulin command, plugin tinggal fokus ke logikanya.

Sebelum push ke GitHub, jangan commit sesi dan data runtime. Bikin `.gitignore`:

```gitignore
node_modules/
session/
data/
tmp/
*.log
.env
```

## Kalau ada masalah

- `npm install` gagal di `better-sqlite3`: pakai Node LTS, atau install build tools sesuai OS.
- Pairing gagal terus: pastikan nomor format `628xxx`/`08xxx`, koneksi stabil, jangan spam request. Tunggu sebentar lalu coba lagi.
- Plugin gak muncul: cek `name` dan `run`, pastikan alias gak bentrok, lihat error di terminal.
- Bot gak respon di mode self: pastikan nomor kamu sudah ada di `staff` atau `data/owners.json`.
- Perubahan di `index.js`/`lib/` gak kerasa: restart manual.

## Credits

Dibuat sama [Zora](https://github.com/ZoraHost). Silakan dipakai dan dimodifikasi buat kebutuhan sendiri. Kalau dipublish ulang, sertakan kredit penulis aslinya.

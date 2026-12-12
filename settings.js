//<================================================>//
/*
                 [ NOXA BASE ]
 
            < SCRIPT BASE BY ZORA >

         ┏⊱┈┈┈┈┈┈┈┈┈┈WARNING┈┈┈┈┈┈┈┈┈┈┈┈
         ╎☞ Script Ini Gratis! Bukan Untuk Di Jual 
         ╎☞ Recode/Reupload?                     
         ╎☞ Tag Me @ZoraHost                    
         ╚┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
*/
//<================================================>//

export default {

  // Nama bot
  botName: 'Noxa Bot',

 // Status bot
  mode: 'public',
  autoRead: false,

 // Prefix
  prefixes: ['.', '!', '/', '#'],
  mainPrefix: '.',
  noPrefix: false,

 // Owner
  staff: [
    { number: '6282124186488', role: 'owner', label: 'Owner' },
  ],

  reconnect: {
    maxAttempts: 10,
    baseDelayMs: 1000,
    maxDelayMs: 30000,
  },

 // Message Settings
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

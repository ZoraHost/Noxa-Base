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

import config from '../../settings.js';
import { listByCategory } from '../../lib/loader.js';
import { proto } from 'zapo-js';

function buildText() {
  const lines = [`*${config.botName}*`, '', `Mode : ${config.mode}`];

  for (const { category, features } of listByCategory()) {
    lines.push('', `> ${category}`);
    for (const { name } of features) lines.push(`${config.mainPrefix}${name}`);
  }

  return lines.join('\n');
}

export default {
  name: 'menu',
  aliases: ['help'],
  description: 'Daftar command',
  run: async ({ reply }) => {
    const text = buildText();

    try {
      await reply({
        buttonsMessage: {
          contentText: text,
          footerText: `${config.botName} • mode ${config.mode}`,
          headerType: proto.Message.ButtonsMessage.HeaderType.TEXT,
          text: 'MENU',
          buttons: [
            {
              buttonId: 'ping',
              buttonText: { displayText: 'Ping' },
              type: proto.Message.ButtonsMessage.Button.Type.RESPONSE,
            },
            {
              buttonId: 'owner',
              buttonText: { displayText: 'Owner' },
              type: proto.Message.ButtonsMessage.Button.Type.RESPONSE,
            },
          ],
        },
      });
    } catch {
      await reply(text);
    }
  },
};

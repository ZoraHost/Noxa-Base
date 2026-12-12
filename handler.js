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

import config from './settings.js';
import { logger } from './lib/logger.js';
import { colors } from './lib/colors.js';
import { getFeature } from './lib/loader.js';
import { getGroupMetadata, findParticipant, digits } from './lib/groups.js';
import { bareNumber, resolvePermissions } from './lib/state.js';

function unwrapMessage(message) {
  let current = message;
  while (
    current?.ephemeralMessage?.message ||
    current?.viewOnceMessage?.message ||
    current?.viewOnceMessageV2?.message ||
    current?.documentWithCaptionMessage?.message
  ) {
    current =
      current.ephemeralMessage?.message ??
      current.viewOnceMessage?.message ??
      current.viewOnceMessageV2?.message ??
      current.documentWithCaptionMessage?.message;
  }
  return current;
}

function extractText(message) {
  if (!message) return '';

  const buttonId =
    message.buttonsResponseMessage?.selectedButtonId ??
    message.templateButtonReplyMessage?.selectedId ??
    message.listResponseMessage?.singleSelectReply?.selectedRowId;
  if (buttonId) return `${config.mainPrefix}${buttonId}`;

  return (
    message.conversation ??
    message.extendedTextMessage?.text ??
    message.imageMessage?.caption ??
    message.videoMessage?.caption ??
    message.documentMessage?.caption ??
    ''
  );
}

function getContextInfo(message) {
  return (
    message?.extendedTextMessage?.contextInfo ??
    message?.imageMessage?.contextInfo ??
    message?.videoMessage?.contextInfo ??
    message?.documentMessage?.contextInfo ??
    message?.audioMessage?.contextInfo ??
    message?.stickerMessage?.contextInfo ??
    null
  );
}

const ANSI_PATTERN = /\x1b\[[0-9;]*m/g;

function visibleLength(text) {
  return [...String(text).replace(ANSI_PATTERN, '')].length;
}

function padVisible(text, width) {
  return `${text}${' '.repeat(Math.max(0, width - visibleLength(text)))}`;
}

function usageBox(title, lines, width = 52) {
  const inner = width;
  const left = Math.max(0, Math.floor((inner - visibleLength(title)) / 2));
  const right = Math.max(0, inner - left - visibleLength(title));
  const out = [
    colors.cyan(`╔${'═'.repeat(inner)}╗`),
    `${colors.cyan('║')}${' '.repeat(left)}${colors.bold(colors.cyan(title))}${' '.repeat(right)}${colors.cyan('║')}`,
    colors.cyan(`╟${'─'.repeat(inner)}╢`),
  ];

  for (const line of lines) {
    out.push(`${colors.cyan('║')} ${padVisible(line, inner - 2)} ${colors.cyan('║')}`);
  }

  out.push(colors.cyan(`╚${'═'.repeat(inner)}╝`));
  return out.join('\n');
}

function logUsage({
  feature,
  args,
  pushName,
  senderNumber,
  isGroup,
  groupMetadata,
  chat,
  isOwner: owner,
}) {
  const clip = (value, max = 42) => {
    const text = String(value ?? '');
    return text.length > max ? `${text.slice(0, max - 1)}…` : text;
  };
  const row = (label, value) => `${colors.gray(label.padEnd(5))} : ${value}`;
  const timeZone = config.timeZone ?? 'Asia/Jakarta';
  const now = new Date();
  const time = now.toLocaleTimeString('en-GB', {
    timeZone,
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  const zone =
    new Intl.DateTimeFormat('id-ID', { timeZone, timeZoneName: 'short' })
      .formatToParts(now)
      .find((part) => part.type === 'timeZoneName')?.value ?? timeZone;
  const label = String(config.botName ?? 'Noxa').trim().split(/\s+/)[0].toUpperCase() || 'NOXA';
  const where = isGroup
    ? String(groupMetadata?.subject ?? '').trim() || bareNumber(chat)
    : 'Pribadi';

  const lines = [
    row('Fitur', colors.bold(colors.white(clip(`${config.mainPrefix}${feature.name}`)))),
    row('User', colors.white(clip(pushName))),
    row('Nomor', colors.white(clip(senderNumber))),
    row('Chat', isGroup ? colors.yellow(clip(where)) : colors.green(clip(where))),
  ];

  if (args?.length) lines.push(row('Args', colors.white(clip(args.join(' ')))));
  if (owner) lines.push(row('Role', colors.green('owner')));

  console.log(usageBox(`${label} • ${time} ${zone}`, lines, 52));
}

export async function route(client, event) {
  const key = event?.key;
  const chat = key?.remoteJid;
  if (!chat || key.fromMe) return;
  if (chat === 'status@broadcast' || key.isNewsletter || chat.endsWith('@newsletter')) return;

  const message = unwrapMessage(event.message);
  const text = extractText(message).trim();
  if (!text) return;

  const prefix = config.prefixes.find((item) => text.startsWith(item));
  if (!prefix && !config.noPrefix) return;

  const body = (prefix ? text.slice(prefix.length) : text).trim();
  if (!body) return;

  const [name, ...args] = body.split(/\s+/);
  const feature = getFeature(name);
  if (!feature) return;

  const sender = key.participant || chat;
  const senderIds = [sender, key.participantAlt, key.remoteJidAlt].filter(Boolean);
  const isGroup = Boolean(key.isGroup);

  const contextInfo = getContextInfo(message);
  const mentionedJids = contextInfo?.mentionedJid ?? [];
  const quotedSender = contextInfo?.participant ?? null;

  let groupMetadata = null;
  let participants = [];
  if (isGroup) {
    try {
      groupMetadata = await getGroupMetadata(client, chat);
    } catch {}
    participants = groupMetadata?.participants ?? [];
  }

  const senderParticipant = isGroup
    ? findParticipant(participants, senderIds)
    : null;

  const ownerIds = [
    ...senderIds,
    senderParticipant?.jid,
    senderParticipant?.lid,
    senderParticipant?.phoneNumber,
  ].filter(Boolean);
  const perms = resolvePermissions({ participants, senderIds: ownerIds, isGroup });
  const owner = perms.owner;
  if (config.mode === 'self' && !owner && !feature.bypassSelf) return;

  if (config.autoRead) {
    await client.message.sendReceipt(event, { type: 'read' }).catch(() => {});
  }

  const senderNumber = digits(
    senderParticipant?.phoneNumber ??
      key.remoteJidAlt ??
      key.participantAlt ??
      sender,
  );
  const pushName = String(event.pushName ?? '').trim() || senderNumber;
  const isAdmin = perms.isAdmin;
  const isBotAdmin = perms.isBotAdmin;

  const reply = (content, options) => client.message.send(chat, content, options);

  if (feature.groupOnly && !isGroup) {
    await reply(config.messages.groupOnly).catch(() => {});
    return;
  }

  if (feature.adminOnly && (!isGroup || !isAdmin)) {
    await reply(config.messages.adminOnly).catch(() => {});
    return;
  }

  if (feature.botAdminRequired && (!isGroup || !isBotAdmin)) {
    await reply(config.messages.botAdmin).catch(() => {});
    return;
  }

  if (feature.ownerOnly && !owner) {
    await reply(config.messages.ownerOnly).catch(() => {});
    return;
  }

  logUsage({
    feature,
    args,
    pushName,
    senderNumber,
    isGroup,
    groupMetadata,
    chat,
    isOwner: owner,
  });

  const context = {
    client,
    event,
    key,
    chat,
    message,
    text,
    prefix,
    command: name,
    args,
    sender,
    senderNumber,
    isGroup,
    isOwner: owner,
    isCreator: perms.isCreator,
    isAdmin,
    isAdmins: perms.isAdmins,
    isBotAdmin,
    isBotAdmins: perms.isBotAdmins,
    isBot: perms.isBot,
    groupMetadata,
    participants,
    mentionedJids,
    quotedSender,
    pushName,
    reply,
  };

  try {
    await feature.run(context);
  } catch (error) {
    logger.error(`Feature ${feature.name} error: ${error?.message ?? error}`);
    await reply(config.messages.error).catch(() => {});
  }
}

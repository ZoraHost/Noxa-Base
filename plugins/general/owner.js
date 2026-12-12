import config from '../../settings.js';

export default {
  name: 'owner',
  description: 'Kontak owner',
  run: async ({ reply }) => {
    const owners = config.staff.filter((member) => member.role === 'owner');
    if (!owners.length) {
      await reply('Owner belum diatur.');
      return;
    }

    const lines = owners.map((member) => `${member.label ?? 'Owner'}: ${member.number}`);
    await reply(lines.join('\n'));
  },
};

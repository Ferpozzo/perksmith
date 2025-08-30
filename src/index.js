import dotenv from 'dotenv'
dotenv.config()

import { Client, GatewayIntentBits, Collection } from 'discord.js'
import fs from 'fs'
import path from 'path'
import { fileURLToPath, pathToFileURL } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
})

// coleção de comandos
client.commands = new Collection()

async function loadCommands() {
  const commandsPath = path.join(__dirname, 'commands')
  const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'))

  for (const file of commandFiles) {
    const filePath = path.join(commandsPath, file)
    const fileUrl = pathToFileURL(filePath).href

    // importa dinamicamente o comando
    const { default: command } = await import(fileUrl)
    if (!command?.name || !command?.execute) {
      console.warn(`⚠️ O comando em ${file} está faltando "name" ou "execute".`)
      continue
    }
    client.commands.set(command.name, command)
  }
}

// evento quando o bot loga
client.once('clientReady', () => {
  console.log(`✅ Bot logado como ${client.user.tag}`)
})

// evento para mensagens
client.on('messageCreate', async message => {
  if (!message.content.startsWith('/') || message.author.bot) return

  const args = message.content.slice(1).split(/ +/)
  const commandName = args.shift().toLowerCase()

  const command = client.commands.get(commandName)
  if (!command) return

  try {
    await command.execute(message, args)
  } catch (error) {
    console.error(error)
    message.reply('❌ Houve um erro ao executar o comando.')
  }
})

// inicializa
await loadCommands()
client.login(process.env.DISCORD_TOKEN)

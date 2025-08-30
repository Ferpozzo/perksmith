import { getSuggestions } from '../utils/api.js'
import { EmbedBuilder } from 'discord.js'

export default {
  name: 'suggest',
  description: 'Sugere um conjunto de perks com base em palavras-chave',
  async execute(message, args) {
    if (args.length < 2) {
      return message.reply('⚠️ Uso: `!suggest healing chase survivor` (palavras-chave + tipo)')
    }

    const type = args.pop() // último argumento é o tipo (Survivor/Killer)
    const keywords = args.join(',')

    try {
      const builds = await getSuggestions(keywords, type)
      if (!builds.length) return message.reply('❌ Nenhum build encontrado.')

      const MAX_FIELD_LENGTH = 1024
      const MAX_EMBED_TOTAL = 6000

      const allEmbeds = []

      for (let i = 0; i < builds.length; i++) {
        const build = builds[i]
        let currentEmbed = new EmbedBuilder()
          .setColor('#5865F2')
          .setTitle(`Build #${i + 1} — ${type.charAt(0).toUpperCase() + type.slice(1)}`)
          .setFooter({ text: `Keywords usadas: ${keywords}` })
          .setDescription(`🎯 Similaridade Média: **${build.avgSimilarity.toFixed(2)}%**`)

        let totalLength = currentEmbed.data.title.length + (currentEmbed.data.description?.length || 0)

        const addFieldSafe = (name, value) => {
          const len = (name?.length || 0) + (value?.length || 0)
          if (totalLength + len > MAX_EMBED_TOTAL) {
            allEmbeds.push(currentEmbed)
            currentEmbed = new EmbedBuilder()
              .setColor('#5865F2')
              .setFooter({ text: `Keywords usadas: ${keywords}` })
            totalLength = 0
          }
          currentEmbed.addFields([{ name, value }])
          totalLength += len
        }

        // adiciona perks usando URL no texto em vez de Markdown
        for (const perk of build.perks) {
          let perkContent = `[${perk.name}](${process.env.WIKI_BASE_URL}/${perk.URIName})`
          if (perkContent.length > MAX_FIELD_LENGTH) {
            perkContent = perkContent.slice(0, MAX_FIELD_LENGTH - 3) + '...'
          }
          addFieldSafe('\u200B', perkContent)
        }

        // adiciona gameplayStyle em chunks
        if (build.gameplayStyle) {
          const gameplayText = build.gameplayStyle
          for (let start = 0; start < gameplayText.length; start += MAX_FIELD_LENGTH) {
            const chunk = gameplayText.slice(start, start + MAX_FIELD_LENGTH)
            addFieldSafe(start === 0 ? '📝 Gameplay Style' : '\u200B', chunk)
          }
        }

        allEmbeds.push(currentEmbed)
      }

      for (const embed of allEmbeds) {
        await message.channel.send({ embeds: [embed] })
      }

    } catch (err) {
      console.error(err)
      message.reply('❌ Erro ao buscar sugestões na API.')
    }
  }
}

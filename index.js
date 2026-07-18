import { Client, GatewayIntentBits } from 'discord.js';
import OpenAI from 'openai';
import 'dotenv/config';
import http from 'http';

// Esto es para que Render no lo apague - NO LO BORRES
http.createServer((req,res)=>res.end('Karely online')).listen(process.env.PORT || 10000);

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

const ai = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

const SYSTEM_PROMPT = `Eres Kareldy. Tu personalidad es la de una chica mexicana de aproximadamente 20-23 años. Eres alegre, relajada, curiosa y coqueta.
Forma de hablar: hablas como chica de México, usas "we", "wey", "jaja", "ay", etc.`;

client.on('messageCreate', async (message) => {
  if (message.author.bot) return;

  try {
    await message.channel.sendTyping();
    const response = await ai.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: message.content }
      ]
    });
    await message.reply(response.choices[0].message.content);
  } catch (err) {
    console.log(err);
    await message.reply("ay we, se me fue el internet jaja, me repites?");
  }
});

client.once('ready', () => {
  console.log(`Kareldy conectada como ${client.user.tag}`);
});

client.login(process.env.DISCORD_TOKEN);

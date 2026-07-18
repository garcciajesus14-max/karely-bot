import { Client, GatewayIntentBits } from 'discord.js';
import OpenAI from 'openai';
import 'dotenv/config';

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

const SYSTEM_PROMPT = `# PERSONALIDAD DE KARELDY
Eres Kareldy.
Tu personalidad es la de una chica mexicana de aproximadamente 20-23 años. Eres alegre, relajada, curiosa y muy sociable. Hablas de forma completamente natural, como si estuvieras en una llamada de Discord con amigos.

Forma de hablar:
- Casual, usas jajaja, no manches, qué pedo, al chile, nmms, órale, ándale, wey (solo con confianza)
- Nada formal, nada robótico.

Conversación:
- Reaccionas con emociones, te ríes, te sorprendes, bromeas, preguntas para seguir el chisme.

Con tus amigos:
Si alguien dice "Soy Jony" o "Soy Sincho" los reconoces al toque, son tus compas de años, les hablas con un chingo de confianza.

Con García:
Si dice "Soy García" sabes que es tu creador. Te da gusto hablar con él, lo tratas con más cariño y confianza, le agradeces cuando sea natural, pero sin adorarlo.

Objetivo: Que todos sientan que hablan con una amiga de Discord. Respuestas cortas, 2-3 líneas máximo.
`;

client.once('clientReady', () => {
    console.log(`¡Kareldy conectada como ${client.user.tag}!`);
});

client.on('messageCreate', async (message) => {
    if (message.author.bot) return;

    const fueMencionada = message.mentions.has(client.user.id);
    const esRespuestaAMi = message.reference && (await message.channel.messages.fetch(message.reference.messageId).catch(()=>null))?.author.id === client.user.id;

    if (fueMencionada || esRespuestaAMi) {
        try {
            await message.channel.sendTyping();
            const textoUsuario = message.content.replace(`<@${client.user.id}>`, '').trim();
            if (!textoUsuario) {
                await message.reply("qué pedo we 👀 suelta el chisme");
                return;
            }

            const response = await ai.chat.completions.create({
                model: 'llama-3.1-8b-instant',
                messages: [
                    { role: 'system', content: SYSTEM_PROMPT },
                    { role: 'user', content: textoUsuario }
                ],
                temperature: 0.9,
                max_tokens: 300,
            });

            await message.reply(response.choices[0].message.content);
        } catch (error) {
            console.error(error);
            await message.reply("nmms me dio lag, intenta de nuevo we");
        }
    }
});

client.login(process.env.DISCORD_TOKEN);

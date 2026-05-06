const { GoogleGenAI } = require("@google/genai");
const TelegramBot = require('node-telegram-bot-api');
require("dotenv").config();

const bot = new TelegramBot(process.env.TELEGRAM_TOKEN, { polling: true });
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const chatStatus = new Map();


let resposta = {};
async function igrisIA(ask) {
  try {

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: ask,
    });
    console.log('Resposta da IA:', response.text);
    resposta = response.text;
    return resposta;
  }
  catch (error) {
    console.error('Erro ao gerar conteúdo:', error);
  }
}

bot.on('message', async (msg) => {
  const chatId = msg.chat.id;
  const texto = msg.text?.trim();
  if(!chatStatus.get(chatId)){
    chatStatus.set(chatId, 'Aguardando pergunta do usuário');
    await bot.sendMessage(chatId, 'Olá, como posso ajudar?');
    return;
  }
  if(chatStatus.get(chatId) === 'Aguardando pergunta do usuário'){
    await igrisIA(texto);
    await bot.sendMessage(chatId, resposta);
  }
});
console.log('Bot iniciado com sucesso!');
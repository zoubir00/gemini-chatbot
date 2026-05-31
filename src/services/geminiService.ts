import { GoogleGenerativeAI } from '@google/generative-ai';
import type { Message } from '../types';

const MODEL_NAME = 'gemini-2.0-flash';
export { MODEL_NAME };

export async function streamMessage(
  history: Message[],
  userMessage: string,
  onChunk: (chunk: string) => void
): Promise<void> {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY as string;

  if (!apiKey) {
    throw new Error(
      'Clé API Gemini manquante. Créez un fichier .env.local avec VITE_GEMINI_API_KEY=votre_clé'
    );
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: MODEL_NAME });

  const geminiHistory = history.map((msg) => ({
    role: msg.role,
    parts: [{ text: msg.content }],
  }));

  const chat = model.startChat({ history: geminiHistory });
  const result = await chat.sendMessageStream(userMessage);

  for await (const chunk of result.stream) {
    const text = chunk.text();
    if (text) onChunk(text);
  }
}

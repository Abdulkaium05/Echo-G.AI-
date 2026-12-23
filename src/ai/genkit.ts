// src/ai/genkit.ts
import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

const geminiApiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENAI_API_KEY;

if (!geminiApiKey) {
  console.error(
    "\n⚠️ ERROR: GEMINI_API_KEY is not set.\n" +
    "AI assistants will not function correctly.\n" +
    "Please ensure it is set in Settings > Secrets or your .env file.\n"
  );
}

export const ai = genkit({
  plugins: [
    googleAI({
      apiKey: geminiApiKey,
    }),
  ],
});

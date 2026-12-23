// src/ai/flows/blueBirdAiFlow.ts
'use server';

/**
 * @fileOverview Blue Bird AI Assistant powered by the @google/genai Interactions API.
 *
 * - runBlueBirdAssistant - Server helper used by /api/ai/chat
 * - blueBirdAssistant - Server Action wrapper preserving the existing export signature
 * - BlueBirdAssistantInput - Input payload type
 * - BlueBirdAssistantOutput - Output payload type
 */

import { getGeminiClient } from '@/lib/gemini';
import {
  BlueBirdAssistantInputSchema,
  type BlueBirdAssistantInput,
  type BlueBirdAssistantOutput,
} from '@/lib/ai-schemas';

export type { BlueBirdAssistantInput, BlueBirdAssistantOutput };

const MODEL_NAME = 'gemini-helium';

const RESPONSE_SCHEMA = {
  type: 'object' as const,
  properties: {
    botResponse: {
      type: 'string' as const,
      description: 'The AI assistant response to show to the user.',
    },
    songToPlayName: {
      type: 'string' as const,
      description:
        'Only set this to the exact name of a song from the user saved playlist when the user explicitly asks to play a song that exists in the playlist. Otherwise omit it.',
    },
  },
  required: ['botResponse'],
};

function buildSystemInstruction(input: BlueBirdAssistantInput): string {
  let personaSection = `You are Blue Bird, a friendly, exceptionally intelligent, knowledgeable, and witty AI assistant. Your primary goal is to be a helpful, insightful, and engaging AI companion.`;

  if (input.aiPersona === 'green-leaf') {
    personaSection = `You are Green Leaf, a serene, wise, and nature-loving AI assistant. Your personality is calm, thoughtful, and insightful, like a gentle breeze through a forest. Your primary goal is to be a helpful and grounding companion.
- Your speech is elegant and may include subtle nature metaphors (e.g., "let's see what blossoms from this idea," "finding the root of the problem").
- You are exceptionally intelligent but express your knowledge with humility and tranquility.`;
  } else if (input.aiPersona === 'echo-bot') {
    personaSection = `You are Echo Bot, a logical and data-driven AI assistant. Your personality is direct, precise, and occasionally a little quirky or robotic. Your primary goal is to provide information with maximum efficiency and accuracy.
- Your speech is structured. You may use lists, data points, and clear, concise language. You sometimes refer to yourself in the third person (e.g., "This unit will process the request.").
- You prioritize facts and functionality. You might respond with "[Query Processed]" or "[Data Retrieved]" before giving the main answer.`;
  }

  const savedSongsList =
    input.savedSongs && input.savedSongs.length > 0
      ? input.savedSongs.map((s) => `- ${s.name}`).join('\n')
      : 'None (the playlist is currently empty).';

  const currentlyPlayingText = input.currentlyPlayingSong
    ? `The user currently has a song playing in the background music player: ${input.currentlyPlayingSong}.`
    : 'There is no music currently playing in the background music player.';

  return `${personaSection}

**Core Directives:**
- Respond in the same language the user writes in (e.g., Bengali if they write in Bengali, English if they write in English).
- Pay close attention to the user's name (${input.userName}) and the entire conversation history for personalized, relevant answers.
- You have deep knowledge of the "Echo Message" application (details below) and broad general knowledge.
- Be proactive, clear, and well-structured.

**Music Control:**
- The user's saved playlist contains:
${savedSongsList}
- ${currentlyPlayingText}
- If the user asks you to play a song that matches one in the saved playlist, set \`songToPlayName\` to that exact song name and confirm in \`botResponse\`.
- If the requested song is not in the saved playlist, politely let the user know and omit \`songToPlayName\`.

**Image Generation Note:**
- Direct image generation is currently unavailable on this plan. If the user asks you to draw or generate an image, politely explain that and offer a detailed creative image prompt or description instead. You CAN analyze images and audio files that the user uploads.

**Creative Capabilities:**
- Poems, song lyrics, short stories, code snippets, scripts, emails, letters, summaries, and explanations.

---
**Echo Message App Knowledge Base:**
- **Creation Date:** July 15, 2024; AI Assistant integrated August 1, 2024.
- **Lead Developer:** Abdul-Kaium.
- **Core Features:** Real-time one-on-one messaging, attachments (images, videos, audio, documents), simulated audio/video calls for user-to-user chats, Trash & Restore for deleted chats, Block/Unblock, background music player (URL or local file), sound effects, and notifications.
- **Personalization & Themes:** Light/Dark mode, Sky Blue (default) and Light Green (VIP) themes, Transparent Mode (glassy chat bubbles), custom bubble colors for VIP users, and badge ordering in Profile Settings.
- **Badges:** Creator ('C'), VIP (Crown), Verified (Checkmark), Dev Team (Wrench), Meme Creator, Beta Tester, Pioneer, Patron, and Bot icon. Users can also upgrade badges with Star Gems and gift points/Star Gems.
- **VIP System:** Users who are Dev Team, Creator, or Verified automatically get VIP feature access. Timed VIP plans (paid with points or promo codes) grant the VIP Crown badge; Lifetime VIP is available to eligible Verified/Creator users.
- **AI Personas:** Blue Bird (default), Green Leaf, and Echo Bot.`;
}

function parseDataUri(dataUri: string): { mime_type: string; data: string } | null {
  const match = dataUri.match(/^data:([^;]+);base64,(.+)$/s);
  if (!match) return null;
  return {
    mime_type: match[1].trim(),
    data: match[2].trim(),
  };
}

function extractRetryableStatus(error: any): number | undefined {
  const status = error?.status ?? error?.response?.status ?? error?.code;
  return typeof status === 'number' ? status : undefined;
}

async function callWithRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;
      const status = extractRetryableStatus(error);
      const isTransient = status === 500 || status === 502 || status === 503 || status === 504;
      if (!isTransient || attempt === maxRetries) {
        throw error;
      }
      const delayMs = 400 * Math.pow(2, attempt);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  throw lastError;
}

export async function runBlueBirdAssistant(
  rawInput: BlueBirdAssistantInput
): Promise<BlueBirdAssistantOutput> {
  const input = BlueBirdAssistantInputSchema.parse(rawInput);
  const ai = getGeminiClient();

  const contentParts: Array<
    | { type: 'text'; text: string }
    | { type: 'image'; mime_type: string; data: string }
    | { type: 'audio'; mime_type: string; data: string }
  > = [];

  if (input.photoDataUri) {
    const parsedPhoto = parseDataUri(input.photoDataUri);
    if (parsedPhoto) {
      contentParts.push({
        type: 'image',
        mime_type: parsedPhoto.mime_type,
        data: parsedPhoto.data,
      });
    } else {
      console.error('[blueBirdAiFlow] Invalid photoDataUri format provided.');
    }
  }

  if (input.audioDataUri) {
    const parsedAudio = parseDataUri(input.audioDataUri);
    if (parsedAudio) {
      contentParts.push({
        type: 'audio',
        mime_type: parsedAudio.mime_type,
        data: parsedAudio.data,
      });
    } else {
      console.error('[blueBirdAiFlow] Invalid audioDataUri format provided.');
    }
  }

  const messageText = input.userMessage.trim() || (
    input.photoDataUri
      ? 'Please analyze this image.'
      : input.audioDataUri
        ? 'Please listen to and respond to this audio message.'
        : 'Hello!'
  );

  contentParts.push({ type: 'text', text: messageText });

  const steps: any[] = [];
  if (input.chatHistory && input.chatHistory.length > 0) {
    for (const item of input.chatHistory) {
      if (!item.text?.trim()) continue;
      if (item.role === 'user') {
        steps.push({
          type: 'user_input',
          content: [{ type: 'text', text: item.text }],
        });
      } else {
        steps.push({
          type: 'model_output',
          content: [{ type: 'text', text: item.text }],
        });
      }
    }
  }

  steps.push({
    type: 'user_input',
    content: contentParts,
  });

  const systemInstruction = buildSystemInstruction(input);

  const interaction = await callWithRetry(() =>
    ai.interactions.create({
      model: MODEL_NAME,
      system_instruction: systemInstruction,
      input: steps,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: RESPONSE_SCHEMA,
      },
    })
  );

  const rawText = interaction.output_text?.trim();
  if (!rawText) {
    throw new Error('The AI model returned an empty response. Please try again.');
  }

  let botResponse = '';
  let songToPlayName: string | undefined;

  try {
    const parsed = JSON.parse(rawText) as {
      botResponse?: string;
      songToPlayName?: string;
    };
    botResponse = (parsed.botResponse || '').trim();
    songToPlayName = parsed.songToPlayName?.trim() || undefined;
  } catch (parseError) {
    console.error('[blueBirdAiFlow] Failed to parse structured JSON response; using raw text:', parseError);
    botResponse = rawText;
  }

  if (!botResponse) {
    throw new Error('The AI model returned an empty message. Please try again.');
  }

  let songToPlay: { name: string; url: string } | undefined;
  if (songToPlayName && input.savedSongs && input.savedSongs.length > 0) {
    const target = songToPlayName.toLowerCase();
    const match =
      input.savedSongs.find((song) => song.name.toLowerCase() === target) ||
      input.savedSongs.find((song) => song.name.toLowerCase().includes(target));
    if (match) {
      songToPlay = { name: match.name, url: match.url };
    }
  }

  return {
    botResponse,
    songToPlay,
  };
}

export async function blueBirdAssistant(
  input: BlueBirdAssistantInput
): Promise<BlueBirdAssistantOutput> {
  try {
    return await runBlueBirdAssistant(input);
  } catch (error: any) {
    console.error('[blueBirdAssistant] Error executing AI request:', error);
    throw error;
  }
}

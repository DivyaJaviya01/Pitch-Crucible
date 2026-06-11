import path from 'path';
import dotenv from 'dotenv';
import Groq from 'groq-sdk';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { getPersonasForPayload } from './personas';
import { IdeaPayload, ChatMessage, PersonaRole } from '../types';

// Load .env from backend root
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const MODEL = 'llama-3.3-70b-versatile';

export async function runDebate(
  payload: IdeaPayload,
  onChunk: (event: string, data: any) => void
) {
  const geminiKey = process.env.GEMINI_API_KEY || '';
  const groqKey = process.env.GROQ_API_KEY || '';

  if (!geminiKey && !groqKey) {
    onChunk('error', { message: 'API key missing. Provide GEMINI_API_KEY or GROQ_API_KEY in backend/.env' });
    return;
  }

  const useGemini = !!geminiKey;
  const genAI = useGemini ? new GoogleGenerativeAI(geminiKey) : null;
  const groq = !useGemini ? new Groq({ apiKey: groqKey }) : null;

  const transcript: ChatMessage[] = [];
  const selected = payload.selectedPersonas;

  if (selected.length === 0) {
    onChunk('error', { message: 'No personas selected.' });
    return;
  }

  const PERSONAS = getPersonasForPayload(
    payload.category || 'GENERAL',
    payload.techStack || '',
    payload.targetAudience || ''
  );

  const formatHistory = () =>
    transcript
      .map(msg => `${PERSONAS[msg.role as PersonaRole]?.name || msg.sender} (${msg.role}):\n${msg.text}`)
      .join('\n\n');

  // Helper: stream one agent turn
  const runAgent = async (
    role: PersonaRole,
    roundId: string,
    userPrompt: string
  ) => {
    const persona = PERSONAS[role];
    onChunk('agent-start', { role, name: persona.name });

    try {
      let fullText = '';

      if (useGemini && genAI) {
        const model = genAI.getGenerativeModel({
          model: 'gemini-3.1-flash-lite',
          systemInstruction: persona.systemPrompt,
        });

        const result = await model.generateContentStream({
          contents: [
            { role: 'user', parts: [{ text: userPrompt }] }
          ],
          generationConfig: {
            maxOutputTokens: 512,
            temperature: 0.85,
          }
        });

        for await (const chunk of result.stream) {
          const text = chunk.text();
          if (text) {
            fullText += text;
            onChunk('agent-chunk', { role, text });
          }
        }
      } else if (groq) {
        const stream = await groq.chat.completions.create({
          model: MODEL,
          messages: [
            { role: 'system', content: persona.systemPrompt },
            { role: 'user', content: userPrompt }
          ],
          stream: true,
          max_tokens: 512,
          temperature: 0.85,
        });

        for await (const chunk of stream) {
          const text = chunk.choices[0]?.delta?.content || '';
          if (text) {
            fullText += text;
            onChunk('agent-chunk', { role, text });
          }
        }
      }

      const message: ChatMessage = {
        id: `${roundId}-${role}-${Date.now()}`,
        sender: persona.name,
        role,
        text: fullText,
        timestamp: Date.now(),
      };
      transcript.push(message);
      onChunk('agent-done', { role, message });
    } catch (err: any) {
      console.error(`Agent ${role} error:`, err);
      onChunk('error', { message: `Agent ${persona.name} failed: ${err.message}` });
      throw err; // bubble up to stop the debate
    }
  };

  const advisorsListText = selected
    .map(role => `- ${PERSONAS[role].name} (${role}): ${PERSONAS[role].roleDescription}`)
    .join('\n');

  const ideaContext = `
PROPOSAL TITLE: ${payload.title}
TARGET AUDIENCE: ${payload.targetAudience}
TECH STACK: ${payload.techStack}
DESCRIPTION: ${payload.description}

BOARDROOM MEMBERS PRESENT IN THIS DEBATE:
${advisorsListText}

INSTRUCTIONS:
- You must refer ONLY to the members listed above.
- Address others by their name (e.g. Alistair, Dave, Chloe, Marcus, etc.).
- Never reference or call upon any agent not in the list above.
- Speak in the first person as yourself. Do not pretend to be others.`.trim();

  // ── ROUND 1: Initial Critiques ──────────────────────────────────────────
  onChunk('info', { message: 'Round 1 — Initial critiques from each advisor...' });

  for (const role of selected) {
    const historyText = formatHistory();
    const prompt = `${ideaContext}

${historyText ? `DEBATE LOG SO FAR:\n${historyText}\n\n` : ''}TASK:
Give your initial, sharp assessment of this proposal from your perspective.
${historyText ? 'React to what the previous advisors said. Agree or disagree — but be specific.' : ''}
Limit to 2 tight paragraphs. Speak directly to the boardroom. No waffle.`;

    try {
      await runAgent(role, 'r1', prompt);
    } catch {
      return; // agent already sent error event
    }
  }

  // ── ROUND 2: Adversarial Rebuttals ─────────────────────────────────────
  onChunk('info', { message: 'Round 2 — Adversarial rebuttals...' });

  for (const role of selected) {
    const historyText = formatHistory();
    const prompt = `${ideaContext}

DEBATE LOG SO FAR:
${historyText}

TASK:
Respond to the other advisors. Call out their blind spots, defend your domain, and challenge their priorities.
Be sharp and specific. Max 2 paragraphs. No fluff.`;

    try {
      await runAgent(role, 'r2', prompt);
    } catch {
      return;
    }
  }

  // ── PHASE 3: Scorecard ─────────────────────────────────────────────────
  onChunk('info', { message: 'Synthesizing final Crucible Score...' });
  onChunk('report-start', {});

  const scorecardPrompt = `You are the neutral Boardroom Secretary. Read the full debate below and synthesize a final viability report.

PROPOSAL:
${ideaContext}

DEBATE TRANSCRIPT:
${formatHistory()}

Return ONLY a valid JSON object with this exact structure (no markdown, no explanation):
{
  "crucibleScore": <integer 1-100, overall viability, be harsh>,
  "marketViability": { "score": <int 1-100>, "critique": "<2-3 sentences>" },
  "technicalFeasibility": { "score": <int 1-100>, "critique": "<2-3 sentences>" },
  "userExperience": { "score": <int 1-100>, "critique": "<2-3 sentences>" },
  "securityRisk": { "score": <int 1-100, low score = high risk>, "critique": "<2-3 sentences>" },
  "keyBlindspots": ["<blindspot 1>", "<blindspot 2>", "<blindspot 3>"],
  "actionableMitigations": ["<action 1>", "<action 2>", "<action 3>"],
  "summary": "<3-4 sentence balanced verdict>"
}`;

  try {
    let raw = '{}';

    if (useGemini && genAI) {
      const model = genAI.getGenerativeModel({
        model: 'gemini-3.1-flash-lite',
        systemInstruction: 'You are a neutral analyst. Output only valid JSON.',
      });

      const response = await model.generateContent({
        contents: [
          { role: 'user', parts: [{ text: scorecardPrompt }] }
        ],
        generationConfig: {
          maxOutputTokens: 1024,
          temperature: 0.3,
          responseMimeType: 'application/json',
        }
      });
      raw = response.response.text();
    } else if (groq) {
      const response = await groq.chat.completions.create({
        model: MODEL,
        messages: [
          {
            role: 'system',
            content: 'You are a neutral analyst. Output only valid JSON. No markdown code fences.'
          },
          { role: 'user', content: scorecardPrompt }
        ],
        stream: false,
        max_tokens: 1024,
        temperature: 0.3,
        response_format: { type: 'json_object' },
      });
      raw = response.choices[0]?.message?.content || '{}';
    }

    const scorecard = JSON.parse(raw);
    onChunk('report-done', { scorecard });
  } catch (err: any) {
    console.error('Scorecard generation failed:', err);
    onChunk('error', { message: `Scorecard failed: ${err.message}` });
  }
}

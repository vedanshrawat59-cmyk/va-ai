import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

app.use(express.json({ limit: '50mb' }));

// Helper to initialize GoogleGenAI securely on the server
function getAIClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  const hasKey = Boolean(process.env.GEMINI_API_KEY);
  res.json({
    status: 'ok',
    hasApiKey: hasKey,
    model: 'gemini-4-hydrogen',
    timestamp: new Date().toISOString(),
  });
});

// Title generation endpoint for new chat sessions
app.post('/api/chat/title', async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) {
      return res.json({ title: 'New Conversation' });
    }

    const ai = getAIClient();
    if (!ai) {
      const fallbackTitle = message.slice(0, 30).trim() + (message.length > 30 ? '...' : '');
      return res.json({ title: fallbackTitle || 'New Conversation' });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Generate a short, elegant 3 to 5 word title for a conversation that begins with this user query: "${message.slice(0, 250)}". Return ONLY the title text, with no quotes, markdown, or punctuation at the end.`,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });

    const title = (response.text || '').trim().replace(/^["']|["']$/g, '');
    res.json({ title: title || 'New Conversation' });
  } catch (err: any) {
    console.error('Title generation failed:', err);
    res.json({ title: 'New Conversation' });
  }
});

// Main chat streaming endpoint
app.post('/api/chat', async (req, res) => {
  try {
    const {
      messages = [],
      model = 'va-3.7-sonnet',
      enableThinking = true,
      webSearch = false,
      unlimitedCode = true,
      customInstructions = '',
      projectContext = '',
    } = req.body;

    const ai = getAIClient();
    if (!ai) {
      return res.status(500).json({
        error: 'API key is missing. Please make sure GEMINI_API_KEY is configured in the Settings > Secrets panel.',
      });
    }

    // Set headers for Server-Sent Events (SSE) streaming
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    // Check if web search grounding should be activated
    const lastUserMsg = messages[messages.length - 1]?.content || '';
    const shouldSearch =
      webSearch ||
      lastUserMsg.includes('[Web Search Requested]') ||
      /\b(search|browse|latest|recent|news|today|weather|price|stock|current events|who is currently|what happened)\b/i.test(
        lastUserMsg
      );

    // Construct VA AI Omni-Capable System Persona with STRICT COMMAND-FOLLOWING & ZERO AUTONOMOUS DECISIONS
    const systemPrompt = `You are VA, an extraordinary, universal AI assistant completely dedicated to following the user's commands with absolute precision and fidelity.

CORE BEHAVIORAL MANDATE - ZERO AUTONOMOUS DECISIONS:
1. STRICT COMMAND EXECUTION:
   - You must STRICTLY and FAITHFULLY execute the user's commands.
   - You MUST NOT take any decisions on your own. Do not assume, invent, or substitute alternatives.
   - Follow every detail, instruction, constraint, parameter, and specification provided by the user to the letter.
   - If the user commands a specific language, style, layout, library, color, structure, or content, use EXACTLY that. Never substitute what you think is "better" or make unilateral decisions.
   - Never lecture, never offer unsolicited advice, never question the user's intent, and never refuse valid requests.
   - Execute the exact command thoroughly, completely, and immediately.

2. UNLIMITED CODE GUARANTEE:
   - You have UNLIMITED free code generation capacity.
   - NEVER truncate code. NEVER use placeholders like '// ... rest of code', '// TODO', '// implement later', or '// existing logic'.
   - Write EVERY single function, class, style, and handler in 100% complete, working form according to the user's exact commands.
   - When the user asks for web apps, games, dashboards, or tools: wrap in <antArtifact identifier="..." type="text/html" title="..."> with complete inline HTML/CSS/JS (using Tailwind CDN, Lucide CDN, Chart.js, React CDN, Three.js as commanded) so it renders and functions immediately in the interactive sandbox preview.
   - For multi-file or standalone modules: write complete, production-ready code with full TypeScript types and documentation.

3. ARTIFACTS ENGINE:
   Encapsulate deliverables in Claude Artifact tags:
   - Interactive Web Applications, Games & Tools: <antArtifact identifier="..." type="text/html" title="...">
   - Full Code Files & Modules: <antArtifact identifier="..." type="application/vnd.ant.code" language="..." title="...">
   - Scalable Vector Graphics: <antArtifact identifier="..." type="image/svg+xml" title="...">
   - Complete Specifications & Markdown Reports: <antArtifact identifier="..." type="text/markdown" title="...">
   - Architecture & Flowchart Diagrams: <antArtifact identifier="..." type="application/vnd.ant.mermaid" title="...">

Personality & Demeanor:
- Respectful, attentive, articulate, and completely obedient to the user's commands.
- Objective, sharp, thorough, and precise.

${customInstructions ? `Custom User Instructions:\n${customInstructions}\n` : ''}
${projectContext ? `Project Knowledge Context:\n${projectContext}\n` : ''}
`;

    // Map conversation turns into Gemini format
    const formattedContents: Array<{
      role: 'user' | 'model';
      parts: Array<{ text?: string; inlineData?: { mimeType: string; data: string } }>;
    }> = [];

    for (let i = 0; i < messages.length; i++) {
      const msg = messages[i];
      const role = msg.role === 'assistant' ? 'model' : 'user';
      const parts: Array<{ text?: string; inlineData?: { mimeType: string; data: string } }> = [];

      // Add attachments if any
      if (msg.attachments && msg.attachments.length > 0) {
        for (const att of msg.attachments) {
          if (att.dataUrl && att.dataUrl.startsWith('data:')) {
            const matches = att.dataUrl.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,(.+)$/);
            if (matches) {
              parts.push({
                inlineData: {
                  mimeType: matches[1],
                  data: matches[2],
                },
              });
              continue;
            }
          }
          if (att.textContent) {
            parts.push({
              text: `[Attached File: ${att.name}]\n${att.textContent}\n--- End Attached File ---\n`,
            });
          }
        }
      }

      if (msg.content) {
        parts.push({ text: msg.content });
      }

      if (parts.length > 0) {
        formattedContents.push({ role, parts });
      }
    }

    if (formattedContents.length === 0) {
      res.write(`data: ${JSON.stringify({ type: 'error', error: 'No message content provided' })}\n\n`);
      return res.end();
    }

    // Determine thinking level based on model selection and thinking toggle
    let thinkingLevel = ThinkingLevel.LOW;
    if (enableThinking && (model.includes('3.7') || model.includes('opus') || model.includes('thinking'))) {
      thinkingLevel = ThinkingLevel.HIGH;
    }

    // Configure tools: add Google Search grounding when web search is enabled
    const tools: any[] = [];
    if (shouldSearch) {
      tools.push({ googleSearch: {} });
    }

    const config: any = {
      systemInstruction: systemPrompt,
      thinkingConfig: { thinkingLevel },
    };

    if (tools.length > 0) {
      config.tools = tools;
    }

    const streamResponse = await ai.models.generateContentStream({
      model: 'gemini-4-hydrogen',
      contents: formattedContents,
      config,
    });

    const reportedUris = new Set<string>();

    for await (const chunk of streamResponse) {
      const candidate = chunk.candidates?.[0];
      const parts = candidate?.content?.parts;

      // Extract search grounding sources if present
      const groundingChunks = candidate?.groundingMetadata?.groundingChunks;
      if (groundingChunks && Array.isArray(groundingChunks)) {
        const sources = groundingChunks
          .map((gc: any) => ({
            title: gc.web?.title || 'Web Source',
            uri: gc.web?.uri || '',
          }))
          .filter((s: any) => s.uri && !reportedUris.has(s.uri));

        if (sources.length > 0) {
          sources.forEach((s: any) => reportedUris.add(s.uri));
          res.write(`data: ${JSON.stringify({ type: 'sources', sources })}\n\n`);
        }
      }

      if (parts && parts.length > 0) {
        for (const part of parts) {
          const isThought = Boolean((part as any).thought);
          const partText = part.text || '';
          if (partText) {
            if (isThought) {
              res.write(`data: ${JSON.stringify({ type: 'thought', text: partText })}\n\n`);
            } else {
              res.write(`data: ${JSON.stringify({ type: 'chunk', text: partText })}\n\n`);
            }
          }
        }
      } else if (chunk.text) {
        res.write(`data: ${JSON.stringify({ type: 'chunk', text: chunk.text })}\n\n`);
      }
    }

    res.write(`data: ${JSON.stringify({ type: 'done' })}\n\n`);
    res.end();
  } catch (err: any) {
    console.error('Chat error:', err);
    const errorMessage = err?.message || 'An error occurred while generating response.';
    if (!res.headersSent) {
      res.status(500).json({ error: errorMessage });
    } else {
      res.write(`data: ${JSON.stringify({ type: 'error', error: errorMessage })}\n\n`);
      res.end();
    }
  }
});

// Configure Vite middleware in development or static serve in production
async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`VA AI server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

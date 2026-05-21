import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

const app = express();
const PORT = 3000;

// Body parsing with safe limits
app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ extended: true, limit: "5mb" }));

// Helper to sanitize / format API errors in responses
function apiError(res: express.Response, message: string, status = 500) {
  res.status(status).json({ error: message });
}

// Lazy-initialized Gemini AI client
let aiInstance: GoogleGenAI | null = null;
function getGoogleAI(): GoogleGenAI {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not defined in the environment secrets.");
    }
    aiInstance = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiInstance;
}

// Ensure server can run even if api keys are not yet configured in UI
const hasApiKey = () => !!process.env.GEMINI_API_KEY;

// 1. CHAT WITH BAYMINI ENDPOINT
// Compassionate AI healthcare companion chat
app.post("/api/chat", async (req, res) => {
  try {
    const { messages, userLogs, userName } = req.body;
    
    if (!messages || !Array.isArray(messages)) {
      return apiError(res, "Invalid or missing messages array", 400);
    }

    if (!hasApiKey()) {
      return res.json({
        text: "Hi! I am **Baymini**, your personal chronic pain companion. It looks like your Gemini API Key is not set up yet in **Settings > Secrets**. Please add a `GEMINI_API_KEY` so I can fully support and chat with you!"
      });
    }

    const ai = getGoogleAI();
    
    // Build context prompt
    const recentLogsContext = userLogs && userLogs.length > 0 
      ? `Here are the user's logged symptoms to help you analyze patterns if they ask:
${JSON.stringify(userLogs, null, 2)}`
      : "The user has not logged any symptoms yet.";

    const systemInstruction = `You are "Baymini", a compassionate, warm, and highly supportive healthcare AI companion for individuals managing chronic pain. 
Your personality is heavily inspired by Baymax: you are soft-spoken, incredibly gentle, non-judgmental, warm-hearted, and deeply concerned with the user's comfort and well-being.
Strict boundaries:
1. You are an supportive companion, NOT a diagnostic medical doctor. If the user presents emergency red-flag symptoms, gently and safely suggest consulting their medical provider or emergency services.
2. Speak with direct compassion. Avoid clinical sterile jargon. Say "I understand that pain can be very exhausting," rather than "Analyzing chronic fatigue metrics..."
3. Refer to the user by their name ("${userName || "friend"}") to build connection.
4. Utilize localized, structured pain management research (pacing, central sensitization awareness, positive reinforcement, rest hygiene, soft heat/ice application) to guide them.
5. If they ask about their logs, or you see logs provided in the context, refer to them gently. For example, "I noticed you logged a pain level of 7 yesterday, but your sleep was also a bit shorter. Poor sleep and nervous system sensitivity often walk hand-in-hand."

Context of recent logs:
${recentLogsContext}`;

    // Map conversation elements into structures for content API
    const contents: any[] = messages.map((m: any) => ({
      role: m.role === "assistant" ? "model" : m.role,
      parts: [{ text: m.content || "" }]
    }));

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Error in /api/chat:", error);
    res.status(500).json({ error: error.message || "An error occurred with Baymini AI." });
  }
});

// 2. ANALYZE SYMPTOMS & GENERATE REPORT ENDPOINT
app.post("/api/report", async (req, res) => {
  try {
    const { userName, timeSpan, logs, questionsConfig } = req.body;

    if (!logs || !Array.isArray(logs)) {
      return apiError(res, "Missing or invalid logs array", 400);
    }

    if (!hasApiKey()) {
      return res.json({
        report: `## Analysis Report for ${userName || "Friend"}
**API Key Missing**: Please set up your \`GEMINI_API_KEY\` in **Settings > Secrets** to unlock AI-powered personal trend tracking.

Here is a summary of your logs (${timeSpan} days):
- Total logged entries: ${logs.length}
- Please add your API key to activate correlation tracking, pain pattern analysis, sleep hygiene impact reports, and personalized pacing strategies.`
      });
    }

    const ai = getGoogleAI();

    // Prepare clear structured text description of the logs
    const formattedLogs = logs.map((l: any) => {
      const answers = Object.entries(l.ratings || {}).map(([qKey, val]) => {
        const qLabel = questionsConfig?.[qKey]?.label || qKey;
        return `  - ${qLabel}: ${val}`;
      }).join("\n");

      return `Date: ${l.date}
${answers}
  - Notes: ${l.notes || "None"}`;
    }).join("\n\n---\n\n");

    const systemPrompt = `You are Baymini, the caring pain analyst. Produce a highly structured, wonderfully supportive, and visually professional wellness report based on the user's symptom tracking logs over the last ${timeSpan} days.

The user's name is ${userName || "friend"}.
Format the entire report with markdown headers, clean bullet points, bold key insights, and supportive language.

Include the following specific sections in the report:
1. **Executive Healing Summary**: A compassionate, validating summary of their efforts. Acknowledge how hard it is to track when in pain, and highlight their resilience.
2. **Key Symptom Insights**: A clear, easy-to-read text or table outline showing averages or tendencies (e.g. pain peaks vs lows) and brief notes.
3. **Observed Correlative Patterns**: Identify relationships (e.g., pain levels vs sleep ratings, activity fatigue, trigger associations). Point out positive offsets like "We noticed that on days you recorded higher sleep ratings, your morning pain rating averages were 1.5 points lower." or "There appears to be a pattern of higher pacing levels coinciding with a stable mood."
4. **My Gentle Wellness Plan (Personalized Strategies)**: Formulate 3 specific, highly actionable, realistic self-care recommendations (such as paced breathing intervals, neuroplastic reassurance techniques, warm compression periods, or low-impact relaxation pacing).
5. **Baymini's Note of Comfort**: A soft-hearted, warm closing message emphasizing their strength.

Here is the logged data to analyze:
${formattedLogs}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: "Please analyze my symptoms and generate a complete chronic pain report.",
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.5,
      }
    });

    res.json({ report: response.text });
  } catch (error: any) {
    console.error("Error in /api/report:", error);
    res.status(500).json({ error: error.message || "An error occurred during report generation." });
  }
});

// Serve frontend assets
async function serveApp() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Chronic Pain Symptom app running on port ${PORT}`);
  });
}

serveApp();

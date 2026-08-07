import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "5mb" }));

// Server-side Gemini AI setup
const getGenAI = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

// API Endpoint: Health Check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// API Endpoint: Smart Auto-Scheduler AI Assistant
app.post("/api/ai/auto-schedule", async (req, res) => {
  try {
    const ai = getGenAI();
    const { date, dayOfWeek, lockedRoutines, collegeClasses, customTasks, studyTargets, userPreferences } = req.body;

    if (!ai) {
      // Return a graceful response if API key isn't provided yet
      return res.status(200).json({
        success: false,
        message: "Gemini API key not configured yet. Fallback to rule-based algorithm.",
      });
    }

    const prompt = `You are an elite productivity planner and auto-scheduling assistant for a dedicated UPSC Aspirant and College Student.
Context:
- Date: ${date} (${dayOfWeek})
- Locked Daily Routines (CANNOT be moved or overlapped): ${JSON.stringify(lockedRoutines)}
- College Classes (Fixed timetable): ${JSON.stringify(collegeClasses)}
- Existing Custom Tasks / To-Dos: ${JSON.stringify(customTasks || [])}
- Target Study Hours for today (${dayOfWeek}):
  * UPSC Study: ${studyTargets.upscHours} hours
  * College Study: ${studyTargets.collegeHours} hours
  * Newspaper & Current Affairs: ${studyTargets.newspaperMinutes} minutes
  * Revision: ${studyTargets.revisionMinutes} minutes
  * Weekly Planning/Reflection (if Sunday): ${studyTargets.weeklyPlanningMinutes || 0} minutes
- User Preferences: ${JSON.stringify(userPreferences || { morningPreference: "UPSC focus in morning", pomodoroBreakMinutes: 10 })}

RULES FOR SCHEDULING:
1. NEVER overlap any activities. All time ranges must be strictly sequential (e.g. 09:00 - 10:30, 10:30 - 10:40 break, etc.).
2. Respect ALL locked routines and college classes exactly at their fixed start and end times.
3. Automatically fill the remaining free time slots in the day with:
   - UPSC Study sessions (split into 60-90 min focus blocks)
   - College Study sessions (split into 45-60 min blocks)
   - Newspaper & Current Affairs (30 min slot, ideally morning or post-walk)
   - Revision session (30-60 min slot, ideally evening before dinner)
   - Short 10-15 minute restorative breaks after study sessions > 75 minutes.
4. Total allocated study hours must meet or come as close as possible to the daily targets.
5. Provide a JSON array of scheduled items with keys:
   - title: string
   - type: "routine" | "college_class" | "upsc_study" | "college_study" | "newspaper" | "revision" | "break" | "custom"
   - startTime: "HH:MM" (24h format, e.g. "05:45")
   - endTime: "HH:MM" (24h format, e.g. "07:30")
   - isLocked: boolean (true for routines/classes, false for study/breaks)
   - notes?: string (optional helpful detail like topic or focus area)

Respond strictly in valid JSON format matching this schema:
{
  "schedule": [
    { "title": "Morning Walk 🚶", "type": "routine", "startTime": "05:45", "endTime": "07:30", "isLocked": true },
    ...
  ],
  "reasoning": "Brief 2-sentence explanation of why this layout optimizes deep focus and target achievement."
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.2,
      },
    });

    const jsonText = response.text || "{}";
    const data = JSON.parse(jsonText);
    return res.json({ success: true, ...data });
  } catch (error: any) {
    console.error("Error in AI auto-schedule:", error);
    return res.status(500).json({ success: false, error: error.message });
  }
});

// API Endpoint: Intelligent Rescheduler / Rebalance
app.post("/api/ai/rebalance", async (req, res) => {
  try {
    const ai = getGenAI();
    const { currentTime, currentSchedule, movedTask, reason } = req.body;

    if (!ai) {
      return res.status(200).json({ success: false, message: "No API key." });
    }

    const prompt = `The user moved or delayed an activity in their daily schedule.
- Current Time: ${currentTime}
- Task Moved/Updated: ${JSON.stringify(movedTask)}
- Reason / Note: ${reason || "User manually adjusted time"}
- Existing Daily Schedule: ${JSON.stringify(currentSchedule)}

Reorganize ONLY the remaining activities from ${currentTime} onwards to avoid any time overlaps, while strictly preserving locked routines and college classes. Maintain maximum possible UPSC & College study time.

Return JSON format:
{
  "updatedSchedule": [ Array of all items with recalculated startTime and endTime ],
  "explanation": "Short 1-2 sentence summary of what changed and how conflicts were resolved."
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.2,
      },
    });

    const data = JSON.parse(response.text || "{}");
    return res.json({ success: true, ...data });
  } catch (error: any) {
    console.error("Error in AI rebalance:", error);
    return res.status(500).json({ success: false, error: error.message });
  }
});

// API Endpoint: AI UPSC & College Mentor Advice
app.post("/api/ai/coaching", async (req, res) => {
  try {
    const ai = getGenAI();
    const { userQuery, upsProgress, collegeProgress, recentHours } = req.body;

    if (!ai) {
      return res.status(200).json({ success: false, message: "No API key." });
    }

    const prompt = `You are a world-class mentor for UPSC Civil Services Exam preparation and College academic excellence.
User Question: "${userQuery}"
Context:
- UPSC Progress: ${JSON.stringify(upsProgress || {})}
- College Progress: ${JSON.stringify(collegeProgress || {})}
- Recent Daily Hours Logged: ${JSON.stringify(recentHours || [])}

Provide crisp, highly practical, motivating, and actionable advice formatted in Markdown with bullet points, study techniques (like Active Recall, Active Concept Mapping, Answer Writing), and time management tips. Keep it encouraging and structured.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        temperature: 0.7,
      },
    });

    return res.json({ success: true, advice: response.text });
  } catch (error: any) {
    console.error("Error in AI coaching:", error);
    return res.status(500).json({ success: false, error: error.message });
  }
});

// API Endpoint: AI Night Reflection & Daily Recap Generator
app.post("/api/ai/recap", async (req, res) => {
  try {
    const ai = getGenAI();
    const { completedTasks, totalStudyMinutes, gratitudeNotes, dayRating } = req.body;

    if (!ai) {
      return res.status(200).json({ success: false, message: "No API key." });
    }

    const prompt = `Create a warm, serene, Apple/Notion-style Night Reflection Recap for a hardworking student.
- Completed Tasks (${completedTasks.length}): ${completedTasks.map((t: any) => t.title).join(", ")}
- Total Study Hours Logged: ${(totalStudyMinutes / 60).toFixed(1)} hours
- User Gratitude Notes: "${gratitudeNotes || "Grateful for a disciplined day."}"
- Self Day Rating: ${dayRating}/5 stars

Generate a brief 3-bullet personalized summary praising their effort, highlighting key wins, and offering a peaceful bedtime thought for restorative sleep.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        temperature: 0.6,
      },
    });

    return res.json({ success: true, recap: response.text });
  } catch (error: any) {
    console.error("Error in AI recap:", error);
    return res.status(500).json({ success: false, error: error.message });
  }
});

// Start Express Server with Vite integration
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 Smart Scheduler Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

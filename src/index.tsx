import { Hono, type Context } from "hono";
import { serve } from "@hono/node-server";
import { serveStatic } from "@hono/node-server/serve-static";
import NotFoundLayout from "./layouts/NotFoundLayout.tsx";
import { Home } from "./pages/Home.tsx";
import {
  GoogleGenAI,
  createUserContent,
  createPartFromUri,
} from "@google/genai";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { Buffer } from "node:buffer";
import { config } from "dotenv";

config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));


const site = new Hono();

// Home page
site.get("/", (c: Context) => c.html(<Home />));

// API endpoint for audio transcription
site.post("/api/transcribe", async (c: Context) => {
  try {
    const body = await c.req.parseBody();
    const audioFile = body.audio as File;
    
    if (!audioFile) {
      return c.json({ error: "No audio file provided" }, 400);
    }

    // Create temporary file to save the audio
    const tempDir = path.join(__dirname, "../temp");
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }
    
    const tempFilePath = path.join(tempDir, `audio_${Date.now()}.webm`);
    const buffer = await audioFile.arrayBuffer();
    fs.writeFileSync(tempFilePath, Buffer.from(buffer));

    // Initialize Google GenAI
    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY
    });
    
    // Upload the audio file to Gemini
    const myfile = await ai.files.upload({
      file: tempFilePath,
      config: { mimeType: audioFile.type || "audio/webm" },
    });

    // Generate transcription
    const result = await ai.models.generateContent({
      model: "gemini-2.0-flash-exp",
      contents: createUserContent([
        createPartFromUri(myfile.uri, myfile.mimeType),
        `Generate a clean transcript of the speech with the following requirements:
        
1. Add proper punctuation (periods, commas, question marks, etc.)
2. Remove filler words such as: um, uh, like, you know, well, so, basically, actually, literally, kind of, sort of
3. Remove false starts and repeated words
4. Capitalize the first word of sentences and proper nouns
5. Format the text into readable sentences and paragraphs where appropriate
6. Maintain the original meaning and intent of the speech
7. Return only the cleaned transcript text without any additional formatting, explanations, or metadata

The transcript should read naturally as if it were written text, not spoken word.`,
      ]),
    });

    // Clean up temporary file
    fs.unlinkSync(tempFilePath);

    return c.json({ transcript: result.text || "No transcript generated" });
  } catch (error) {
    console.error("Transcription error:", error);
    return c.json({ error: "Failed to transcribe audio" }, 500);
  }
});

// Enter additional routes here

// Serve static files
// The location of this is important. It should be the last route you define.
site.get("*", serveStatic({ root: "./static" }));

// 404 Handler
site.notFound((c: Context) => c.html(<NotFoundLayout />));

const port = 8080;
console.log(`Server is running on http://localhost:${port}`);

serve({
  fetch: site.fetch,
  port,
});


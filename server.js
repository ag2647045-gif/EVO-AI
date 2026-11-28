import express from "express";
import OpenAI from "openai";
import rateLimit from "express-rate-limit";

const app = express();
app.use(express.json({ limit: "1mb" }));
app.use(express.static("public"));
app.use("/api/", rateLimit({ windowMs: 60_000, limit: 20 }));

app.post("/api/chat", async (req, res) => {
  try {
    const message = String(req.body?.message || "").trim();
    if (!message) return res.status(400).json({ error: "Message khaali hai." });
    if (message.length > 4000) return res.status(400).json({ error: "Message bahut lamba hai." });
    if (!process.env.OPENAI_API_KEY) {
      return res.status(503).json({ error: "Server par OPENAI_API_KEY set nahi hai." });
    }

    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-5.5",
      instructions: "You are EVO, a helpful mobile AI assistant. Reply naturally and clearly. Reply in Hindi when the user writes Hindi, and in English when they write English. Never claim you performed actions on the user's phone unless a real tool did it.",
      input: message,
      max_output_tokens: 700
    });
    res.json({ reply: response.output_text || "Maaf kijiye, abhi jawab nahi mil paya." });
  } catch (err) {
    console.error("EVO API error:", err?.message || err);
    res.status(500).json({ error: "AI se jawab nahi mil saka. Server settings aur API billing check karein." });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`EVO server listening on ${port}`));
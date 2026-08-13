const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());

// Console check to verify key is loading from .env
console.log("🔍 Loaded Key Check:", process.env.GROQ_API_KEY ? `${process.env.GROQ_API_KEY.substring(0, 7)}...` : "❌ NO KEY FOUND!");

app.post('/api/chat', async (req, res) => {
    try {
        const { userText } = req.body;

        if (!userText) {
            return res.status(400).json({ error: "Message content is required" });
        }

        const apiKey = process.env.GROQ_API_KEY ? process.env.GROQ_API_KEY.trim() : "";

        if (!apiKey || !apiKey.startsWith("gsk_")) {
            console.error("❌ Invalid API Key format in .env file!");
            return res.status(401).json({ error: "API key missing or invalid format in backend .env" });
        }

        const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${apiKey}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                model: "llama-3.3-70b-versatile",
                messages: [
                    {
                        role: "system",
                        content: "You are a concise, helpful Crypto Assistant integrated into a real-time crypto dashboard. Answer crypto market, price, or blockchain-related queries clearly."
                    },
                    {
                        role: "user",
                        content: userText
                    }
                ],
                temperature: 0.7
            })
        });

        const data = await response.json();

        if (!response.ok) {
            console.error("❌ Groq API Error Response:", data);
            return res.status(response.status).json(data);
        }

        res.json(data);

    } catch (error) {
        console.error("Backend Proxy Internal Error:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`✅ Secure Backend Proxy running on http://localhost:${PORT}`);
});
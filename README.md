# NexusAI Chatbot 🤖
**Gemini + OpenAI powered · Pure HTML/CSS/JS · No backend needed**

---

## 🚀 Features
| Feature | Details |
|---|---|
| 🔀 Dual Provider | Switch between Google Gemini & OpenAI GPT |
| 💬 Multi-turn Chat | Full conversation memory |
| 🔄 Regenerate | Regenerate any AI response |
| 🎙️ Voice Input | Speech-to-text (Chrome/Edge) |
| 💾 Chat History | Sessions saved in browser |
| 📤 Export Chat | Download conversation as .txt |
| 🌙 Dark/Light Theme | Toggle anytime |
| ⚙️ Settings Panel | API key, model, temperature, system prompt |
| 📱 Responsive | Works on mobile & desktop |

---

## 📁 File Structure
```
nexus-chatbot/
├── index.html        ← Open this in browser
├── css/
│   └── style.css     ← All styles
├── js/
│   └── app.js        ← All logic
└── README.md
```

---

## ⚙️ Setup (2 minutes)

### Step 1 — Open the app
Just open `index.html` in Chrome, Edge, or Firefox. No install needed.

### Step 2 — Get a FREE API Key

#### Option A: Google Gemini (Recommended — FREE)
1. Go to → https://aistudio.google.com/app/apikey
2. Click **Create API Key**
3. Copy the key (starts with `AIza...`)

#### Option B: OpenAI
1. Go to → https://platform.openai.com/api-keys
2. Click **Create new secret key**
3. Copy the key (starts with `sk-...`)

### Step 3 — Add key in app
1. Open the app
2. Click **⚙️ Settings** in the sidebar
3. Paste your key in the correct tab
4. Click **💾 Save Settings**
5. Start chatting! 🎉

---

## 🛠️ Customization

### Change default model
In `js/app.js`, find `state.settings` and update `geminiModel` or `openaiModel`.

### Change system prompt
In Settings panel → General tab → System Prompt

### Change colors/theme
Edit CSS variables at top of `css/style.css` under `:root { ... }`

---

## 🌐 Supported Models

### Gemini
- `gemini-2.0-flash` ⭐ Fast & free
- `gemini-1.5-flash`
- `gemini-1.5-pro`

### OpenAI
- `gpt-4o-mini` ⭐ Cheapest
- `gpt-4o`
- `gpt-3.5-turbo`

---

## 📄 License
MIT — Free to use, modify, and share.

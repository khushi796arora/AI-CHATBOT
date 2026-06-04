// ============================================================
//  NexusAI — Gemini + OpenAI Chatbot
//  Pure HTML/CSS/JS · No backend required
// ============================================================

const $ = id => document.getElementById(id);

// ──────────────────────────────
// STATE
// ──────────────────────────────
const state = {
  provider: 'gemini',          // 'gemini' | 'openai'
  messages: [],                // { role, content }
  loading: false,
  settings: {
    geminiKey:    '',
    geminiModel:  'gemini-2.0-flash',
    openaiKey:    '',
    openaiModel:  'gpt-4o-mini',
    systemPrompt: 'You are NexusAI, a helpful, friendly and intelligent assistant. Respond clearly and concisely.',
    maxTokens:    1500,
    temperature:  0.7,
  },
  sessions: [],
};

// ──────────────────────────────
// DOM REFS
// ──────────────────────────────
const D = {
  sidebar:        $('sidebar'),
  toggleSidebar:  $('toggleSidebar'),
  newChatBtn:     $('newChatBtn'),
  welcomeScreen:  $('welcomeScreen'),
  messagesList:   $('messagesList'),
  messagesWrap:   $('messagesWrap'),
  userInput:      $('userInput'),
  sendBtn:        $('sendBtn'),
  charCount:      $('charCount'),
  clearBtn:       $('clearBtn'),
  exportBtn:      $('exportBtn'),
  themeBtn:       $('themeBtn'),
  settingsBtn:    $('settingsBtn'),
  overlay:        $('settingsOverlay'),
  closeModal:     $('closeModal'),
  saveBtn:        $('saveBtn'),
  geminiKey:      $('geminiKey'),
  openaiKey:      $('openaiKey'),
  geminiModel:    $('geminiModel'),
  openaiModel:    $('openaiModel'),
  systemPrompt:   $('systemPrompt'),
  maxTokens:      $('maxTokens'),
  tempRange:      $('tempRange'),
  tempVal:        $('tempVal'),
  chatHistory:    $('chatHistory'),
  voiceBtn:       $('voiceBtn'),
  btnGemini:      $('btnGemini'),
  btnOpenAI:      $('btnOpenAI'),
  modelLabel:     $('modelLabel'),
  modelIndicator: $('modelIndicator'),
  providerBadge:  $('providerBadge'),
  toast:          $('toast'),
};

// ──────────────────────────────
// INIT
// ──────────────────────────────
function init() {
  loadStorage();
  bindEvents();
  updateCharCount();
  updateProviderUI();
}

// ──────────────────────────────
// STORAGE
// ──────────────────────────────
function loadStorage() {
  try {
    const s = localStorage.getItem('nexusai_cfg');
    if (s) Object.assign(state.settings, JSON.parse(s));
    const p = localStorage.getItem('nexusai_provider');
    if (p) state.provider = p;
    const th = localStorage.getItem('nexusai_theme');
    if (th === 'light') document.documentElement.setAttribute('data-theme', 'light');
    const sess = localStorage.getItem('nexusai_sessions');
    if (sess) { state.sessions = JSON.parse(sess); renderHistory(); }
  } catch (_) {}

  // Populate settings UI
  D.geminiKey.value    = state.settings.geminiKey;
  D.openaiKey.value    = state.settings.openaiKey;
  D.geminiModel.value  = state.settings.geminiModel;
  D.openaiModel.value  = state.settings.openaiModel;
  D.systemPrompt.value = state.settings.systemPrompt;
  D.maxTokens.value    = state.settings.maxTokens;
  D.tempRange.value    = state.settings.temperature;
  D.tempVal.textContent = state.settings.temperature;
}

function saveStorage() {
  localStorage.setItem('nexusai_cfg', JSON.stringify(state.settings));
  localStorage.setItem('nexusai_provider', state.provider);
}

function saveSessions() {
  localStorage.setItem('nexusai_sessions', JSON.stringify(state.sessions.slice(0, 20)));
}

// ──────────────────────────────
// EVENTS
// ──────────────────────────────
function bindEvents() {
  // Sidebar
  D.toggleSidebar.addEventListener('click', toggleSidebar);
  D.newChatBtn.addEventListener('click', newChat);

  // Provider
  D.btnGemini.addEventListener('click', () => switchProvider('gemini'));
  D.btnOpenAI.addEventListener('click', () => switchProvider('openai'));

  // Input
  D.userInput.addEventListener('input', onInputChange);
  D.userInput.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); if (!D.sendBtn.disabled) doSend(); }
  });
  D.sendBtn.addEventListener('click', doSend);

  // Toolbar
  D.clearBtn.addEventListener('click', clearChat);
  D.exportBtn.addEventListener('click', exportChat);
  D.themeBtn.addEventListener('click', toggleTheme);

  // Settings
  D.settingsBtn.addEventListener('click', () => D.overlay.classList.add('open'));
  D.closeModal.addEventListener('click',  () => D.overlay.classList.remove('open'));
  D.overlay.addEventListener('click', e => { if (e.target === D.overlay) D.overlay.classList.remove('open'); });
  D.saveBtn.addEventListener('click', saveSettings);
  D.tempRange.addEventListener('input', () => D.tempVal.textContent = D.tempRange.value);

  // Tab buttons
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      $('tab-' + btn.dataset.tab).classList.add('active');
    });
  });

  // Eye buttons
  document.querySelectorAll('.eye-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const inp = $(btn.dataset.target);
      inp.type = inp.type === 'password' ? 'text' : 'password';
    });
  });

  // Suggestion chips
  document.querySelectorAll('.chip').forEach(chip => {
    chip.addEventListener('click', () => {
      D.userInput.value = chip.dataset.prompt;
      onInputChange();
      doSend();
    });
  });

  // Voice
  setupVoice();
}

// ──────────────────────────────
// INPUT HELPERS
// ──────────────────────────────
function onInputChange() {
  const len = D.userInput.value.length;
  D.charCount.textContent = `${len} / 8000`;
  D.charCount.style.color = len > 7000 ? '#f87171' : '';
  D.sendBtn.disabled = len === 0 || state.loading;
  D.userInput.style.height = 'auto';
  D.userInput.style.height = Math.min(D.userInput.scrollHeight, 130) + 'px';
}

function updateCharCount() { D.charCount.textContent = '0 / 8000'; }

// ──────────────────────────────
// PROVIDER
// ──────────────────────────────
function switchProvider(p) {
  state.provider = p;
  saveStorage();
  updateProviderUI();
}

function updateProviderUI() {
  const isGemini = state.provider === 'gemini';
  D.btnGemini.classList.toggle('active', isGemini);
  D.btnOpenAI.classList.toggle('active', !isGemini);
  D.modelLabel.textContent = isGemini
    ? state.settings.geminiModel
    : state.settings.openaiModel;
  D.modelIndicator.style.background = isGemini ? '#4285f4' : '#10a37f';
  if (D.providerBadge) D.providerBadge.textContent = isGemini ? 'Google Gemini' : 'OpenAI GPT';
}

// ──────────────────────────────
// SIDEBAR / THEME / CHAT MGMT
// ──────────────────────────────
function toggleSidebar() {
  if (window.innerWidth <= 660) {
    D.sidebar.classList.toggle('mobile-open');
  } else {
    D.sidebar.classList.toggle('collapsed');
  }
}

function toggleTheme() {
  const isLight = document.documentElement.hasAttribute('data-theme');
  if (isLight) {
    document.documentElement.removeAttribute('data-theme');
    localStorage.setItem('nexusai_theme', 'dark');
  } else {
    document.documentElement.setAttribute('data-theme', 'light');
    localStorage.setItem('nexusai_theme', 'light');
  }
}

function newChat() {
  if (state.messages.length) {
    const title = state.messages[0].content.slice(0, 42);
    state.sessions.unshift({ title, messages: [...state.messages], ts: Date.now(), provider: state.provider });
    saveSessions();
    renderHistory();
  }
  state.messages = [];
  D.messagesList.innerHTML = '';
  D.welcomeScreen.style.display = '';
  D.messagesList.style.display = 'none';
}

function clearChat() {
  state.messages = [];
  D.messagesList.innerHTML = '';
  D.welcomeScreen.style.display = '';
  D.messagesList.style.display = 'none';
  toast('Chat cleared');
}

function exportChat() {
  if (!state.messages.length) { toast('No messages to export'); return; }
  const txt = state.messages.map(m => `[${m.role.toUpperCase()}]\n${m.content}`).join('\n\n---\n\n');
  const a = document.createElement('a');
  a.href = 'data:text/plain;charset=utf-8,' + encodeURIComponent(txt);
  a.download = `nexusai-chat-${Date.now()}.txt`;
  a.click();
  toast('Chat exported!');
}

// ──────────────────────────────
// SETTINGS
// ──────────────────────────────
function saveSettings() {
  state.settings.geminiKey    = D.geminiKey.value.trim();
  state.settings.openaiKey    = D.openaiKey.value.trim();
  state.settings.geminiModel  = D.geminiModel.value;
  state.settings.openaiModel  = D.openaiModel.value;
  state.settings.systemPrompt = D.systemPrompt.value.trim() || state.settings.systemPrompt;
  state.settings.maxTokens    = parseInt(D.maxTokens.value) || 1500;
  state.settings.temperature  = parseFloat(D.tempRange.value);
  saveStorage();
  updateProviderUI();
  D.overlay.classList.remove('open');
  toast('✅ Settings saved!');
}

// ──────────────────────────────
// SEND & API
// ──────────────────────────────
async function doSend() {
  const text = D.userInput.value.trim();
  if (!text || state.loading) return;

  // Show chat
  D.welcomeScreen.style.display = 'none';
  D.messagesList.style.display = '';

  state.messages.push({ role: 'user', content: text });
  renderMsg('user', text);

  D.userInput.value = '';
  D.userInput.style.height = 'auto';
  D.sendBtn.disabled = true;
  updateCharCount();
  state.loading = true;

  const typingEl = showTyping();

  try {
    const reply = state.provider === 'gemini'
      ? await callGemini(state.messages)
      : await callOpenAI(state.messages);

    removeTyping(typingEl);
    state.messages.push({ role: 'assistant', content: reply });
    renderMsg('bot', reply);
  } catch (err) {
    removeTyping(typingEl);
    renderMsg('bot', '⚠️ ' + (err.message || 'Something went wrong. Add your API key in Settings.'), true);
  }

  state.loading = false;
  D.sendBtn.disabled = false;
  scrollBottom();
}

// ── GEMINI ──
async function callGemini(messages) {
  const key = state.settings.geminiKey;
  if (!key) throw new Error('Please add your Gemini API key in ⚙️ Settings. Get a FREE key at aistudio.google.com');

  const model = state.settings.geminiModel;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`;

  // Build Gemini contents (no system role; prepend as first user msg if needed)
  const contents = [];
  const sys = state.settings.systemPrompt;

  messages.forEach((m, i) => {
    const role = m.role === 'user' ? 'user' : 'model';
    let text = m.content;
    // Prepend system prompt to very first user message
    if (i === 0 && m.role === 'user' && sys) text = sys + '\n\n' + text;
    contents.push({ role, parts: [{ text }] });
  });

  const body = {
    contents,
    generationConfig: {
      maxOutputTokens: state.settings.maxTokens,
      temperature: state.settings.temperature,
    }
  };

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || `Gemini error ${res.status}`);

  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Empty response from Gemini.');
  return text;
}

// ── OPENAI ──
async function callOpenAI(messages) {
  const key = state.settings.openaiKey;
  if (!key) throw new Error('Please add your OpenAI API key in ⚙️ Settings. Get one at platform.openai.com');

  const msgs = [];
  if (state.settings.systemPrompt) msgs.push({ role: 'system', content: state.settings.systemPrompt });
  messages.forEach(m => msgs.push({ role: m.role === 'assistant' ? 'assistant' : m.role, content: m.content }));

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${key}`,
    },
    body: JSON.stringify({
      model: state.settings.openaiModel,
      messages: msgs,
      max_tokens: state.settings.maxTokens,
      temperature: state.settings.temperature,
    }),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || `OpenAI error ${res.status}`);
  return data.choices?.[0]?.message?.content || 'No response.';
}

// ──────────────────────────────
// DOM HELPERS
// ──────────────────────────────
function renderMsg(role, content, isError = false) {
  const wrap = document.createElement('div');
  wrap.className = `msg ${role}`;

  const av = document.createElement('div');
  av.className = 'msg-av';
  if (role === 'user') {
    av.textContent = 'U';
  } else {
    av.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`;
  }

  const inner = document.createElement('div');
  inner.className = 'msg-inner';

  const name = document.createElement('p');
  name.className = 'msg-name';
  name.textContent = role === 'user' ? 'You' : 'NexusAI';

  const bubble = document.createElement('div');
  bubble.className = 'msg-bubble' + (isError ? ' error' : '');
  bubble.textContent = content;

  // Action row
  const actions = document.createElement('div');
  actions.className = 'msg-actions';

  const copyBtn = makeActBtn('📋 Copy', () => {
    navigator.clipboard.writeText(content).then(() => toast('Copied!'));
  });
  actions.appendChild(copyBtn);

  if (role === 'bot' && !isError) {
    const regenBtn = makeActBtn('🔄 Regenerate', async () => {
      // Remove last assistant message and re-call
      const last = state.messages.findLastIndex(m => m.role === 'assistant');
      if (last !== -1) state.messages.splice(last, 1);
      wrap.remove();
      const typingEl = showTyping();
      state.loading = true;
      try {
        const reply = state.provider === 'gemini'
          ? await callGemini(state.messages)
          : await callOpenAI(state.messages);
        removeTyping(typingEl);
        state.messages.push({ role: 'assistant', content: reply });
        renderMsg('bot', reply);
      } catch (e) {
        removeTyping(typingEl);
        renderMsg('bot', '⚠️ ' + e.message, true);
      }
      state.loading = false;
      scrollBottom();
    });
    actions.appendChild(regenBtn);
  }

  inner.appendChild(name);
  inner.appendChild(bubble);
  inner.appendChild(actions);
  wrap.appendChild(av);
  wrap.appendChild(inner);
  D.messagesList.appendChild(wrap);
  scrollBottom();
}

function makeActBtn(label, fn) {
  const btn = document.createElement('button');
  btn.className = 'act-btn';
  btn.textContent = label;
  btn.addEventListener('click', fn);
  return btn;
}

function showTyping() {
  const wrap = document.createElement('div');
  wrap.className = 'msg bot';
  wrap.id = '__typing';

  const av = document.createElement('div');
  av.className = 'msg-av';
  av.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`;

  const inner = document.createElement('div');
  inner.className = 'msg-inner';

  const name = document.createElement('p');
  name.className = 'msg-name';
  name.textContent = 'NexusAI';

  const indicator = document.createElement('div');
  indicator.className = 'typing-wrap';
  indicator.innerHTML = '<div class="t-dot"></div><div class="t-dot"></div><div class="t-dot"></div>';

  inner.appendChild(name);
  inner.appendChild(indicator);
  wrap.appendChild(av);
  wrap.appendChild(inner);
  D.messagesList.appendChild(wrap);
  scrollBottom();
  return wrap;
}

function removeTyping(el) { if (el?.parentNode) el.remove(); }

function scrollBottom() { D.messagesWrap.scrollTop = D.messagesWrap.scrollHeight; }

// ──────────────────────────────
// HISTORY
// ──────────────────────────────
function renderHistory() {
  D.chatHistory.innerHTML = `<li class="history-item active">New Conversation</li>`;
  state.sessions.slice(0, 12).forEach((s, i) => {
    const li = document.createElement('li');
    li.className = 'history-item';
    li.textContent = s.title + (s.title.length >= 42 ? '…' : '');
    li.addEventListener('click', () => loadSession(i));
    D.chatHistory.appendChild(li);
  });
}

function loadSession(i) {
  const s = state.sessions[i];
  if (!s) return;
  state.messages = [...s.messages];
  if (s.provider) { state.provider = s.provider; updateProviderUI(); }
  D.messagesList.innerHTML = '';
  D.welcomeScreen.style.display = 'none';
  D.messagesList.style.display = '';
  s.messages.forEach(m => renderMsg(m.role === 'user' ? 'user' : 'bot', m.content));
}

// ──────────────────────────────
// VOICE INPUT
// ──────────────────────────────
function setupVoice() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { D.voiceBtn.title = 'Voice input not supported in this browser'; D.voiceBtn.style.opacity = '0.4'; return; }

  const rec = new SR();
  rec.lang = 'en-US';
  rec.continuous = false;
  rec.interimResults = false;

  rec.onresult = e => {
    D.userInput.value = e.results[0][0].transcript;
    onInputChange();
    D.voiceBtn.classList.remove('listening');
  };
  rec.onerror = () => D.voiceBtn.classList.remove('listening');
  rec.onend   = () => D.voiceBtn.classList.remove('listening');

  D.voiceBtn.addEventListener('click', () => {
    if (D.voiceBtn.classList.contains('listening')) {
      rec.stop();
      D.voiceBtn.classList.remove('listening');
    } else {
      rec.start();
      D.voiceBtn.classList.add('listening');
    }
  });
}

// ──────────────────────────────
// TOAST
// ──────────────────────────────
function toast(msg) {
  D.toast.textContent = msg;
  D.toast.classList.add('show');
  setTimeout(() => D.toast.classList.remove('show'), 2400);
}

// ──────────────────────────────
// BOOT
// ──────────────────────────────
init();

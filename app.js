const $ = id => document.getElementById(id);
const messages = [];
const messagesEl = $("messages");
const input = $("messageInput");
const speakToggle = $("speakToggle");
let recognition = null;

function addBubble(role, text) {
  const div = document.createElement("div");
  div.className = `bubble ${role}`;
  const name = document.createElement("b");
  name.textContent = role === "user" ? "BOSS AKASH" : "JARVIS";
  const p = document.createElement("p");
  p.textContent = text;
  div.append(name, p);
  messagesEl.appendChild(div);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}
function say(text) {
  if (!speakToggle.checked || !("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = /[\u0900-\u097F]/.test(text) ? "hi-IN" : "en-IN";
  const selected = $("voiceSelect").value;
  const voice = speechSynthesis.getVoices().find(v => v.name === selected);
  if (voice) utterance.voice = voice;
  utterance.rate = 0.98;
  utterance.pitch = 0.92;
  speechSynthesis.speak(utterance);
}
function loadVoices() {
  if (!("speechSynthesis" in window)) return;
  const select = $("voiceSelect");
  const previous = select.value;
  select.innerHTML = '<option value="">System default</option>';
  speechSynthesis.getVoices().forEach(v => {
    const opt = document.createElement("option");
    opt.value = v.name;
    opt.textContent = `${v.name} (${v.lang})`;
    select.appendChild(opt);
  });
  select.value = previous;
}
if ("speechSynthesis" in window) {
  loadVoices();
  speechSynthesis.onvoiceschanged = loadVoices;
}

async function sendMessage(text) {
  const message = text.trim();
  if (!message) return;
  addBubble("user", message);
  messages.push({role:"user", text:message});
  input.value = "";
  const lower = message.toLowerCase();
  const appCommands = {
    youtube: ["youtube", "यूट्यूब"],
    chrome: ["chrome", "क्रोम", "browser"],
    whatsapp: ["whatsapp", "व्हाट्सएप"]
  };
  for (const [app, words] of Object.entries(appCommands)) {
    if (words.some(w => lower.includes(w)) && /(open|kholo|खोलो|launch)/i.test(lower)) {
      let done = false;
      if (window.JarvisAndroid?.openApp) done = window.JarvisAndroid.openApp(app);
      if (!done) {
        const urls = {youtube:"https://www.youtube.com/",chrome:"https://www.google.com/chrome/",whatsapp:"https://web.whatsapp.com/"};
        window.open(urls[app], "_blank", "noopener");
        const reply = `Boss, I sent the ${app} shortcut to your browser. For direct installed-app launching, use the Android companion app.`;
        addBubble("assistant", reply); messages.push({role:"assistant",text:reply}); say(reply); return;
      }
      const reply = `Certainly, Boss. Opening ${app}.`;
      addBubble("assistant", reply); messages.push({role:"assistant",text:reply}); say(reply); return;
    }
  }
  if (/(time|समय|kitne baje)/i.test(lower)) {
    const reply = `Boss, the time is ${new Date().toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"})}.`;
    addBubble("assistant", reply); messages.push({role:"assistant",text:reply}); say(reply); return;
  }
  const typing = document.createElement("div");
  typing.className = "bubble assistant"; typing.textContent = "JARVIS is thinking...";
  messagesEl.appendChild(typing);
  try {
    const response = await fetch("/api/chat", {
      method:"POST", headers:{"Content-Type":"application/json"},
      body:JSON.stringify({message, history:messages.slice(-12,-1)})
    });
    const data = await response.json();
    typing.remove();
    if (!response.ok) throw new Error(data.error || "AI request failed.");
    addBubble("assistant", data.answer);
    messages.push({role:"assistant",text:data.answer});
    say(data.answer);
  } catch (err) {
    typing.remove();
    const reply = `Boss, ${err.message}`;
    addBubble("assistant", reply);
    say(reply);
  }
}
$("chatForm").addEventListener("submit", e => { e.preventDefault(); sendMessage(input.value); });
$("clearBtn").addEventListener("click", () => { messages.length = 0; messagesEl.innerHTML = ""; addBubble("assistant","Conversation cleared, Boss. What shall we do next?"); });
document.querySelectorAll(".command").forEach(btn => btn.addEventListener("click", () => sendMessage(btn.dataset.command)));
$("testVoice").addEventListener("click", () => say("Hello, Boss Akash. JARVIS ULTRA voice system is ready."));
$("micBtn").addEventListener("click", () => {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) { $("voiceHint").textContent = "Voice input is not supported in this browser. Try a supported Chrome version."; return; }
  recognition = new SpeechRecognition();
  recognition.lang = "hi-IN"; recognition.interimResults = false; recognition.maxAlternatives = 1;
  $("voiceHint").textContent = "Listening... Speak now, Boss.";
  recognition.onresult = e => { input.value = e.results[0][0].transcript; sendMessage(input.value); $("voiceHint").textContent = "Voice command received."; };
  recognition.onerror = e => $("voiceHint").textContent = `Voice input error: ${e.error}. Check microphone permission.`;
  recognition.onend = () => { if ($("voiceHint").textContent === "Listening... Speak now, Boss.") $("voiceHint").textContent = "Listening stopped."; };
  recognition.start();
});
fetch("/api/health").then(r=>r.json()).then(s=>{
  $("status").innerHTML = s.configured ? "<i></i> AI SERVER READY" : "<i></i> API KEY NEEDED";
}).catch(()=>{$("status").innerHTML="<i></i> SERVER OFFLINE";});

// JS Eva - AI Brain - FINAL - File naam: Eva.js - Boro E!
let chatList = [];

function newChat(userId, title) {
  const c = { id: "chat_" + Date.now(), userId: userId, title: title || "New Chat", messages: [], created: new Date().toISOString() };
  chatList.push(c);
  return c;
}

function getChats(userId) {
  return chatList.filter(c => c.userId === userId);
}

function makeMusic(prompt) {
  const p = prompt || "Happy Song";
  const isSad = p.toLowerCase().includes("dukho");
  return {
    success: true, type: "music", by: "JS Eva Own Music", prompt: p,
    music: { title: "Eva Music - " + p.slice(0, 30), style: isSad ? "Sad / Slow" : "Happy / Fast", instruments: ["Piano", "Guitar", "Drum", "Flute"], duration: "2-3 min", note: "Nijer banano - Karo gaan copy na" }
  };
}

function cloneVoice(d) {
  if (!d.hasPermission) return { success: false, error: "Onumoti chara karor Voice nokol kora jabe na!" };
  if (!d.voiceOwner || !d.textToSpeak) return { success: false, error: "Voice er Malik + Ki bolbe - 2tai lagbe!" };
  const low = d.textToSpeak.toLowerCase();
  const bad = ["otp", "password dao", "bkash pin", "taka pathao"];
  for (const b of bad) {
    if (low.includes(b)) return { success: false, error: "Ei kotha Voice e bolano jabe na! Block!" };
  }
  return { success: true, type: "voice", owner: d.voiceOwner, permission: "Yes", text: d.textToSpeak, audio: "voice_" + Date.now() + ".mp3" };
}

function makeVideo(prompt) {
  const p = prompt || "Anime Funny Video";
  const low = p.toLowerCase();
  if (low.includes("real manush") || low.includes("real meye")) return { success: false, error: "Shudhu Anime Video! Real manusher video na!" };
  let style = "Anime";
  if (low.includes("funny")) style = "Anime Funny";
  if (low.includes("sad") || low.includes("dukho")) style = "Anime Sad";
  if (low.includes("action")) style = "Anime Action";
  return { success: true, type: "video", style: style, prompt: p, video: "video_" + Date.now() + ".mp4", duration: "10-30 sec" };
}

function askEva(q) {
  const low = (q || "").toLowerCase();
  if (low.includes("music") || low.includes("gaan")) return makeMusic(q);
  if (low.includes("video") || low.includes("anime")) return makeVideo(q);
  if (low.includes("voice")) return { success: true, message: "Voice er jonno Onumoti lagbe!" };
  return { success: true, answer: "Ami JS Eva! 3ta kaj pari - Music, Voice Onumoti Soho, Anime Video!" };
}

module.exports = { newChat, getChats, makeMusic, cloneVoice, makeVideo, askEva, chatList };
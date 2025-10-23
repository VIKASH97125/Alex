import React, { useState, useEffect, useRef } from "react";

export default function App() {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [log, setLog] = useState([]);
  const recognitionRef = useRef(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech Recognition not supported in this browser!");
      return;
    }
    const rec = new SpeechRecognition();
    rec.lang = "en-US"; // Hindi ke liye "hi-IN"
    rec.interimResults = false;
    rec.continuous = false;

    rec.onresult = (e) => {
      const text = Array.from(e.results).map(r => r[0].transcript).join("");
      setTranscript(text);
      handleCommand(text);
    };

    rec.onerror = (e) => {
      console.error("SpeechRecognition error", e);
      setLog(l => [{ type: "error", text: e.error }, ...l]);
      setListening(false);
    };

    recognitionRef.current = rec;
  }, []);
function speak(text) {
    if (!window.speechSynthesis) return;
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "en-US"; // Hindi ke liye "hi-IN"
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
    setLog(l => [{ type: "assistant", text }, ...l]);
  }

  function startListening() {
    const rec = recognitionRef.current;
    if (!rec) return;
    setTranscript("");
    try {
      rec.start();
      setListening(true);
    } catch (e) {
      console.warn(e);
    }
  }

  function stopListening() {
    const rec = recognitionRef.current;
    if (!rec) return;
    try { rec.stop(); } catch(e) {}
    setListening(false);
  }
function handleCommand(text) {
    const t = text.toLowerCase().trim();
    setLog(l => [{ type: "user", text: t }, ...l]);

    // Wake-word support: "hey alex" ya "alex"
    const wakeWords = ["hey alex", "alex"];
    const addressed = wakeWords.some(w => t.includes(w));
    const commandText = addressed ? wakeWords.reduce((acc,w)=>acc.replace(w,''), t).trim() : t;

    // Basic intents
    if (commandText.includes("time")) {
      const now = new Date();
      speak(`Abhi time hai ${now.toLocaleTimeString()}`);
      return;
    }

    if (commandText.includes("date")) {
      const now = new Date();
      speak(`Aaj ki date hai ${now.toLocaleDateString()}`);
      return;
    }
// Open YouTube intent
    if (commandText.includes("youtube")) {
      speak("YouTube khol raha hoon");
      window.open("https://www.youtube.com", "_blank");
      return;
    }

    // Demo reminder intent
    if (commandText.includes("remind me") || commandText.includes("set reminder")) {
      const reminderText = commandText.replace(/remind me|set reminder/gi, "").trim() || "Reminder set";
      speak(`Reminder set kar diya: ${reminderText}`);
      setLog(l => [{ type: "reminder", text: reminderText }, ...l]);
      return;
    }

    // Fallback response
    speak("Sorry, main is command ko samajh nahi paaya 😅");
  }
  return (
    <div className="app-container">
      <h1 className="title">Alex — Your On-Device Assistant</h1>

      <div className="mic-container">
        <button
          className={`mic-button ${listening ? "listening" : ""}`}
          onMouseDown={startListening}
          onMouseUp={stopListening}
        >
          🎤
        </button>
        <p className="transcript">{transcript}</p>
      </div>

      <div className="log-container">
        {log.map((item, idx) => (
          <div key={idx} className={`log-item ${item.type}`}>
            {item.text}
          </div>
        ))}
      </div>
    </div>
  );
}
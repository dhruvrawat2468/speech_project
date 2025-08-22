"use client";
import { useState } from "react";
import { motion } from "framer-motion";

export default function Home() {
  const [listening, setListening] = useState(false);
  const [userSpeech, setUserSpeech] = useState("");
  const [aiResponse, setAiResponse] = useState("");
  const [speaking, setSpeaking] = useState(false);

  // 🎤 Speech Recognition
  const startListening = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Speech Recognition not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);

    recognition.onresult = async (event) => {
      const transcript = event.results[0][0].transcript;
      setUserSpeech(transcript);

      // Send transcript to backend
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: transcript }),
      });
      const data = await res.json();

      setAiResponse(data.reply);

      // 🔊 Speak the AI response
      const utterance = new SpeechSynthesisUtterance(data.reply);
      utterance.lang = "en-US";
      speechSynthesis.speak(utterance);
      utterance.onstart = () => setSpeaking(true);
      utterance.onend = () => setSpeaking(false);
    };

    recognition.start();
  };

  const stopSpeaking = () => {
    speechSynthesis.cancel();
    setSpeaking(false);
  };

  return (
    <main className="flex flex-col items-center justify-center min-h-screen px-6 bg-black text-white">
      <motion.h1
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-4xl font-extrabold mb-8 tracking-wide"
      >
        🎙️ Voice AI Assistant
      </motion.h1>

      {/* Start Listening Button */}
      <motion.button
        whileTap={{ scale: 0.95 }}
        whileHover={{ scale: 1.05 }}
        onClick={startListening}
        className={`px-8 py-4 rounded-2xl text-xl font-semibold shadow-lg transition-all duration-300 ${
          listening
            ? "bg-white text-black"
            : "bg-black border border-white text-white"
        }`}
      >
        {listening ? "Listening..." : "🎤 Start Speaking"}
      </motion.button>

      {/* Stop Speaking Button */}
      <motion.button
        whileTap={{ scale: 0.95 }}
        whileHover={{ scale: 1.05 }}
        onClick={stopSpeaking}
        className={`px-8 py-4 rounded-2xl text-xl font-semibold mt-6 shadow-lg transition-all duration-300 ${
          speaking
            ? "bg-white text-black"
            : "bg-black border border-gray-500 text-gray-400"
        }`}
      >
        ⏹ Stop AI
      </motion.button>

      {/* User Speech */}
      {userSpeech && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mt-6 text-lg text-gray-300 italic"
        >
          <strong className="text-white">You:</strong> {userSpeech}
        </motion.p>
      )}

      {/*  AI Response */}
      {aiResponse && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-4 text-lg text-white font-medium"
        >
          <strong className="text-gray-400">AI:</strong> {aiResponse}
        </motion.p>
      )}
    </main>
  );
}

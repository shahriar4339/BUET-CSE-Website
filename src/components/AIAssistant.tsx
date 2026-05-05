import React, { useState, useRef, useEffect } from "react";
import { GoogleGenAI } from "@google/genai";
import { motion, AnimatePresence } from "motion/react";
import { Send, Bot, User, Sparkles, MessageSquare, Trash2, BrainCircuit } from "lucide-react";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

interface Message {
  role: "user" | "bot";
  content: string;
}

export default function AIAssistant() {
  const [messages, setMessages] = useState<Message[]>([
    { role: "bot", content: "Hello! I am BUET CSE Bot, your academic companion. How can I help you today?" }
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;

    const userMessage = input.trim();
    setInput("");
    setMessages(prev => [...prev, { role: "user", content: userMessage }]);
    setIsTyping(true);

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [...messages.map(m => ({ role: m.role === 'bot' ? 'model' : 'user', parts: [{ text: m.content }] })), { role: 'user', parts: [{ text: userMessage }] }],
        config: {
          systemInstruction: "You are 'BUET CSE Bot', a highly intelligent and helpful AI assistant for students of BUET CSE Batch 25. You provide academic guidance, explain complex computer science concepts (like DS, Algorithm, OS, Networking), and help with schedule or study materials related topics. You are friendly, academic, and use slightly formal but encouraging tone. If asked about schedules or specific batch info you don't have, advise them to check the 'Routine' or 'Notices' tab in the hub.",
          temperature: 0.7,
        }
      });

      const botResponse = response.text || "I'm sorry, I couldn't process that request.";
      setMessages(prev => [...prev, { role: "bot", content: botResponse }]);
    } catch (error) {
      console.error("AI Error:", error);
      setMessages(prev => [...prev, { role: "bot", content: "Error: I'm having trouble connecting to my central processor. Please try again later." }]);
    } finally {
      setIsTyping(false);
    }
  };

  const clearChat = () => {
    setMessages([{ role: "bot", content: "Chat cleared. I'm ready for new questions!" }]);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] md:h-[calc(100vh-120px)] lg:h-full max-w-4xl mx-auto glass-accent rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
      {/* Header */}
      <div className="p-4 md:p-6 border-b border-white/10 flex items-center justify-between bg-gradient-to-r from-brand-blue/10 to-brand-purple/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-blue to-brand-purple flex items-center justify-center shadow-lg shadow-brand-blue/20">
            <Bot className="text-white" size={24} />
          </div>
          <div>
            <h2 className="font-bold text-white text-lg">BUET CSE Bot</h2>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-accent-green animate-pulse" />
              <p className="text-[10px] text-white/40 uppercase tracking-widest font-black">AI Academic Assistant</p>
            </div>
          </div>
        </div>
        <button 
          onClick={clearChat}
          className="p-2 hover:bg-white/10 rounded-lg text-white/40 hover:text-red-400 transition-all"
          title="Clear Chat"
        >
          <Trash2 size={20} />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 scrollbar-hide">
        <AnimatePresence initial={false}>
          {messages.map((msg, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div className={`flex gap-3 max-w-[85%] md:max-w-[75%] ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center mt-1 shrink-0 ${
                  msg.role === "user" ? "bg-white/10 text-white" : "bg-brand-blue/20 text-brand-blue"
                }`}>
                  {msg.role === "user" ? <User size={16} /> : <Bot size={16} />}
                </div>
                <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-xl backdrop-blur-md relative ${
                  msg.role === "user" 
                    ? "bg-brand-blue/90 text-white rounded-tr-none border border-white/10" 
                    : "bg-white/10 text-white rounded-tl-none border border-white/5"
                }`}>
                  {msg.content}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        
        {isTyping && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
            <div className="flex gap-3 items-center bg-white/5 px-4 py-3 rounded-2xl rounded-tl-none border border-white/5">
              <Sparkles className="animate-spin text-brand-purple" size={16} />
              <div className="flex gap-1">
                <span className="w-1.5 h-1.5 bg-white/40 rounded-full animate-bounce [animation-delay:-0.3s]" />
                <span className="w-1.5 h-1.5 bg-white/40 rounded-full animate-bounce [animation-delay:-0.15s]" />
                <span className="w-1.5 h-1.5 bg-white/40 rounded-full animate-bounce" />
              </div>
            </div>
          </motion.div>
        )}
        <div ref={scrollRef} />
      </div>

      {/* Input */}
      <div className="p-4 md:p-6 border-t border-white/10 bg-black/20">
        <form onSubmit={handleSendMessage} className="relative group">
          <input 
            type="text" 
            placeholder="Ask BUET CSE Bot anything..." 
            className="w-full bg-white/5 border border-white/10 rounded-2xl pl-4 pr-12 py-4 outline-none focus:border-brand-purple focus:bg-white/10 transition-all text-sm md:text-base shadow-inner"
            value={input}
            onChange={e => setInput(e.target.value)}
            disabled={isTyping}
          />
          <button 
            type="submit"
            disabled={!input.trim() || isTyping}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-brand-purple text-white rounded-xl shadow-lg hover:shadow-brand-purple/40 disabled:opacity-50 disabled:grayscale transition-all flex items-center justify-center font-bold"
          >
            {isTyping ? <BrainCircuit size={20} className="animate-pulse" /> : <Send size={20} />}
          </button>
        </form>
        <p className="mt-3 text-center text-[10px] text-white/20 font-bold uppercase tracking-widest">
          BUET CSE Bot can make mistakes. Verify critical academic info.
        </p>
      </div>
    </div>
  );
}

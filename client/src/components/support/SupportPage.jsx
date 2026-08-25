import React, { useState } from 'react';
import { Headset, MessageSquare, Phone, Mail, HelpCircle, Send, CheckCircle2, Mic } from 'lucide-react';
import { useAI } from '../../context/AIContext';

export default function SupportPage() {
  const { setIsVoiceModalOpen } = useAI();
  const [messages, setMessages] = useState([
    { sender: 'bot', text: 'Hello! I am PC Builder AI Live Support Assistant. How can I help you today?' }
  ]);
  const [chatInput, setChatInput] = useState('');

  const handleSend = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg = { sender: 'user', text: chatInput };
    setMessages(prev => [...prev, userMsg]);
    setChatInput('');

    setTimeout(() => {
      let botReply = "Thank you for reaching out! A senior hardware specialist is standing by. Your ticket #8492 has been logged.";
      const lower = userMsg.text.toLowerCase();
      if (lower.includes('warranty') || lower.includes('return')) {
        botReply = "All components purchased on PC Builder AI come with 3-Year official brand warranty & 10-day instant replacement guarantee.";
      } else if (lower.includes('delivery') || lower.includes('shipping')) {
        botReply = "Standard orders ship within 24 hours via insured air transit. Delivery takes 2 to 3 business days.";
      }
      setMessages(prev => [...prev, { sender: 'bot', text: botReply }]);
    }, 600);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fadeIn">
      
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-extrabold text-white">Customer Support & Live AI Chat</h1>
        <p className="text-xs text-slate-400 mt-1">We are here 24/7 to answer your hardware & order questions</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Support Options Cards */}
        <div className="lg:col-span-5 space-y-4">
          <div 
            onClick={() => setIsVoiceModalOpen(true)}
            className="p-5 rounded-3xl glass-card border border-cyan-500/30 cursor-pointer hover:border-cyan-400 transition-all flex items-center space-x-4"
          >
            <div className="p-3 rounded-2xl bg-cyan-500/10 text-cyan-400">
              <Mic className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">AI Voice Assistant</h4>
              <p className="text-xs text-slate-400 mt-0.5">Speak live with AI hardware advisor</p>
            </div>
          </div>

          <div className="p-5 rounded-3xl glass-card border border-slate-800 flex items-center space-x-4">
            <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-400">
              <Phone className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">Voice Call Request</h4>
              <p className="text-xs text-slate-400 mt-0.5">+91 1800-419-5555 (Toll Free)</p>
            </div>
          </div>

          <div className="p-5 rounded-3xl glass-card border border-slate-800 flex items-center space-x-4">
            <div className="p-3 rounded-2xl bg-purple-500/10 text-purple-400">
              <Mail className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">Email Ticket System</h4>
              <p className="text-xs text-slate-400 mt-0.5">support@pcbuilder.ai</p>
            </div>
          </div>
        </div>

        {/* Live Chat Box */}
        <div className="lg:col-span-7 glass-panel rounded-3xl p-6 border border-slate-800 flex flex-col justify-between h-[500px]">
          
          <div className="pb-4 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
              <h3 className="text-sm font-bold text-white">Live Support Concierge</h3>
            </div>
            <span className="text-[10px] text-slate-400">Average response: &lt; 1 min</span>
          </div>

          {/* Messages list */}
          <div className="flex-1 overflow-y-auto py-4 space-y-3 pr-1">
            {messages.map((m, idx) => (
              <div key={idx} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] p-3.5 rounded-2xl text-xs ${
                  m.sender === 'user'
                    ? 'bg-emerald-500 text-black font-semibold rounded-br-none'
                    : 'bg-slate-950 text-slate-200 border border-slate-800 rounded-bl-none'
                }`}>
                  {m.text}
                </div>
              </div>
            ))}
          </div>

          {/* Chat Form */}
          <form onSubmit={handleSend} className="pt-3 border-t border-slate-800 flex gap-2">
            <input
              type="text"
              placeholder="Ask about components, warranty or order status..."
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              className="flex-1 px-4 py-2.5 rounded-xl glass-input text-xs"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs transition-all flex items-center space-x-1"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

        </div>

      </div>

    </div>
  );
}

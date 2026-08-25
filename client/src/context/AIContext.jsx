import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AIContext = createContext();

export const AIProvider = ({ children }) => {
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceQuery, setVoiceQuery] = useState('');
  const [aiResponseText, setAiResponseText] = useState('');
  const [activeRecommendation, setActiveRecommendation] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);

  // Web Speech API Synthesis (Voice Output)
  const speakText = (text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel(); // Stop ongoing speech
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      const voices = window.speechSynthesis.getVoices();
      const preferredVoice = voices.find(v => v.lang.includes('en') && (v.name.includes('Google') || v.name.includes('Natural') || v.name.includes('Samantha')));
      if (preferredVoice) utterance.voice = preferredVoice;
      window.speechSynthesis.speak(utterance);
    }
  };

  // Web Speech API Recognition (Voice Input)
  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in your browser. Please use Chrome, Edge or Safari.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsListening(true);
      setVoiceQuery('Listening...');
    };

    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map(result => result[0])
        .map(result => result.transcript)
        .join('');
      setVoiceQuery(transcript);
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error', event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  const processQuery = async (queryText) => {
    setIsGenerating(true);
    try {
      const res = await axios.post('/api/ai/query', { query: queryText });
      const { aiReply, recommendation } = res.data;
      setAiResponseText(aiReply);
      setActiveRecommendation(recommendation);
      speakText(aiReply);
    } catch (err) {
      console.error('AI Query failed', err);
      const fallback = "I encountered an issue analyzing hardware specs. Let me recommend our top gaming build instead.";
      setAiResponseText(fallback);
      speakText(fallback);
    } finally {
      setIsGenerating(false);
    }
  };

  const generateBuildRecommendation = async (options) => {
    setIsGenerating(true);
    try {
      const res = await axios.post('/api/ai/recommend', options);
      setActiveRecommendation(res.data);
      return res.data;
    } catch (err) {
      console.error('AI Recommendation Error:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <AIContext.Provider value={{
      isVoiceModalOpen,
      setIsVoiceModalOpen,
      isListening,
      voiceQuery,
      setVoiceQuery,
      aiResponseText,
      activeRecommendation,
      isGenerating,
      startListening,
      speakText,
      processQuery,
      generateBuildRecommendation
    }}>
      {children}
    </AIContext.Provider>
  );
};

export const useAI = () => useContext(AIContext);

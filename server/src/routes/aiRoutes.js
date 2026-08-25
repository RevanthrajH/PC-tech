const express = require('express');
const { chatWithAI, isOllamaAvailable } = require('../services/ollamaService');

const router = express.Router();

/**
 * POST /api/ai/chat
 * Send a user message to Ollama (qwen3:8b) and return the AI response.
 * 
 * Request Body:
 * {
 *   "message": "I need a gaming PC under ₹70000"
 * }
 * 
 * Response:
 * {
 *   "reply": "..."
 * }
 */
router.post('/chat', async (req, res) => {
  try {
    const { message, prompt } = req.body;
    const userMessage = message || prompt;

    if (!userMessage || (typeof userMessage === 'string' && !userMessage.trim())) {
      return res.status(400).json({
        error: 'Message is required'
      });
    }

    const reply = await chatWithAI(userMessage);

    return res.json({ reply });
  } catch (error) {
    console.error('[AI Chat Route Error]:', error.message || error);

    // If Ollama is offline or unreachable
    if (
      error.isOllamaOffline ||
      error.code === 'ECONNREFUSED' ||
      error.message?.includes('AI service is currently unavailable') ||
      error.message?.includes('fetch failed') ||
      error.message?.includes('ECONNREFUSED')
    ) {
      return res.status(503).json({
        error: 'AI service is currently unavailable. Please make sure Ollama is running.'
      });
    }

    return res.status(500).json({
      error: error.message || 'AI service failed to generate a response'
    });
  }
});

/**
 * GET /api/ai/status
 * Check if the AI service and local Ollama model are online.
 */
router.get('/status', async (req, res) => {
  try {
    const online = await isOllamaAvailable();
    return res.json({
      status: online ? 'ONLINE' : 'OFFLINE',
      model: process.env.OLLAMA_MODEL || 'qwen3:8b',
      baseUrl: process.env.OLLAMA_BASE_URL || 'http://localhost:11434',
      message: online ? 'Ollama is connected and operational.' : 'Ollama is offline or unreachable.'
    });
  } catch (err) {
    return res.status(503).json({
      status: 'OFFLINE',
      error: 'Ollama is currently unreachable.'
    });
  }
});

module.exports = router;
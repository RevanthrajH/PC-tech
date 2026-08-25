const { Ollama } = require('ollama');

// Initialize Ollama instance with configured host base URL
const getOllamaClient = () => {
  const host = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
  return new Ollama({ host });
};

/**
 * Send a chat message to the local Ollama Qwen3:8b model.
 * 
 * @param {string|Array} message - User message text or conversation history array
 * @param {Object} [options] - Additional options (e.g. systemPrompt, model)
 * @returns {Promise<string>} - Model reply content
 */
async function chatWithAI(message, options = {}) {
  const model = options.model || process.env.OLLAMA_MODEL || 'qwen3:8b';
  const ollama = getOllamaClient();

  // Format messages payload
  let messages = [];

  // Optional system prompt for PC Tech Hardware Advisor context
  const systemPrompt = options.systemPrompt || 
    'You are the PC Tech AI Assistant, an expert computer hardware advisor and custom PC builder. Provide helpful, accurate, concise, and structured advice on PC components, gaming builds, compatibility, and budgets in Indian Rupees (₹).';

  messages.push({
    role: 'system',
    content: systemPrompt
  });

  if (Array.isArray(message)) {
    messages = messages.concat(message);
  } else if (typeof message === 'string') {
    messages.push({
      role: 'user',
      content: message
    });
  } else if (message && typeof message === 'object' && message.content) {
    messages.push(message);
  } else {
    throw new Error('Invalid message format. A valid message string or message object is required.');
  }

  try {
    const response = await ollama.chat({
      model,
      messages
    });

    if (!response || !response.message || !response.message.content) {
      throw new Error('Invalid or empty response received from Ollama model.');
    }

    return response.message.content;
  } catch (error) {
    console.error(`[Ollama Service Error] Failed to generate response from model "${model}":`, error.message || error);

    // Detect connection / offline errors
    if (
      error.code === 'ECONNREFUSED' ||
      error.message?.includes('fetch failed') ||
      error.message?.includes('connect ECONNREFUSED') ||
      error.message?.includes('ECONNRESET') ||
      error.status === 503
    ) {
      const offlineError = new Error('AI service is currently unavailable. Please make sure Ollama is running.');
      offlineError.statusCode = 503;
      offlineError.isOllamaOffline = true;
      throw offlineError;
    }

    throw error;
  }
}

/**
 * Check if the local Ollama instance is reachable.
 * @returns {Promise<boolean>}
 */
async function isOllamaAvailable() {
  try {
    const ollama = getOllamaClient();
    await ollama.list();
    return true;
  } catch (err) {
    return false;
  }
}

module.exports = {
  chatWithAI,
  isOllamaAvailable
};
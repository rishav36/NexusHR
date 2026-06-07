const { GoogleGenerativeAI } = require('@google/generative-ai');

/**
 * Google Generative AI configuration
 * Initializes Gemini AI client and provides model access
 */

let genAI = null;

/**
 * Initialize the Google Generative AI client
 * @returns {GoogleGenerativeAI} The initialized client
 */
const initializeAI = () => {
  if (!genAI) {
    if (!process.env.GEMINI_API_KEY) {
      console.warn('⚠️  GEMINI_API_KEY not set. AI features will be unavailable.');
      return null;
    }
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    console.log('🤖 Google Generative AI initialized');
  }
  return genAI;
};

/**
 * Get the Gemini generative model
 * @param {string} [modelName='gemini-2.0-flash'] - The model to use
 * @returns {import('@google/generative-ai').GenerativeModel} The generative model
 */
const getModel = (modelName = 'gemini-flash-latest') => {
  const ai = initializeAI();
  if (!ai) {
    throw new Error('Google Generative AI is not initialized. Set GEMINI_API_KEY.');
  }
  return ai.getGenerativeModel({ model: modelName });
};

module.exports = { initializeAI, getModel };

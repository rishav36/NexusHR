const dotenv = require('dotenv');
const path = require('path');
const { GoogleGenerativeAI } = require('@google/generative-ai');

dotenv.config({ path: path.resolve(__dirname, '.env') });

const listModels = async () => {
  try {
    // We cannot easily use listModels with @google/generative-ai if it's not exported or if we just want to test specific models
    // Wait, let's just make a fetch call directly to the REST API using the key
    const apiKey = process.env.GEMINI_API_KEY;
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
    const data = await response.json();
    
    console.log('Available Models:');
    if (data.models) {
      data.models.forEach(model => {
        if (model.supportedGenerationMethods.includes('generateContent')) {
          console.log(`- ${model.name} (generateContent supported)`);
        } else {
          console.log(`- ${model.name}`);
        }
      });
    } else {
      console.log(data);
    }
  } catch (error) {
    console.error('Error:', error);
  }
};

listModels();

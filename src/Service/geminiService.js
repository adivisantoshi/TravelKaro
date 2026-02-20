import axios from 'axios';

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

const geminiAPI = axios.create({
  baseURL: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateText',
  params: { key: GEMINI_API_KEY },
  headers: { 'Content-Type': 'application/json' },
});

export const generateResponse = async (userMessage) => {
  try {
    const response = await geminiAPI.post('', {
      prompt: { text: userMessage },
      temperature: 0.7,
    });

    return response.data.candidates[0].output || "I'm not sure how to respond.";
  } catch (error) {
    console.error('Gemini API Error:', error);
    return '❌ Error: Unable to process your request.';
  }
};

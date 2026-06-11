import dotenv from 'dotenv';
import path from 'path';
import { GoogleGenerativeAI } from '@google/generative-ai';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

async function test() {
  const apiKey = process.env.GEMINI_API_KEY || '';
  console.log('Testing Key with gemini-3.5-flash...');
  
  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-3.5-flash' });
    const response = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: 'Hello, respond with exactly "Key is valid!"' }] }],
    });
    console.log('API Response:', response.response.text().trim());
  } catch (err: any) {
    console.error('API Error:', err.message || err);
  }
}

test();

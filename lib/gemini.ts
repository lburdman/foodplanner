import { GoogleGenerativeAI } from '@google/generative-ai'

const apiKey = process.env.GEMINI_API_KEY as string

if (!apiKey) {
    console.warn("Missing GEMINI_API_KEY in environment variables. AI features will not work.")
}

const genAI = new GoogleGenerativeAI(apiKey)

// Use the flash model for speed and efficiency (free tier)
export const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })

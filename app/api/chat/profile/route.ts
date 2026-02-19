import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import prisma from '@/lib/prisma'
import { model } from '@/lib/gemini'

export async function POST(request: Request) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        const { message, context } = await request.json()

        // Fetch current profile to provide context to AI
        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
            include: { profile: true }
        })

        if (!user || !user.profile) {
            return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
        }

        const profile = user.profile

        const prompt = `
            You are a helpful nutrition assistant chatting with a user to update their profile.
            
            Current Profile Data:
            - Cuisine Preferences: ${profile.cuisinePrefs}
            - Dislikes: ${profile.dislikes}
            - Allergies: ${profile.allergies}
            - Goals: ${profile.goals}
            - Dietary Restrictions: ${profile.dietaryRestrictions || '[]'}

            User says: "${message}"

            Your goal is to:
            1. Understand if the user wants to change anything about their profile.
            2. If they do, extract the new values. 
            3. Reply kindly to the user confirming the change or asking for clarification.

            Output strictly valid JSON with TWO fields:
            1. "reply": string (your response to the user)
            2. "updates": object (optional, only include fields that changed). 
               Fields allowed in updates: "cuisinePrefs" (array of strings), "dislikes" (array of strings), "allergies" (array of strings), "dietaryRestrictions" (array of strings), "goals" (object).
               
            Example Response 1 (Update):
            {
                "reply": "Got it! I've added shellfisht to your allergies.",
                "updates": {
                    "allergies": ["Peanuts", "Shellfish"]
                }
            }

            Example Response 2 (No Update):
            {
                "reply": "I can help you update your profile. What kind of food do you like?",
                "updates": {}
            }
            
            IMPORTANT: For arrays (allergies, etc.), always merge with existing unless the user explicitly says "remove" or "replace". Current arrays are provided above.
        `

        const result = await model.generateContent(prompt)
        const response = await result.response
        const text = response.text()
        const startIndex = text.indexOf('{')
        const endIndex = text.lastIndexOf('}')
        if (startIndex === -1 || endIndex === -1) {
            throw new Error("Invalid JSON response from AI")
        }
        const jsonStr = text.substring(startIndex, endIndex + 1)

        const aiResponse = JSON.parse(jsonStr)

        // Apply updates if any
        if (aiResponse.updates && Object.keys(aiResponse.updates).length > 0) {
            // Process updates to ensure they are strings for JSON fields if needed
            // But our schema expects strings for these fields.
            // Wait, schema says they are strings containing JSON.

            const updatesToSave: any = {}
            if (aiResponse.updates.cuisinePrefs) updatesToSave.cuisinePrefs = JSON.stringify(aiResponse.updates.cuisinePrefs)
            if (aiResponse.updates.dislikes) updatesToSave.dislikes = JSON.stringify(aiResponse.updates.dislikes)
            if (aiResponse.updates.allergies) updatesToSave.allergies = JSON.stringify(aiResponse.updates.allergies)
            if (aiResponse.updates.dietaryRestrictions) updatesToSave.dietaryRestrictions = JSON.stringify(aiResponse.updates.dietaryRestrictions)
            if (aiResponse.updates.goals) updatesToSave.goals = JSON.stringify(aiResponse.updates.goals)

            if (Object.keys(updatesToSave).length > 0) {
                await prisma.userProfile.update({
                    where: { id: profile.id },
                    data: updatesToSave
                })
            }
        }

        return NextResponse.json({
            reply: aiResponse.reply,
            updatedProfile: aiResponse.updates
        })

    } catch (e: any) {
        console.error("Chat error:", e)
        return NextResponse.json({ error: e.message }, { status: 500 })
    }
}

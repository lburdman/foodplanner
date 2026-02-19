import { NextResponse } from 'next/server'
import { model } from '@/lib/gemini'

export async function POST(request: Request) {
    try {
        const formData = await request.formData()
        const file = formData.get('file') as File

        if (!file) {
            return NextResponse.json({ error: 'No file uploaded' }, { status: 400 })
        }

        const bytes = await file.arrayBuffer()
        const buffer = Buffer.from(bytes)

        // Prompt for Gemini
        const prompt = `
            Analyze this image of a grocery receipt or food items.
            Extract the ingredients/items, their quantity, and unit.
            Return ONLY a valid JSON array of objects. 
            Each object should have:
            - "name": string (canonical ingredient name, e.g., "Chicken Breast" not "Value Pack Chicken")
            - "quantity": number (estimate if not clear, default to 1)
            - "unit": string (e.g., "g", "kg", "ml", "L", "pc", "can", "jar". Default to "pc" if unsure)
            - "expiryDate": string (YYYY-MM-DD, estimate 7 days from now for fresh produce/meat, 30 days for dairy, 365 days for pantry if not visible)

            Example output:
            [
                { "name": "Milk", "quantity": 1, "unit": "L", "expiryDate": "2024-02-20" },
                { "name": "Apples", "quantity": 6, "unit": "pc", "expiryDate": "2024-02-15" }
            ]
            
            Do not include markdown formatting like \`\`\`json. Just the raw JSON string.
        `

        const result = await model.generateContent([
            prompt,
            {
                inlineData: {
                    data: buffer.toString('base64'),
                    mimeType: file.type
                }
            }
        ])

        const response = await result.response
        const text = response.text()

        // Clean up code blocks if present
        const startIndex = text.indexOf('[')
        const endIndex = text.lastIndexOf(']')
        if (startIndex === -1 || endIndex === -1) {
            throw new Error("Invalid JSON response from AI")
        }
        const jsonStr = text.substring(startIndex, endIndex + 1)

        const ingredients = JSON.parse(jsonStr)
        return NextResponse.json({ success: true, ingredients })
    } catch (e) {
        console.error("Failed to parse AI response:", text)
        return NextResponse.json({ success: false, error: 'Failed to parse AI response' }, { status: 500 })
    }

} catch (e: any) {
    console.error("Scan error:", e)
    return NextResponse.json({ success: false, error: e.message }, { status: 500 })
}
}

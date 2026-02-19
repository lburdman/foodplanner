import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import prisma from '@/lib/prisma'

export async function GET() {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) return new NextResponse('Unauthorized', { status: 401 })

    const profile = await prisma.userProfile.findUnique({
        where: { userId: session.user.id }
    })

    return NextResponse.json(profile || {})
}

export async function PUT(req: Request) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) return new NextResponse('Unauthorized', { status: 401 })

    try {
        const body = await req.json()
        const { cuisinePrefs, dislikes, allergies, dietaryRestrictions, goals, activityLevel } = body

        // Ensure JSON fields are stringified if sent as objects, or use robust parsing
        // For MVP assume frontend sends correct structure or simple validation

        const data = {
            cuisinePrefs: typeof cuisinePrefs === 'object' ? JSON.stringify(cuisinePrefs) : cuisinePrefs,
            dislikes: typeof dislikes === 'object' ? JSON.stringify(dislikes) : dislikes,
            allergies: typeof allergies === 'object' ? JSON.stringify(allergies) : allergies,
            dietaryRestrictions: typeof dietaryRestrictions === 'object' ? JSON.stringify(dietaryRestrictions) : dietaryRestrictions,
            goals: typeof goals === 'object' ? JSON.stringify(goals) : goals,
            activityLevel
        }

        const updated = await prisma.userProfile.upsert({
            where: { userId: session.user.id },
            create: {
                userId: session.user.id,
                ...data
            },
            update: {
                ...data
            }
        })

        return NextResponse.json(updated)
    } catch (e) {
        console.error(e)
        return new NextResponse('Error updating profile', { status: 500 })
    }
}

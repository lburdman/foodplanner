import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import prisma from '@/lib/prisma'

export async function GET() {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) return new NextResponse('Unauthorized', { status: 401 })

    // Return last 10 logs
    const logs = await prisma.mealLog.findMany({
        where: { userId: session.user.id },
        orderBy: { createdAt: 'desc' },
        take: 10
    })

    return NextResponse.json(logs)
}

export async function POST(req: Request) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) return new NextResponse('Unauthorized', { status: 401 })

    try {
        const body = await req.json()
        const { date, customFood, rating, notes, photoUrl, mealSlotId } = body

        const log = await prisma.mealLog.create({
            data: {
                userId: session.user.id,
                date: new Date(date),
                customFood,
                rating,
                notes,
                photoUrl,
                mealSlotId, // Optional link to a planned slot
            }
        })

        // TODO: Inventory Deduction Logic
        // For MVP, since we allow "customFood" string input, we can't easily deduce 
        // exact ingredients without an LLM or structured recipe link.
        // Future: If mealSlotId is provided, look up the recipe and deduct ingredients.

        return NextResponse.json(log)
    } catch (e) {
        console.error(e)
        return new NextResponse('Error logging meal', { status: 500 })
    }
}

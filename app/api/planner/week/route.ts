import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import prisma from '@/lib/prisma'

export async function GET(request: Request) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) return new NextResponse('Unauthorized', { status: 401 })

    const { searchParams } = new URL(request.url)
    const startDateStr = searchParams.get('startDate')

    let startDate: Date
    if (startDateStr) {
        startDate = new Date(startDateStr)
    } else {
        // Default to this week's Monday
        const today = new Date()
        const day = today.getDay()
        const diff = today.getDate() - day + (day === 0 ? -6 : 1) // adjust when day is sunday
        startDate = new Date(today.setDate(diff))
        startDate.setHours(0, 0, 0, 0)
    }

    // Find existing plan for this start date
    const plan = await prisma.mealPlan.findFirst({
        where: {
            userId: session.user.id,
            startDate: startDate
        },
        include: {
            slots: {
                orderBy: [
                    { date: 'asc' },
                    { mealType: 'asc' } // LUNCH then DINNER
                ]
            }
        }
    })

    // Parse JSON fields in slots before returning?
    // Prisma + SQLite returns strings for JSON fields.
    // It's cleaner to parse them here so frontend gets objects.

    if (!plan) return NextResponse.json(null)

    const parsedSlots = plan.slots.map((slot: any) => ({
        ...slot,
        planA: JSON.parse(slot.planA as string),
        planB: JSON.parse(slot.planB as string),
        planC: JSON.parse(slot.planC as string),
        planD: JSON.parse(slot.planD as string),
    }))

    return NextResponse.json({ ...plan, slots: parsedSlots })
}

import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { plannerService } from '@/lib/planner'

export async function POST(req: Request) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
        return new NextResponse('Unauthorized', { status: 401 })
    }

    try {
        const body = await req.json()
        const { startDate } = body

        if (!startDate) {
            return new NextResponse('Missing startDate', { status: 400 })
        }

        const planId = await plannerService.generateWeeklyPlanAI(
            session.user.id,
            new Date(startDate)
        )

        return NextResponse.json({ planId })
    } catch (error) {
        console.error('Planner error:', error)
        return new NextResponse('Internal Server Error', { status: 500 })
    }
}

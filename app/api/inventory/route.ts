import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import prisma from '@/lib/prisma'

export async function GET() {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
        return new NextResponse('Unauthorized', { status: 401 })
    }

    const items = await prisma.inventoryItem.findMany({
        where: { userId: session.user.id },
        include: { ingredient: true },
        orderBy: { expiryDate: 'asc' }
    })

    return NextResponse.json(items)
}

export async function POST(request: Request) {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
        return new NextResponse('Unauthorized', { status: 401 })
    }

    try {
        const body = await request.json()
        const { ingredientName, quantity, unit, expiryDate } = body

        if (!ingredientName || !quantity || !unit) {
            return new NextResponse('Missing required fields', { status: 400 })
        }

        // simplistic find or create for ingredient
        let ingredient = await prisma.ingredient.findFirst({
            where: { name: ingredientName }
        })

        if (!ingredient) {
            ingredient = await prisma.ingredient.create({
                data: {
                    name: ingredientName,
                    synonyms: '[]',
                    category: 'Uncategorized'
                }
            })
        }

        const item = await prisma.inventoryItem.create({
            data: {
                userId: session.user.id,
                ingredientId: ingredient.id,
                quantity: Number(quantity),
                unit,
                expiryDate: expiryDate ? new Date(expiryDate) : null
            },
            include: { ingredient: true }
        })

        return NextResponse.json(item)
    } catch (error) {
        console.error('Inventory create error:', error)
        return new NextResponse('Internal Server Error', { status: 500 })
    }
}

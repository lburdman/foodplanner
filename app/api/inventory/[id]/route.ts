import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import prisma from '@/lib/prisma'
import { NextRequest } from 'next/server'

export async function DELETE(request: NextRequest, props: { params: Promise<{ id: string }> }) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) return new NextResponse('Unauthorized', { status: 401 })

    const params = await props.params
    const id = params.id

    const item = await prisma.inventoryItem.findUnique({
        where: { id }
    })

    if (!item || item.userId !== session.user.id) {
        return new NextResponse('Not found or unauthorized', { status: 404 })
    }

    await prisma.inventoryItem.delete({
        where: { id }
    })

    return new NextResponse(null, { status: 204 })
}

export async function PUT(request: NextRequest, props: { params: Promise<{ id: string }> }) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) return new NextResponse('Unauthorized', { status: 401 })

    const params = await props.params
    const id = params.id

    const body = await request.json()
    const { quantity, expiryDate, location } = body

    const item = await prisma.inventoryItem.findUnique({
        where: { id }
    })

    if (!item || item.userId !== session.user.id) {
        return new NextResponse('Not found or unauthorized', { status: 404 })
    }

    const updated = await prisma.inventoryItem.update({
        where: { id },
        data: {
            quantity: quantity !== undefined ? Number(quantity) : undefined,
            expiryDate: expiryDate ? new Date(expiryDate) : undefined,
            location: location !== undefined ? location : undefined
        }
    })

    return NextResponse.json(updated)
}

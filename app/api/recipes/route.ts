import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url)
    const query = searchParams.get('query')?.toLowerCase()
    const tag = searchParams.get('tag')

    // Fetch all recipes (MVP optimization: filter in memory for SQLite JSON fields)
    const recipes = await prisma.recipe.findMany()

    const filtered = recipes.filter((r: any) => {
        let matches = true

        // Filter by query (name or description)
        if (query) {
            const inName = r.name.toLowerCase().includes(query)
            const inDesc = r.description?.toLowerCase().includes(query) ?? false
            matches = inName || inDesc
        }

        // Filter by tag
        if (matches && tag) {
            try {
                const tags = JSON.parse(r.tags) as string[]
                matches = tags.includes(tag)
            } catch (e) {
                matches = false
            }
        }

        return matches
    })

    return NextResponse.json(filtered)
}

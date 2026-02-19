'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

export default function ExplorePage() {
    const [recipes, setRecipes] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [query, setQuery] = useState('')
    const [tag, setTag] = useState('')

    const fetchRecipes = async () => {
        setLoading(true)
        try {
            const params = new URLSearchParams()
            if (query) params.append('query', query)
            if (tag) params.append('tag', tag)

            const res = await fetch(`/api/recipes?${params.toString()}`)
            if (res.ok) {
                const data = await res.json()
                setRecipes(data)
            }
        } catch (e) { console.error(e) }
        finally { setLoading(false) }
    }

    useEffect(() => {
        // Debounce search
        const timer = setTimeout(() => {
            fetchRecipes()
        }, 500)
        return () => clearTimeout(timer)
    }, [query, tag])

    return (
        <div className="max-w-6xl mx-auto py-8 px-4">
            <h1 className="text-3xl font-bold text-slate-800 mb-6">Explore Recipes</h1>

            {/* Search & Filter */}
            <div className="flex gap-4 mb-8 bg-white p-4 rounded shadow-sm">
                <input
                    type="text"
                    placeholder="Search recipes..."
                    className="border p-2 rounded flex-1"
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                />

                <select
                    className="border p-2 rounded"
                    value={tag}
                    onChange={e => setTag(e.target.value)}
                >
                    <option value="">All Categories</option>
                    <option value="Breakfast">Breakfast</option>
                    <option value="Lunch">Lunch</option>
                    <option value="Dinner">Dinner</option>
                    <option value="Vegetarian">Vegetarian</option>
                    <option value="Quick">Quick</option>
                    {/* Add more tags as per seed data */}
                </select>
            </div>

            {/* Results Grid */}
            {loading ? (
                <div className="text-center py-10">Searching tasty options...</div>
            ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {recipes.length === 0 && (
                        <div className="col-span-full text-center text-slate-500">No recipes found.</div>
                    )}
                    {recipes.map(recipe => (
                        <div key={recipe.id} className="bg-white rounded-lg shadow hover:shadow-md transition overflow-hidden flex flex-col">
                            <div className="h-32 bg-slate-200 flex items-center justify-center text-slate-400">
                                {/* Placeholder for recipe image */}
                                <span className="text-4xl">🍲</span>
                            </div>
                            <div className="p-4 flex-1 flex flex-col">
                                <h3 className="font-bold text-lg mb-2 text-slate-800 line-clamp-1">{recipe.name}</h3>

                                <div className="flex gap-2 mb-3 flex-wrap">
                                    {recipe.tags && JSON.parse(recipe.tags as string).map((t: string) => (
                                        <span key={t} className="text-xs bg-emerald-100 text-emerald-800 px-2 py-1 rounded-full">
                                            {t}
                                        </span>
                                    ))}
                                </div>

                                <div className="mt-auto flex justify-between text-sm text-slate-500 border-t pt-3">
                                    <span>⏱️ {recipe.prepTime}m</span>
                                    <span>🔥 {recipe.nutrition && JSON.parse(recipe.nutrition as string).kcal} kcal</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}

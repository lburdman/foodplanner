'use client'

import { useState } from 'react'

type PlanOption = {
    recipeId: string
    recipeName: string
    score: number
    reason: string[]
    nutrition: any
}

type MealSlot = {
    id: string
    date: string
    mealType: string
    planA: PlanOption
    planB: PlanOption
    planC: PlanOption
    planD: PlanOption
    selectedPlan: string | null
}

export default function MealSlotCard({ slot }: { slot: MealSlot }) {
    const [selectedLetter, setSelectedLetter] = useState<string>(slot.selectedPlan || 'A')

    // Helper to get plan object safely
    const getPlan = (letter: string) => {
        // @ts-ignore
        return slot[`plan${letter}`] as PlanOption | undefined
    }

    const currentPlan = getPlan(selectedLetter)

    if (!currentPlan || !currentPlan.recipeName) {
        return (
            <div className="border border-slate-200 rounded p-3 bg-slate-50 text-sm text-slate-400">
                No meal suggested
            </div>
        )
    }

    return (
        <div className="border border-emerald-100 rounded-lg p-3 bg-white shadow-sm hover:shadow-md transition">
            <div className="flex justify-between items-start mb-2">
                <h4 className="font-bold text-slate-800 text-sm">{slot.mealType}</h4>
                <div className="flex space-x-1">
                    {['A', 'B', 'C', 'D'].map(letter => {
                        const plan = getPlan(letter)
                        if (!plan || !plan.recipeName) return null
                        return (
                            <button
                                key={letter}
                                onClick={() => setSelectedLetter(letter)}
                                className={`text-xs w-6 h-6 rounded-full flex items-center justify-center 
                        ${selectedLetter === letter ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}
                    `}
                                title={plan.recipeName}
                            >
                                {letter}
                            </button>
                        )
                    })}
                </div>
            </div>

            <div className="mb-2">
                <p className="font-semibold text-emerald-700 text-sm line-clamp-2 h-10">{currentPlan.recipeName}</p>
            </div>

            <div className="text-xs text-slate-500 space-y-1">
                <div className="flex items-center gap-1">
                    <span className="bg-slate-100 px-1 rounded">Score: {currentPlan.score}</span>
                    <span className="text-slate-400">({currentPlan.nutrition?.kcal} kcal)</span>
                </div>
                {currentPlan.reason && currentPlan.reason.length > 0 && (
                    <ul className="list-disc list-inside text-[10px] text-slate-400">
                        {currentPlan.reason.slice(0, 2).map((r, i) => <li key={i}>{r}</li>)}
                    </ul>
                )}
            </div>
        </div>
    )
}

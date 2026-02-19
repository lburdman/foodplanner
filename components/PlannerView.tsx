'use client'

import { useState, useEffect } from 'react'
import MealSlotCard from './MealSlotCard'

export default function PlannerView() {
    const [plan, setPlan] = useState<any>(null)
    const [loading, setLoading] = useState(true)
    const [generating, setGenerating] = useState(false)

    const fetchPlan = async () => {
        setLoading(true)
        try {
            const res = await fetch('/api/planner/week')
            if (res.ok) {
                const data = await res.json()
                setPlan(data)
            }
        } catch (e) {
            console.error(e)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchPlan()
    }, [])

    const generatePlan = async () => {
        setGenerating(true)
        // Calculate Monday of this week
        const today = new Date()
        const day = today.getDay()
        const diff = today.getDate() - day + (day === 0 ? -6 : 1)
        const startDate = new Date(today.setDate(diff))

        try {
            const res = await fetch('/api/planner/generate', {
                method: 'POST',
                body: JSON.stringify({ startDate: startDate.toISOString() })
            })
            if (res.ok) {
                await fetchPlan()
            } else {
                alert('Failed to generate plan')
            }
        } catch (e) {
            alert('Error generating plan')
        } finally {
            setGenerating(false)
        }
    }

    if (loading) return <div className="text-center py-10">Loading your plan...</div>

    if (!plan) {
        return (
            <div className="text-center py-20 bg-white rounded shadow">
                <h2 className="text-2xl font-bold mb-4 text-slate-700">No Plan for This Week</h2>
                <p className="text-slate-500 mb-8">Let the AI generate a personalized meal plan based on your inventory.</p>
                <button
                    onClick={generatePlan}
                    disabled={generating}
                    className="bg-emerald-600 text-white px-6 py-3 rounded-lg text-lg font-semibold hover:bg-emerald-700 disabled:opacity-50"
                >
                    {generating ? 'Calculating...' : 'Generate Weekly Plan'}
                </button>
            </div>
        )
    }

    // Group slots by Date
    const daysMap = new Map<string, any[]>()
    // Initialize with empty arrays for 7 days ideally, but for MVP just group existing slots

    plan.slots.forEach((slot: any) => {
        const dateKey = new Date(slot.date).toDateString()
        if (!daysMap.has(dateKey)) daysMap.set(dateKey, [])
        daysMap.get(dateKey)?.push(slot)
    })

    // Ensure we have 7 columns even if empty?
    // Reconstruct dates based on plan.startDate
    const startDate = new Date(plan.startDate)
    const days = []
    for (let i = 0; i < 7; i++) {
        const d = new Date(startDate)
        d.setDate(d.getDate() + i)
        days.push(d)
    }

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-slate-800">
                    Week of {new Date(plan.startDate).toLocaleDateString()}
                </h2>
                <button
                    onClick={generatePlan}
                    className="text-emerald-600 text-sm hover:underline"
                >
                    Regenerate Plan
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
                {days.map((date, index) => {
                    const dateKey = date.toDateString()
                    const daySlots = daysMap.get(dateKey) || []
                    const lunch = daySlots.find((s: any) => s.mealType === 'LUNCH')
                    const dinner = daySlots.find((s: any) => s.mealType === 'DINNER')

                    return (
                        <div key={index} className="space-y-3">
                            <div className="text-center p-2 bg-slate-200 rounded font-semibold text-slate-700">
                                {date.toLocaleDateString('en-US', { weekday: 'short', month: 'numeric', day: 'numeric' })}
                            </div>

                            {/* Lunch */}
                            <div className="min-h-[140px]">
                                {lunch ? <MealSlotCard slot={lunch} /> : <div className="h-full border border-dashed rounded flex items-center justify-center text-xs text-slate-400">No Lunch</div>}
                            </div>

                            {/* Dinner */}
                            <div className="min-h-[140px]">
                                {dinner ? <MealSlotCard slot={dinner} /> : <div className="h-full border border-dashed rounded flex items-center justify-center text-xs text-slate-400">No Dinner</div>}
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}

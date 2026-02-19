'use client'

import { useState, useEffect } from 'react'

export default function DailyLog() {
    const [logs, setLogs] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [formData, setFormData] = useState({
        date: new Date().toISOString().split('T')[0],
        mealType: 'LUNCH',
        customFood: '',
        rating: 5,
        notes: '',
        photoUrl: ''
    })

    // Fetch today's logs
    const fetchLogs = async () => {
        try {
            const res = await fetch('/api/log')
            if (res.ok) {
                const data = await res.json()
                setLogs(data)
            }
        } catch (e) { console.error(e) }
        finally { setLoading(false) }
    }

    useEffect(() => {
        fetchLogs()
    }, [])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!confirm('Log this meal? This will deduct ingredients from your inventory.')) return

        try {
            const res = await fetch('/api/log', {
                method: 'POST',
                body: JSON.stringify({
                    ...formData,
                    date: new Date(formData.date).toISOString()
                })
            })
            if (res.ok) {
                alert('Meal logged successfully!')
                fetchLogs()
                setFormData({ ...formData, customFood: '', notes: '', photoUrl: '' })
            } else {
                alert('Failed to log meal')
            }
        } catch (e) {
            alert('Error logging meal')
        }
    }

    return (
        <div className="grid md:grid-cols-2 gap-8">
            {/* Log Form */}
            <div className="bg-white p-6 rounded shadow">
                <h2 className="text-xl font-bold mb-4 text-emerald-700">Log a Meal</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium">Date</label>
                        <input
                            type="date"
                            required
                            className="border p-2 rounded w-full"
                            value={formData.date}
                            onChange={e => setFormData({ ...formData, date: e.target.value })}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium">Meal Type</label>
                        <select
                            className="border p-2 rounded w-full"
                            value={formData.mealType}
                            onChange={e => setFormData({ ...formData, mealType: e.target.value })}
                        >
                            <option value="BREAKFAST">Breakfast</option>
                            <option value="LUNCH">Lunch</option>
                            <option value="DINNER">Dinner</option>
                            <option value="SNACK">Snack</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium">What did you eat?</label>
                        <input
                            type="text"
                            required
                            placeholder="e.g. Grilled Chicken Salad"
                            className="border p-2 rounded w-full"
                            value={formData.customFood}
                            onChange={e => setFormData({ ...formData, customFood: e.target.value })}
                        />
                        <p className="text-xs text-slate-400 mt-1">
                            (Integration with planned meals coming soon. For now, type what you ate.)
                        </p>
                    </div>

                    <div>
                        <label className="block text-sm font-medium">Rating (1-5)</label>
                        <input
                            type="range" min="1" max="5"
                            className="w-full accent-emerald-600"
                            value={formData.rating}
                            onChange={e => setFormData({ ...formData, rating: Number(e.target.value) })}
                        />
                        <div className="text-center text-sm font-bold">{formData.rating} Stars</div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium">Photo URL (Optional)</label>
                        <input
                            type="url"
                            placeholder="https://..."
                            className="border p-2 rounded w-full"
                            value={formData.photoUrl}
                            onChange={e => setFormData({ ...formData, photoUrl: e.target.value })}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium">Notes</label>
                        <textarea
                            className="border p-2 rounded w-full h-20"
                            placeholder="Too salty? Loved the sauce?"
                            value={formData.notes}
                            onChange={e => setFormData({ ...formData, notes: e.target.value })}
                        />
                    </div>

                    <button type="submit" className="w-full bg-emerald-600 text-white py-2 rounded hover:bg-emerald-700">
                        Save Log
                    </button>
                </form>
            </div>

            {/* History / Stats */}
            <div>
                <h2 className="text-xl font-bold mb-4 text-emerald-700">Recent Logs</h2>
                {loading ? <p>Loading...</p> : (
                    <div className="space-y-4">
                        {logs.length === 0 && <p className="text-slate-500">No meals logged yet.</p>}
                        {logs.map(log => (
                            <div key={log.id} className="bg-white p-4 rounded shadow-sm border-l-4 border-emerald-500">
                                <div className="flex justify-between">
                                    <span className="font-bold">{log.customFood || 'Unknown Meal'}</span>
                                    <span className="text-xs text-slate-500">{new Date(log.date).toLocaleDateString()}</span>
                                </div>
                                <div className="text-sm text-slate-600 mt-1">
                                    {log.notes && <p>"{log.notes}"</p>}
                                    <div className="flex items-center gap-2 mt-2">
                                        <span className="bg-emerald-100 text-emerald-800 text-xs px-2 py-1 rounded">
                                            {log.rating} / 5 Stars
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}

'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function ProfileForm({ isOnboarding = false }: { isOnboarding?: boolean }) {
    const router = useRouter()
    const [formData, setFormData] = useState({
        cuisinePrefs: '',
        dislikes: '',
        allergies: '',
        goals: '',
        activityLevel: 'Moderate'
    })
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetch('/api/profile')
            .then(res => res.json())
            .then(data => {
                if (data && data.id) {
                    setFormData({
                        cuisinePrefs: data.cuisinePrefs ? JSON.parse(data.cuisinePrefs).join(', ') : '',
                        dislikes: data.dislikes ? JSON.parse(data.dislikes).join(', ') : '',
                        allergies: data.allergies ? JSON.parse(data.allergies).join(', ') : '',
                        goals: data.goals ? JSON.stringify(JSON.parse(data.goals), null, 2) : '',
                        activityLevel: data.activityLevel || 'Moderate'
                    })
                }
                setLoading(false)
            })
            .catch((e) => {
                console.error(e)
                setLoading(false)
            })
    }, [])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)

        const payload = {
            cuisinePrefs: formData.cuisinePrefs.split(',').map(s => s.trim()).filter(Boolean),
            dislikes: formData.dislikes.split(',').map(s => s.trim()).filter(Boolean),
            allergies: formData.allergies.split(',').map(s => s.trim()).filter(Boolean),
            goals: formData.goals ? JSON.parse(formData.goals) : {},
            activityLevel: formData.activityLevel
        }

        try {
            const res = await fetch('/api/profile', {
                method: 'PUT',
                body: JSON.stringify(payload)
            })
            if (res.ok) {
                if (isOnboarding) {
                    router.push('/inventory')
                } else {
                    alert('Profile saved!')
                }
            } else {
                alert('Failed to save profile')
            }
        } catch (e) {
            alert('Error saving profile')
        } finally {
            setLoading(false)
        }
    }

    if (loading) return <div>Loading...</div>

    return (
        <form onSubmit={handleSubmit} className="space-y-4 max-w-lg mx-auto bg-white p-6 rounded shadow">
            <h2 className="text-2xl font-bold mb-4">{isOnboarding ? 'Welcome! Tell us about you' : 'Your Profile'}</h2>

            <div>
                <label className="block text-sm font-medium">Cuisine Preferences (comma separated)</label>
                <input
                    type="text"
                    className="border p-2 w-full rounded"
                    value={formData.cuisinePrefs}
                    onChange={e => setFormData({ ...formData, cuisinePrefs: e.target.value })}
                    placeholder="Italian, Mexican, Chinese"
                />
            </div>

            <div>
                <label className="block text-sm font-medium">Dislikes (comma separated)</label>
                <input
                    type="text"
                    className="border p-2 w-full rounded"
                    value={formData.dislikes}
                    onChange={e => setFormData({ ...formData, dislikes: e.target.value })}
                    placeholder="Cilantro, Olives"
                />
            </div>

            <div>
                <label className="block text-sm font-medium">Allergies (comma separated)</label>
                <input
                    type="text"
                    className="border p-2 w-full rounded"
                    value={formData.allergies}
                    onChange={e => setFormData({ ...formData, allergies: e.target.value })}
                    placeholder="Peanuts, Shellfish"
                />
            </div>

            <div>
                <label className="block text-sm font-medium">Goals (JSON)</label>
                <textarea
                    className="border p-2 w-full rounded h-24 font-mono text-sm"
                    value={formData.goals}
                    onChange={e => setFormData({ ...formData, goals: e.target.value })}
                    placeholder='{"type": "lose", "proteinTarget": 150}'
                />
            </div>

            <div>
                <label className="block text-sm font-medium">Activity Level</label>
                <select
                    className="border p-2 w-full rounded"
                    value={formData.activityLevel}
                    onChange={e => setFormData({ ...formData, activityLevel: e.target.value })}
                >
                    <option>Sedentary</option>
                    <option>Moderate</option>
                    <option>Active</option>
                </select>
            </div>

            <button
                type="submit"
                className="bg-emerald-600 text-white px-4 py-2 rounded hover:bg-emerald-700 w-full"
                disabled={loading}
            >
                {loading ? 'Saving...' : (isOnboarding ? 'Continue to Inventory' : 'Save Changes')}
            </button>
        </form>
    )
}

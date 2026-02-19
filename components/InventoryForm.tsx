'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function InventoryForm({ onItemAdded }: { onItemAdded: () => void }) {
    const [formData, setFormData] = useState({
        ingredientName: '',
        quantity: '',
        unit: 'g',
        expiryDate: ''
    })
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)

        try {
            const res = await fetch('/api/inventory', {
                method: 'POST',
                body: JSON.stringify(formData)
            })
            if (res.ok) {
                setFormData({ ingredientName: '', quantity: '', unit: 'g', expiryDate: '' })
                onItemAdded()
            } else {
                alert('Failed to add item')
            }
        } catch (e) {
            alert('Error adding item')
        } finally {
            setLoading(false)
        }
    }

    return (
        <form onSubmit={handleSubmit} className="bg-white p-4 rounded shadow mb-6 flex gap-4 items-end flex-wrap">
            <div className="flex-1 min-w-[200px]">
                <label className="block text-xs font-bold mb-1">Ingredient</label>
                <input
                    required
                    type="text"
                    className="border p-2 rounded w-full"
                    placeholder="e.g. Chicken Breast"
                    value={formData.ingredientName}
                    onChange={e => setFormData({ ...formData, ingredientName: e.target.value })}
                />
            </div>

            <div className="w-24">
                <label className="block text-xs font-bold mb-1">Qty</label>
                <input
                    required
                    type="number"
                    className="border p-2 rounded w-full"
                    value={formData.quantity}
                    onChange={e => setFormData({ ...formData, quantity: e.target.value })}
                />
            </div>

            <div className="w-24">
                <label className="block text-xs font-bold mb-1">Unit</label>
                <select
                    className="border p-2 rounded w-full bg-white"
                    value={formData.unit}
                    onChange={e => setFormData({ ...formData, unit: e.target.value })}
                >
                    <option value="g">g</option>
                    <option value="ml">ml</option>
                    <option value="pc">pc</option>
                    <option value="tbsp">tbsp</option>
                    <option value="tsp">tsp</option>
                    <option value="cup">cup</option>
                </select>
            </div>

            <div className="w-36">
                <label className="block text-xs font-bold mb-1">Expiry (Optional)</label>
                <input
                    type="date"
                    className="border p-2 rounded w-full"
                    value={formData.expiryDate}
                    onChange={e => setFormData({ ...formData, expiryDate: e.target.value })}
                />
            </div>

            <button
                type="submit"
                disabled={loading}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 h-[42px]"
            >
                {loading ? 'Adding...' : 'Add Item'}
            </button>
        </form>
    )
}

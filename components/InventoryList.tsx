'use client'

import { useState, useEffect } from 'react'

export default function InventoryList({ refreshTrigger }: { refreshTrigger: number }) {
    const [items, setItems] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    const fetchItems = () => {
        setLoading(true)
        fetch('/api/inventory')
            .then(res => res.json())
            .then(data => {
                setItems(data)
                setLoading(false)
            })
            .catch(e => {
                console.error(e)
                setLoading(false)
            })
    }

    useEffect(() => {
        fetchItems()
    }, [refreshTrigger])

    const deleteItem = async (id: string) => {
        if (!confirm('Are you sure?')) return
        try {
            const res = await fetch(`/api/inventory/${id}`, { method: 'DELETE' })
            if (res.ok) {
                fetchItems()
            }
        } catch (e) {
            alert('Failed to delete')
        }
    }

    if (loading) return <div className="text-center py-4">Loading inventory...</div>

    if (items.length === 0) {
        return <div className="text-center py-10 text-gray-500">Your inventory is empty. Add items above!</div>
    }

    return (
        <div className="bg-white rounded shadow overflow-hidden">
            <table className="w-full text-left">
                <thead className="bg-slate-100 border-b">
                    <tr>
                        <th className="p-3">Ingredient</th>
                        <th className="p-3">Quantity</th>
                        <th className="p-3">Expiry</th>
                        <th className="p-3 text-right">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {items.map((item: any) => (
                        <tr key={item.id} className="border-b hover:bg-slate-50">
                            <td className="p-3 font-medium">{item.ingredient?.name || 'Unknown'}</td>
                            <td className="p-3">{item.quantity} {item.unit}</td>
                            <td className={`p-3 ${getExpiryColor(item.expiryDate)}`}>
                                {item.expiryDate ? new Date(item.expiryDate).toLocaleDateString() : '-'}
                            </td>
                            <td className="p-3 text-right">
                                <button
                                    onClick={() => deleteItem(item.id)}
                                    className="text-red-500 hover:text-red-700 text-sm"
                                >
                                    Delete
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}

function getExpiryColor(dateString: string | null) {
    if (!dateString) return 'text-gray-600'
    const date = new Date(dateString)
    const now = new Date()
    const diffTime = date.getTime() - now.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

    if (diffDays < 0) return 'text-red-600 font-bold' // Expired
    if (diffDays <= 3) return 'text-orange-600 font-bold' // Expiring soon
    return 'text-green-700'
}

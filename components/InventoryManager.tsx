'use client'

import { useState } from 'react'
import InventoryForm from './InventoryForm'
import InventoryList from './InventoryList'

export default function InventoryManager() {
    const [refreshTrigger, setRefreshTrigger] = useState(0)
    const [scanning, setScanning] = useState(false)
    const [loading, setLoading] = useState(false) // Assuming loading state is needed based on the provided JSX
    const [showAddForm, setShowAddForm] = useState(false) // Assuming showAddForm state is needed based on the provided JSX

    async function handleScan(e: React.ChangeEvent<HTMLInputElement>) {
        if (!e.target.files?.[0]) return
        setScanning(true)
        const formData = new FormData()
        formData.append('file', e.target.files[0])

        try {
            const res = await fetch('/api/inventory/scan', {
                method: 'POST',
                body: formData
            })
            const data = await res.json()
            if (data.success) {
                // Add extracted items one by one
                for (const item of data.ingredients) {
                    await fetch('/api/inventory', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            ingredientName: item.name,
                            quantity: item.quantity,
                            unit: item.unit,
                            expiryDate: item.expiryDate
                        })
                    })
                }
                // Refresh list
                setRefreshTrigger(prev => prev + 1) // Use existing refreshTrigger
            } else {
                alert('Scan failed: ' + data.error)
            }
        } catch (error) {
            console.error(error)
            alert('Error scanning receipt')
        } finally {
            setScanning(false)
        }
    }

    // --- Render ---

    if (loading) return <div className="text-center p-8">Loading inventory...</div>

    return (
        <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-slate-800">Current Stock</h2>
                <div className="flex space-x-2">
                    <label className={`cursor-pointer bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition ${scanning ? 'opacity-50 pointer-events-none' : ''}`}>
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 0 1 5.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 0 0-1.134-.175 2.31 2.31 0 0 1-1.64-1.055l-.822-1.316a2.192 2.192 0 0 0-1.736-1.039 48.774 48.774 0 0 0-5.232 0 2.192 2.192 0 0 0-1.736 1.039l-.821 1.316Z" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0ZM18.75 10.5h.008v.008h-.008V10.5Z" />
                        </svg>
                        <span>{scanning ? 'Scanning...' : 'Scan Receipt'}</span>
                        <input type="file" accept="image/*" className="hidden" onChange={handleScan} disabled={scanning} />
                    </label>

                    <button
                        onClick={() => setShowAddForm(!showAddForm)}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition"
                    >
                        <span>+ Add Item</span>
                    </button>
                </div>
            </div>

            {showAddForm && (
                <div className="mb-8">
                    <h2 className="text-xl font-semibold mb-4 text-emerald-700">Add New Items</h2>
                    <InventoryForm onItemAdded={() => {
                        setRefreshTrigger(prev => prev + 1)
                        setShowAddForm(false) // Close form after adding
                    }} />
                </div>
            )}

            <h2 className="text-xl font-semibold mb-4 mt-8 text-emerald-700">Your Inventory</h2>
            <InventoryList refreshTrigger={refreshTrigger} />
        </div>
    )
}

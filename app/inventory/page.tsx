import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import InventoryManager from '@/components/InventoryManager'

export default async function InventoryPage() {
    const session = await getServerSession(authOptions)
    if (!session) redirect('/api/auth/signin')

    return (
        <div className="max-w-4xl mx-auto py-8">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-slate-800">My Kitchen Inventory</h1>
            </div>
            <InventoryManager />
        </div>
    )
}

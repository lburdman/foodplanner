import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import PlannerView from '@/components/PlannerView'

export default async function PlanPage() {
    const session = await getServerSession(authOptions)
    if (!session) redirect('/api/auth/signin')

    return (
        <div className="max-w-7xl mx-auto py-8 px-4">
            <h1 className="text-3xl font-bold text-emerald-800 mb-2">Weekly Meal Plan</h1>
            <p className="text-slate-500 mb-8">AI-generated based on your inventory expiry and nutrition goals.</p>
            <PlannerView />
        </div>
    )
}

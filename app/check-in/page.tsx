import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import DailyLog from '@/components/DailyLog'

export default async function CheckInPage() {
    const session = await getServerSession(authOptions)
    if (!session) redirect('/api/auth/signin')

    return (
        <div className="max-w-5xl mx-auto py-8 px-4">
            <h1 className="text-3xl font-bold text-slate-800 mb-2">Daily Check-in</h1>
            <p className="text-slate-500 mb-8">Track what you ate to help us learn your preferences.</p>
            <DailyLog />
        </div>
    )
}

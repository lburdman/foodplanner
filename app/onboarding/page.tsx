import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import ProfileForm from '@/components/ProfileForm'

export default async function OnboardingPage() {
    const session = await getServerSession(authOptions)
    if (!session) redirect('/api/auth/signin')

    return (
        <div className="max-w-4xl mx-auto py-10">
            <div className="mb-8 text-center">
                <h1 className="text-4xl font-bold mb-2 text-emerald-600">Welcome to MealAgent!</h1>
                <p className="text-slate-600">Let's set up your preferences to generate the best meal plans for you.</p>
            </div>
            <ProfileForm isOnboarding={true} />
        </div>
    )
}

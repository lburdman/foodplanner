import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import ProfileForm from '@/components/ProfileForm'
import ProfileChatbot from '@/components/ProfileChatbot'

export default async function ProfilePage() {
    const session = await getServerSession(authOptions)
    if (!session) redirect('/api/auth/signin')

    return (
        <div className="max-w-6xl mx-auto py-10 px-4">
            <h1 className="text-3xl font-bold mb-8 text-slate-800">Your Profile</h1>

            <div className="grid md:grid-cols-2 gap-8">
                <div>
                    <h2 className="text-xl font-semibold mb-4 text-emerald-700">AI Assistant</h2>
                    <p className="mb-4 text-slate-600 text-sm">Chat with our AI to update your preferences, allergies, or goals naturally.</p>
                    <ProfileChatbot />
                </div>

                <div>
                    <h2 className="text-xl font-semibold mb-4 text-emerald-700">Manual Settings</h2>
                    <p className="mb-4 text-slate-600 text-sm">Review and edit your details manually here.</p>
                    <ProfileForm />
                </div>
            </div>
        </div>
    )
}

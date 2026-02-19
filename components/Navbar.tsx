'use client'

import Link from 'next/link'
import { useSession, signIn, signOut } from 'next-auth/react'

export default function Navbar() {
    const { data: session } = useSession()

    return (
        <nav className="bg-slate-900 text-white p-4 shadow-md">
            <div className="container mx-auto flex justify-between items-center">
                <Link href="/" className="text-xl font-bold text-emerald-400">
                    MealAgent
                </Link>

                <div className="space-x-4 flex items-center">
                    {session ? (
                        <>
                            <Link href="/inventory" className="hover:text-emerald-300">Inventory</Link>
                            <Link href="/plan" className="hover:text-emerald-300">Meal Plan</Link>
                            <Link href="/check-in" className="hover:text-emerald-300">Check-in</Link>
                            <Link href="/explore" className="hover:text-emerald-300">Explore</Link>
                            <Link href="/profile" className="hover:text-emerald-300">Profile</Link>
                            <div className="flex items-center space-x-4">
                                <span className="text-slate-300">Hi, {session.user?.name}</span>
                                <button
                                    onClick={() => signOut()}
                                    className="bg-red-600 hover:bg-red-700 px-3 py-1 rounded text-sm"
                                >
                                    Sign Out
                                </button>
                            </div>
                        </>
                    ) : (
                        <button
                            onClick={() => signIn()}
                            className="bg-emerald-600 hover:bg-emerald-700 px-3 py-1 rounded text-sm"
                        >
                            Sign In
                        </button>
                    )}
                </div>
            </div>
        </nav>
    )
}

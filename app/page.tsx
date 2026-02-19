'use client'

import Link from 'next/link'
import { useSession } from 'next-auth/react'

export default function Home() {
  const { data: session } = useSession()

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center">
      <h1 className="text-5xl font-extrabold text-slate-900 mb-6">
        Smart Meal Planning <br />
        <span className="text-emerald-600">Powered by Your Inventory</span>
      </h1>

      <p className="text-xl text-slate-600 mb-10 max-w-2xl">
        Stop wasting food and wondering what to cook. MealAgent generates personalized weekly plans based on what you already have at home.
      </p>

      <div className="space-x-6">
        {session ? (
          <Link
            href="/inventory"
            className="bg-emerald-600 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-emerald-700 transition"
          >
            Go to Dashboard
          </Link>
        ) : (
          <>
            <Link
              href="/api/auth/signin"
              className="bg-emerald-600 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-emerald-700 transition"
            >
              Get Started
            </Link>
          </>
        )}
      </div>
    </div>
  )
}

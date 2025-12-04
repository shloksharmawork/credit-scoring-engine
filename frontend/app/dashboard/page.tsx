"use client"

import { useEffect, useState } from "react"
import api from "@/lib/api"
import { ScoreCard } from "@/components/dashboard/score-card"
import { ScoreHistory } from "@/components/dashboard/score-history"
import { Overview } from "@/components/dashboard/overview"
import { RecentTransactions } from "@/components/dashboard/recent-transactions"
import { Button } from "@/components/ui/button"
import { RefreshCw } from "lucide-react"
import { useRouter } from "next/navigation"

import { SpendingCharts } from "@/components/transactions/SpendingCharts"

export default function DashboardPage() {
    const router = useRouter()
    const [scoreData, setScoreData] = useState<any>(null)
    const [profile, setProfile] = useState<any>(null)
    const [summaryData, setSummaryData] = useState<any>(null)
    const [loading, setLoading] = useState(true)
    const [recalculating, setRecalculating] = useState(false)

    const fetchData = async () => {
        try {
            const [scoreRes, profileRes, summaryRes] = await Promise.all([
                api.get("/score"),
                api.get("/profile"),
                api.get("/transactions/summary")
            ])
            setScoreData(scoreRes.data)
            setProfile(profileRes.data)
            setSummaryData(summaryRes.data)
        } catch (error) {
            console.error("Failed to fetch data", error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchData()
    }, [])

    const handleRecalculate = async () => {
        setRecalculating(true)
        try {
            // Call API to recalculate (POST request usually triggers new calculation)
            // Assuming GET /score calculates fresh or we might need a specific endpoint.
            // Based on previous code, GET /score calls calculateScore which calls scoreUser.
            // So calling GET again should be enough, or we can force it.
            // Let's re-fetch.
            await fetchData()
        } catch (error) {
            console.error("Failed to recalculate", error)
        } finally {
            setRecalculating(false)
        }
    }

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-gray-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        )
    }

    const isProfileIncomplete = !profile || !profile.age || !profile.employmentType

    return (
        <div className="min-h-screen bg-gray-50 p-4 md:p-8">
            <div className="max-w-7xl mx-auto space-y-8">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-secondary">Dashboard</h1>
                        <p className="text-gray-500">Welcome back, here&apos;s your financial overview.</p>
                    </div>
                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            onClick={() => router.push('/dashboard/transactions')}
                        >
                            Transactions
                        </Button>
                        <Button
                            variant="outline"
                            onClick={() => router.push('/dashboard/profile')}
                        >
                            Edit Profile
                        </Button>
                        <Button
                            variant="outline"
                            onClick={() => router.push('/dashboard/accounts')}
                        >
                            Manage Accounts
                        </Button>
                        <Button
                            onClick={handleRecalculate}
                            disabled={recalculating}
                            className="bg-primary hover:bg-blue-700 shadow-md"
                        >
                            <RefreshCw className={`mr-2 h-4 w-4 ${recalculating ? 'animate-spin' : ''}`} />
                            {recalculating ? 'Recalculating...' : 'Recalculate Score'}
                        </Button>
                    </div>
                </div>

                {/* Profile Completion Reminder */}
                {isProfileIncomplete && (
                    <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-md flex justify-between items-center">
                        <div className="flex items-center">
                            <div className="flex-shrink-0">
                                <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                </svg>
                            </div>
                            <div className="ml-3">
                                <p className="text-sm text-yellow-700">
                                    ❗ Complete your profile to improve score accuracy.
                                </p>
                            </div>
                        </div>
                        <Button variant="link" onClick={() => router.push('/dashboard/profile')} className="text-yellow-700 font-bold">
                            Update Now
                        </Button>
                    </div>
                )}

                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {/* Left Column: Score Card */}
                    {scoreData && (
                        <ScoreCard
                            score={scoreData.score}
                            riskBand={scoreData.riskBand}
                            factors={scoreData.reasons}
                        />
                    )}

                    {/* Right Column: History & Overview */}
                    <div className="col-span-1 md:col-span-2 space-y-6">
                        <ScoreHistory />
                        <div className="grid gap-6 md:grid-cols-2">
                            <Overview />
                            <RecentTransactions />
                        </div>
                    </div>
                </div>

                {/* Monthly Spending Overview */}
                {summaryData && (
                    <div className="space-y-4">
                        <h2 className="text-xl font-bold text-secondary">Monthly Spending Overview</h2>
                        <SpendingCharts
                            monthlyTotals={summaryData.monthlyTotals}
                            categories={summaryData.categories}
                        />
                    </div>
                )}
            </div>
        </div>
    )
}

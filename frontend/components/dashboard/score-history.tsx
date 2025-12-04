"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import api from "@/lib/api"
import { History } from "lucide-react"

interface ScoreHistoryItem {
    score: number
    date: string
    fullDate: string
}

export function ScoreHistory() {
    const [data, setData] = useState<ScoreHistoryItem[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                console.log("Fetching score history...")
                const res = await api.get("/score/history")
                console.log("Raw history response:", res.data)

                if (!Array.isArray(res.data)) {
                    console.error("History data is not an array:", res.data)
                    return
                }

                // Format data for chart
                const formattedData = res.data.map((item: any) => {
                    const date = new Date(item.createdAt)
                    return {
                        score: item.score,
                        date: date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }), // e.g. "Nov 27"
                        fullDate: date.toISOString()
                    }
                }).reverse() // Show oldest to newest

                console.log("Formatted history data:", formattedData)
                setData(formattedData)
            } catch (error) {
                console.error("Failed to fetch history", error)
            } finally {
                setLoading(false)
            }
        }
        fetchHistory()
    }, [])

    if (loading) {
        return (
            <Card className="col-span-1 md:col-span-2 lg:col-span-2 shadow-lg">
                <CardContent className="h-[300px] flex items-center justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </CardContent>
            </Card>
        )
    }

    if (data.length === 0) {
        return (
            <Card className="col-span-1 md:col-span-2 lg:col-span-2 shadow-lg">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-secondary">
                        <History className="h-5 w-5" />
                        Score History
                    </CardTitle>
                </CardHeader>
                <CardContent className="h-[300px] flex items-center justify-center text-gray-500">
                    No score history available yet.
                </CardContent>
            </Card>
        )
    }

    return (
        <Card className="col-span-1 md:col-span-2 lg:col-span-2 shadow-lg">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-secondary">
                    <History className="h-5 w-5" />
                    Score History
                </CardTitle>
            </CardHeader>
            <CardContent className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                        <XAxis
                            dataKey="date"
                            stroke="#6b7280"
                            fontSize={12}
                            tickLine={false}
                            axisLine={false}
                        />
                        <YAxis
                            domain={['auto', 'auto']} // Let it scale automatically
                            stroke="#6b7280"
                            fontSize={12}
                            tickLine={false}
                            axisLine={false}
                        />
                        <Tooltip
                            contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        />
                        <Line
                            type="monotone"
                            dataKey="score"
                            stroke="#016FD0"
                            strokeWidth={3}
                            dot={{ fill: '#016FD0', strokeWidth: 2 }}
                            activeDot={{ r: 6, fill: '#00C2FF' }}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
    )
}

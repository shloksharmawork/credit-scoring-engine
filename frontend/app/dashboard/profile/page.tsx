"use client"

import { useEffect, useState } from "react"
import api from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { User, Briefcase, Building, DollarSign } from "lucide-react"
import { ScoreCard } from "@/components/dashboard/score-card"

export default function ProfilePage() {
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [profile, setProfile] = useState({
        fullName: "",
        age: "",
        employmentType: "SALARIED",
        monthlyIncome: "",
        currentEMI: "",
        city: ""
    })
    const [updateResult, setUpdateResult] = useState<{
        score: number
        riskBand: string
        reasons: string[]
    } | null>(null)

    useEffect(() => {
        fetchProfile()
    }, [])

    const fetchProfile = async () => {
        try {
            const res = await api.get("/profile")
            if (res.data) {
                setProfile({
                    fullName: res.data.fullName || "",
                    age: res.data.age || "",
                    employmentType: res.data.employmentType || "SALARIED",
                    monthlyIncome: res.data.monthlyIncome || "",
                    currentEMI: res.data.currentEMI || "",
                    city: res.data.city || ""
                })
            }
        } catch (error) {
            console.error("Failed to fetch profile", error)
        } finally {
            setLoading(false)
        }
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setProfile({ ...profile, [e.target.name]: e.target.value })
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setSaving(true)
        setUpdateResult(null)
        try {
            // Convert string inputs to numbers for validation
            const payload = {
                fullName: profile.fullName,
                age: Number(profile.age),
                employmentType: profile.employmentType,
                monthlyIncome: Number(profile.monthlyIncome),
                currentEMI: Number(profile.currentEMI),
                city: profile.city
            }

            const res = await api.put("/profile", payload)
            // Expecting res.data to contain { profile, score, riskBand, reasons }
            if (res.data && res.data.score) {
                setUpdateResult({
                    score: res.data.score,
                    riskBand: res.data.riskBand,
                    reasons: res.data.reasons || []
                })
                // Also update local profile state if needed, though we just sent it
                if (res.data.profile) {
                    setProfile({
                        fullName: res.data.profile.fullName || "",
                        age: res.data.profile.age || "",
                        employmentType: res.data.profile.employmentType || "SALARIED",
                        monthlyIncome: res.data.profile.monthlyIncome || "",
                        currentEMI: res.data.profile.currentEMI || "",
                        city: res.data.profile.city || ""
                    })
                }
            }
            // alert("Profile updated successfully!") // Removed alert in favor of UI feedback
        } catch (error) {
            console.error("Failed to update profile", error)
            alert("Failed to update profile")
        } finally {
            setSaving(false)
        }
    }

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-gray-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gray-50 p-4 md:p-8">
            <div className="max-w-4xl mx-auto space-y-8">
                <div>
                    <h1 className="text-3xl font-bold text-secondary">My Profile</h1>
                    <p className="text-muted-foreground">Complete your profile to get an accurate credit score.</p>
                </div>

                <div className="grid gap-8 md:grid-cols-3">
                    <div className="md:col-span-2">
                        <Card>
                            <CardHeader>
                                <CardTitle>Personal & Financial Details</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <form onSubmit={handleSubmit} className="space-y-6">
                                    <div className="grid gap-4 md:grid-cols-2">
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium">Full Name</label>
                                            <div className="relative">
                                                <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                                <Input
                                                    name="fullName"
                                                    value={profile.fullName}
                                                    onChange={handleChange}
                                                    className="pl-10"
                                                    placeholder="John Doe"
                                                    required
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium">Age</label>
                                            <Input
                                                name="age"
                                                type="number"
                                                value={profile.age}
                                                onChange={handleChange}
                                                placeholder="30"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">Employment Type</label>
                                        <div className="relative">
                                            <Briefcase className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                            <select
                                                name="employmentType"
                                                value={profile.employmentType}
                                                onChange={handleChange}
                                                className="w-full rounded-md border border-input bg-background pl-10 pr-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                            >
                                                <option value="SALARIED">Salaried</option>
                                                <option value="BUSINESS">Business / Self-Employed</option>
                                                <option value="RETIRED">Retired</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="grid gap-4 md:grid-cols-2">
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium">Monthly Income</label>
                                            <div className="relative">
                                                <DollarSign className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                                <Input
                                                    name="monthlyIncome"
                                                    type="number"
                                                    value={profile.monthlyIncome}
                                                    onChange={handleChange}
                                                    className="pl-10"
                                                    placeholder="5000"
                                                    required
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium">Current Total EMI</label>
                                            <div className="relative">
                                                <DollarSign className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                                <Input
                                                    name="currentEMI"
                                                    type="number"
                                                    value={profile.currentEMI}
                                                    onChange={handleChange}
                                                    className="pl-10"
                                                    placeholder="0"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">City</label>
                                        <div className="relative">
                                            <Building className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                            <Input
                                                name="city"
                                                value={profile.city}
                                                onChange={handleChange}
                                                className="pl-10"
                                                placeholder="New York"
                                            />
                                        </div>
                                    </div>

                                    <div className="flex justify-end pt-4">
                                        <Button type="submit" disabled={saving} className="bg-primary hover:bg-blue-700">
                                            {saving ? "Saving..." : "Save & Update Score"}
                                        </Button>
                                    </div>
                                </form>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Score Result Side Panel */}
                    <div className="md:col-span-1">
                        {updateResult ? (
                            <div className="space-y-4 animate-in fade-in slide-in-from-right duration-500">
                                <div className="bg-green-50 border border-green-200 text-green-700 p-4 rounded-md">
                                    <p className="font-bold">Profile Updated!</p>
                                    <p className="text-sm">Your credit score has been recalculated based on your new profile.</p>
                                </div>
                                <ScoreCard
                                    score={updateResult.score}
                                    riskBand={updateResult.riskBand}
                                    factors={updateResult.reasons}
                                />
                            </div>
                        ) : (
                            <div className="bg-blue-50 border border-blue-200 text-blue-700 p-4 rounded-md">
                                <p className="font-bold">Did you know?</p>
                                <p className="text-sm mt-2">Updating your profile with accurate income and employment details is the fastest way to get a precise credit score.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

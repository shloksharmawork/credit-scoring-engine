"use client"

import { useEffect, useState } from "react"
import api from "@/lib/api"
import { AccountCard } from "@/components/accounts/AccountCard"
import { AddAccountModal } from "@/components/accounts/AddAccountModal"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"

export default function AccountsPage() {
    const [accounts, setAccounts] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [isModalOpen, setIsModalOpen] = useState(false)

    const fetchAccounts = async () => {
        try {
            const res = await api.get("/accounts")
            setAccounts(res.data)
        } catch (error) {
            console.error("Failed to fetch accounts", error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchAccounts()
    }, [])

    return (
        <div className="min-h-screen bg-gray-50 p-4 md:p-8">
            <div className="max-w-7xl mx-auto space-y-8">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight text-secondary">Your Accounts</h1>
                        <p className="text-muted-foreground">Manage your bank accounts and credit cards.</p>
                    </div>
                    <Button onClick={() => setIsModalOpen(true)} className="bg-primary hover:bg-blue-700">
                        <Plus className="mr-2 h-4 w-4" /> Add Account
                    </Button>
                </div>

                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                    </div>
                ) : accounts.length === 0 ? (
                    <div className="text-center py-12 bg-white rounded-lg border border-dashed">
                        <p className="text-muted-foreground">No accounts found. Add one to get started.</p>
                    </div>
                ) : (
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {accounts.map((acc) => (
                            <AccountCard
                                key={acc.id}
                                id={acc.id}
                                type={acc.type}
                                balance={acc.balance}
                                creditLimit={acc.creditLimit}
                                openedAt={acc.openedAt}
                            />
                        ))}
                    </div>
                )}

                <AddAccountModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onSuccess={fetchAccounts}
                />
            </div>
        </div>
    )
}

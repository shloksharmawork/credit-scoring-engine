"use client"

import { useEffect, useState } from "react"
import api from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TransactionList } from "@/components/transactions/TransactionList"
import { AddTransactionModal } from "@/components/transactions/AddTransactionModal"
import { Filter, Plus } from "lucide-react"

export default function TransactionsPage() {
    const [transactions, setTransactions] = useState<any[]>([])
    const [accounts, setAccounts] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [isAddModalOpen, setIsAddModalOpen] = useState(false)

    // Filters
    const [filterAccount, setFilterAccount] = useState("ALL")
    const [filterCategory, setFilterCategory] = useState("ALL")
    const [filterMonth, setFilterMonth] = useState("ALL")

    const fetchData = async () => {
        setLoading(true)
        try {
            // Fetch accounts first
            const accountsRes = await api.get("/accounts")
            setAccounts(accountsRes.data)

            // Fetch transactions for all accounts
            // Since backend doesn't support bulk fetch yet, we fetch per account
            const txPromises = accountsRes.data.map((acc: any) =>
                api.get(`/transactions?accountId=${acc.id}`).then(res => res.data)
            )
            const txResults = await Promise.all(txPromises)
            const allTransactions = txResults.flat().sort((a: any, b: any) =>
                new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
            )
            setTransactions(allTransactions)
        } catch (error) {
            console.error("Failed to fetch data", error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchData()
    }, [])

    // Derived state for filters
    const categories = Array.from(new Set(transactions.map((t: any) => t.category)))
    const months = Array.from(new Set(transactions.map((t: any) => {
        const date = new Date(t.timestamp)
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
    }))).sort().reverse()

    const filteredTransactions = transactions.filter(tx => {
        if (filterAccount !== "ALL" && tx.accountId !== filterAccount) return false
        if (filterCategory !== "ALL" && tx.category !== filterCategory) return false
        if (filterMonth !== "ALL") {
            const txMonth = `${new Date(tx.timestamp).getFullYear()}-${String(new Date(tx.timestamp).getMonth() + 1).padStart(2, '0')}`
            if (txMonth !== filterMonth) return false
        }
        return true
    })

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-gray-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gray-50 p-4 md:p-8">
            <div className="max-w-7xl mx-auto space-y-8">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-secondary">Transactions</h1>
                        <p className="text-gray-500">View and manage your financial activity.</p>
                    </div>
                    <Button onClick={() => setIsAddModalOpen(true)} className="bg-primary hover:bg-blue-700">
                        <Plus className="mr-2 h-4 w-4" /> Add Transaction
                    </Button>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Filter className="h-5 w-5" /> Filters
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid gap-4 md:grid-cols-3">
                            <div>
                                <label className="block text-sm font-medium mb-1">Account</label>
                                <select
                                    value={filterAccount}
                                    onChange={(e) => setFilterAccount(e.target.value)}
                                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                >
                                    <option value="ALL">All Accounts</option>
                                    {accounts.map(acc => (
                                        <option key={acc.id} value={acc.id}>{acc.type} - ${acc.balance}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Category</label>
                                <select
                                    value={filterCategory}
                                    onChange={(e) => setFilterCategory(e.target.value)}
                                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                >
                                    <option value="ALL">All Categories</option>
                                    {categories.map(cat => (
                                        <option key={cat} value={cat}>{cat}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Month</label>
                                <select
                                    value={filterMonth}
                                    onChange={(e) => setFilterMonth(e.target.value)}
                                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                >
                                    <option value="ALL">All Months</option>
                                    {months.map(month => (
                                        <option key={month} value={month}>{month}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <TransactionList transactions={filteredTransactions} />

                <AddTransactionModal
                    isOpen={isAddModalOpen}
                    onClose={() => setIsAddModalOpen(false)}
                    onSuccess={fetchData}
                    accounts={accounts}
                />
            </div>
        </div>
    )
}

"use client"

import { useEffect, useState } from "react"
import api from "@/lib/api"
import { TransactionList } from "@/components/transactions/TransactionList"
import { AddTransactionModal } from "@/components/transactions/AddTransactionModal"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Plus } from "lucide-react"
import { useRouter } from "next/navigation"

export default function AccountDetailsPage({ params }: { params: { id: string } }) {
    const router = useRouter()
    const [account, setAccount] = useState<any>(null)
    const [transactions, setTransactions] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [isModalOpen, setIsModalOpen] = useState(false)

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch account details (we might need a specific endpoint or filter from list, 
                // but for now let's assume we can get it from the list or add a getById endpoint.
                // Since we don't have getById in frontend api yet, let's fetch all and find.
                // Ideally backend should have GET /accounts/:id
                const accRes = await api.get("/accounts")
                const foundAccount = accRes.data.find((a: any) => a.id === params.id)
                setAccount(foundAccount)

                if (foundAccount) {
                    const txRes = await api.get(`/transactions?accountId=${params.id}`)
                    setTransactions(txRes.data)
                }
            } catch (error) {
                console.error("Failed to fetch data", error)
            } finally {
                setLoading(false)
            }
        }

        fetchData()
    }, [params.id])

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-gray-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        )
    }

    if (!account) {
        return (
            <div className="min-h-screen bg-gray-50 p-8 flex flex-col items-center justify-center">
                <h1 className="text-2xl font-bold mb-4">Account not found</h1>
                <Button onClick={() => router.back()}>Go Back</Button>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gray-50 p-4 md:p-8">
            <div className="max-w-4xl mx-auto space-y-8">
                <Button variant="ghost" onClick={() => router.back()} className="pl-0 hover:pl-2 transition-all">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back to Accounts
                </Button>

                <div className="flex justify-between items-start">
                    <div>
                        <h1 className="text-3xl font-bold text-secondary">{account.type.replace('_', ' ')}</h1>
                        <p className="text-muted-foreground">Account ID: {account.id}</p>
                    </div>
                    <div className="text-right">
                        <div className="text-3xl font-bold text-primary">
                            {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(account.balance)}
                        </div>
                        <p className="text-sm text-muted-foreground">Current Balance</p>
                    </div>
                </div>

                <div className="flex justify-end">
                    <Button onClick={() => setIsModalOpen(true)} className="bg-primary hover:bg-blue-700">
                        <Plus className="mr-2 h-4 w-4" /> Add Transaction
                    </Button>
                </div>

                <TransactionList transactions={transactions} />

                <AddTransactionModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onSuccess={() => {
                        // Re-fetch data
                        const fetchData = async () => {
                            try {
                                const accRes = await api.get("/accounts")
                                const foundAccount = accRes.data.find((a: any) => a.id === params.id)
                                setAccount(foundAccount)

                                if (foundAccount) {
                                    const txRes = await api.get(`/transactions?accountId=${params.id}`)
                                    setTransactions(txRes.data)
                                }
                            } catch (error) {
                                console.error("Failed to fetch data", error)
                            }
                        }
                        fetchData()
                    }}
                    accountId={account.id}
                />
            </div>
        </div>
    )
}

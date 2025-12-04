import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { X } from "lucide-react"
import api from "@/lib/api"

interface AddTransactionModalProps {
    isOpen: boolean
    onClose: () => void
    onSuccess: () => void
    accountId?: string
    accounts?: { id: string; type: string; balance: number }[]
}

export function AddTransactionModal({ isOpen, onClose, onSuccess, accountId, accounts }: AddTransactionModalProps) {
    const [loading, setLoading] = useState(false)
    const [selectedAccountId, setSelectedAccountId] = useState(accountId || "")
    const [type, setType] = useState("DEBIT")
    const [amount, setAmount] = useState("")
    const [category, setCategory] = useState("General")
    const [merchant, setMerchant] = useState("")
    const [location, setLocation] = useState("")

    if (!isOpen) return null

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!selectedAccountId) {
            alert("Please select an account")
            return
        }
        setLoading(true)
        try {
            await api.post("/transactions", {
                accountId: selectedAccountId,
                type,
                amount: Number(amount),
                category,
                merchant,
                location
            })
            onSuccess()
            onClose()
        } catch (error) {
            console.error("Failed to create transaction", error)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="bg-white rounded-lg shadow-lg w-full max-w-md p-6 relative">
                <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-gray-700">
                    <X className="h-4 w-4" />
                </button>
                <h2 className="text-xl font-bold mb-4">Add Transaction</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    {!accountId && accounts && (
                        <div>
                            <label className="block text-sm font-medium mb-1">Account</label>
                            <select
                                value={selectedAccountId}
                                onChange={(e) => setSelectedAccountId(e.target.value)}
                                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                required
                            >
                                <option value="">Select Account</option>
                                {accounts.map(acc => (
                                    <option key={acc.id} value={acc.id}>{acc.type} - ${acc.balance}</option>
                                ))}
                            </select>
                        </div>
                    )}

                    <div>
                        <label className="block text-sm font-medium mb-1">Type</label>
                        <select
                            value={type}
                            onChange={(e) => setType(e.target.value)}
                            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                        >
                            <option value="DEBIT">Debit (Spend/Withdrawal)</option>
                            <option value="CREDIT">Credit (Deposit/Payment)</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Amount</label>
                        <Input
                            type="number"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            placeholder="0.00"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Merchant / Description</label>
                        <Input
                            type="text"
                            value={merchant}
                            onChange={(e) => setMerchant(e.target.value)}
                            placeholder="e.g. Starbucks, Salary"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Location (Optional)</label>
                        <Input
                            type="text"
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            placeholder="e.g. New York, NY"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Category</label>
                        <Input
                            type="text"
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            placeholder="e.g. Food, Income"
                        />
                    </div>

                    <div className="flex justify-end gap-2 mt-6">
                        <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
                        <Button type="submit" disabled={loading}>
                            {loading ? "Adding..." : "Add Transaction"}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    )
}

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { X } from "lucide-react"
import api from "@/lib/api"

interface AddAccountModalProps {
    isOpen: boolean
    onClose: () => void
    onSuccess: () => void
}

export function AddAccountModal({ isOpen, onClose, onSuccess }: AddAccountModalProps) {
    const [loading, setLoading] = useState(false)
    const [type, setType] = useState("CHECKING")
    const [creditLimit, setCreditLimit] = useState("")

    if (!isOpen) return null

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        try {
            await api.post("/accounts", {
                type,
                creditLimit: type === "CREDIT_CARD" || type === "LOAN" ? Number(creditLimit) : undefined
            })
            onSuccess()
            onClose()
        } catch (error) {
            console.error("Failed to create account", error)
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
                <h2 className="text-xl font-bold mb-4">Add New Account</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">Account Type</label>
                        <select
                            value={type}
                            onChange={(e) => setType(e.target.value)}
                            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                        >
                            <option value="CHECKING">Checking</option>
                            <option value="SAVINGS">Savings</option>
                            <option value="CREDIT_CARD">Credit Card</option>
                            <option value="LOAN">Loan</option>
                        </select>
                    </div>

                    {(type === "CREDIT_CARD" || type === "LOAN") && (
                        <div>
                            <label className="block text-sm font-medium mb-1">Credit Limit / Loan Amount</label>
                            <Input
                                type="number"
                                value={creditLimit}
                                onChange={(e) => setCreditLimit(e.target.value)}
                                placeholder="5000"
                                required
                            />
                        </div>
                    )}

                    <div className="flex justify-end gap-2 mt-6">
                        <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
                        <Button type="submit" disabled={loading}>
                            {loading ? "Adding..." : "Add Account"}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    )
}

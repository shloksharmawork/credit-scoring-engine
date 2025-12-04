import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CreditCard, Landmark, Banknote } from "lucide-react"

interface AccountCardProps {
    id: string
    type: "CHECKING" | "SAVINGS" | "CREDIT_CARD" | "LOAN"
    creditLimit?: number
    balance: number
    openedAt: string
}

export function AccountCard({ id, type, creditLimit, balance, openedAt }: AccountCardProps) {
    const getIcon = () => {
        switch (type) {
            case "CREDIT_CARD": return <CreditCard className="h-4 w-4 text-muted-foreground" />
            case "LOAN": return <Banknote className="h-4 w-4 text-muted-foreground" />
            default: return <Landmark className="h-4 w-4 text-muted-foreground" />
        }
    }

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount)
    }

    return (
        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => window.location.href = `/dashboard/accounts/${id}`}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                    {type.replace('_', ' ')}
                </CardTitle>
                {getIcon()}
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(balance)}</div>
                <p className="text-xs text-muted-foreground">
                    {type === 'CREDIT_CARD' && creditLimit ? `Limit: ${formatCurrency(creditLimit)}` : 'Available Balance'}
                </p>
                <p className="text-xs text-muted-foreground mt-2">
                    Opened: {new Date(openedAt).toLocaleDateString()}
                </p>
            </CardContent>
        </Card>
    )
}

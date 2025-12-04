import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function RecentTransactions() {
    return (
        <Card className="col-span-1">
            <CardHeader>
                <CardTitle>Recent Transactions</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="space-y-8">
                    <div className="flex items-center">
                        <div className="ml-4 space-y-1">
                            <p className="text-sm font-medium leading-none">Grocery Store</p>
                            <p className="text-sm text-muted-foreground">Groceries</p>
                        </div>
                        <div className="ml-auto font-medium">-$120.00</div>
                    </div>
                    <div className="flex items-center">
                        <div className="ml-4 space-y-1">
                            <p className="text-sm font-medium leading-none">Gas Station</p>
                            <p className="text-sm text-muted-foreground">Transport</p>
                        </div>
                        <div className="ml-auto font-medium">-$45.00</div>
                    </div>
                    <div className="flex items-center">
                        <div className="ml-4 space-y-1">
                            <p className="text-sm font-medium leading-none">Online Subscription</p>
                            <p className="text-sm text-muted-foreground">Entertainment</p>
                        </div>
                        <div className="ml-auto font-medium">-$15.00</div>
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertCircle, CheckCircle, TrendingUp } from "lucide-react"

interface ScoreCardProps {
    score: number
    riskBand: string
    factors: string[]
}

export function ScoreCard({ score, riskBand, factors }: ScoreCardProps) {
    // Determine color based on risk band
    const getColor = (band: string) => {
        switch (band) {
            case 'LOW': return 'text-green-500 stroke-green-500';
            case 'MEDIUM': return 'text-yellow-500 stroke-yellow-500';
            case 'HIGH': return 'text-red-500 stroke-red-500';
            default: return 'text-gray-500 stroke-gray-500';
        }
    }

    const colorClass = getColor(riskBand);

    // Calculate circle progress
    const radius = 80;
    const circumference = 2 * Math.PI * radius;
    // Normalize score (300-900) to percentage (0-100)
    const percentage = Math.max(0, Math.min(100, ((score - 300) / 600) * 100));
    const strokeDashoffset = circumference - (percentage / 100) * circumference;

    return (
        <Card className="col-span-1 md:col-span-2 lg:col-span-1 shadow-lg border-t-4 border-t-primary">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-secondary">
                    <TrendingUp className="h-5 w-5" />
                    Credit Score
                </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center space-y-6">
                {/* Circular Gauge */}
                <div className="relative flex items-center justify-center">
                    <svg className="transform -rotate-90 w-48 h-48">
                        <circle
                            className="text-gray-200"
                            strokeWidth="12"
                            stroke="currentColor"
                            fill="transparent"
                            r={radius}
                            cx="96"
                            cy="96"
                        />
                        <circle
                            className={`${colorClass} transition-all duration-1000 ease-out`}
                            strokeWidth="12"
                            strokeDasharray={circumference}
                            strokeDashoffset={strokeDashoffset}
                            strokeLinecap="round"
                            stroke="currentColor"
                            fill="transparent"
                            r={radius}
                            cx="96"
                            cy="96"
                        />
                    </svg>
                    <div className="absolute flex flex-col items-center">
                        <span className={`text-5xl font-bold ${colorClass.split(' ')[0]}`}>
                            {score}
                        </span>
                        <span className="text-sm font-medium text-gray-500 mt-1">
                            {riskBand} RISK
                        </span>
                    </div>
                </div>

                {/* Risk Factors */}
                <div className="w-full space-y-3">
                    <h4 className="text-sm font-semibold text-gray-700 uppercase tracking-wider">Top Factors</h4>
                    <div className="space-y-2">
                        {factors && factors.length > 0 ? (
                            factors.map((factor, index) => {
                                const isPositive = factor.includes('Reward') || factor.includes('Excellent') || factor.includes('Low Risk');
                                return (
                                    <div key={index} className={`flex items-start gap-2 text-sm p-2 rounded ${isPositive ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                                        {isPositive ? (
                                            <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
                                        ) : (
                                            <AlertCircle className="h-4 w-4 text-red-600 mt-0.5 shrink-0" />
                                        )}
                                        <span>{factor}</span>
                                    </div>
                                )
                            })
                        ) : (
                            <div className="flex items-center gap-2 text-sm text-green-600 bg-green-50 p-2 rounded">
                                <CheckCircle className="h-4 w-4" />
                                <span>No negative factors detected</span>
                            </div>
                        )}
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}

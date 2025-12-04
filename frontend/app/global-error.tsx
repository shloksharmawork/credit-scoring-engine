'use client'

import { Button } from "@/components/ui/button"

export default function GlobalError({
    error,
    reset,
}: {
    error: Error & { digest?: string }
    reset: () => void
}) {
    return (
        <html>
            <body>
                <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 p-4">
                    <div className="text-center space-y-4">
                        <h2 className="text-2xl font-bold text-red-600">Critical Error</h2>
                        <p className="text-gray-600">A critical error occurred. Please refresh the page.</p>
                        <Button onClick={() => reset()}>Try again</Button>
                    </div>
                </div>
            </body>
        </html>
    )
}

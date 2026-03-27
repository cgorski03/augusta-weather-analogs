import { createFileRoute } from '@tanstack/react-router'
import { Card, CardContent } from '#/components/ui/card'

export const Route = createFileRoute('/about')({
  component: About,
})

function About() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl px-4 py-10 sm:px-6">
      <Card className="w-full border-border/70 bg-card/95 shadow-[0_16px_40px_rgba(15,77,50,0.05)]">
        <CardContent className="px-5 py-5 text-sm leading-7 text-muted-foreground">
          Tournament Analog Finder MVP. Use the home page to run same-tournament
          historical weather analog backtests.
        </CardContent>
      </Card>
    </main>
  )
}

import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/about')({
  component: About,
})

function About() {
  return (
    <main className="page-wrap px-4 py-10">
      <section className="panel rounded-[1.2rem] px-5 py-5 text-sm leading-7 text-[var(--ink-soft)]">
        Tournament Analog Finder MVP. Use the home page to run same-tournament
        historical weather analog backtests.
      </section>
    </main>
  )
}

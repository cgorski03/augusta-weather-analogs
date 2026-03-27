import { createFileRoute } from '@tanstack/react-router'
import { AnalogFinderPage } from '#/components/analog-finder/analog-finder-page'

export const Route = createFileRoute('/')({ component: App })

function App() {
  return <AnalogFinderPage />
}

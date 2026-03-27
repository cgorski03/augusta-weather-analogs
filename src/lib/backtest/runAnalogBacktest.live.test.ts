import { describe, expect, it } from 'vitest'
import { runAnalogBacktest } from './runAnalogBacktest'

describe('runAnalogBacktest live smoke test', () => {
  it(
    'returns analogs for Valspar 2025',
    async () => {
      const result = await runAnalogBacktest('valspar', 2025)

      console.log(
        JSON.stringify(
          {
            targetYear: result.targetYear,
            targetProfile: result.targetProfile,
            topAnalogs: result.analogs.slice(0, 5).map((analog) => ({
              year: analog.year,
              similarityScore: analog.similarityScore,
              distance: analog.distance,
            })),
          },
          null,
          2,
        ),
      )

      expect(result.targetYear).toBe(2025)
      expect(Array.isArray(result.analogs)).toBe(true)
    },
    60_000,
  )
})

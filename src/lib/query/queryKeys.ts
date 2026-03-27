import type { TournamentId } from "#/lib/analog/types";

export const analogFinderQueryKeys = {
  all: ["analog-finder"] as const,
  backtests: () => [...analogFinderQueryKeys.all, "backtests"] as const,
  backtest: (input: { tournamentId: TournamentId; targetYear: number }) =>
    [...analogFinderQueryKeys.backtests(), input] as const,
  mutations: () => [...analogFinderQueryKeys.all, "mutations"] as const,
  runBacktest: () =>
    [...analogFinderQueryKeys.mutations(), "run-backtest"] as const,
};

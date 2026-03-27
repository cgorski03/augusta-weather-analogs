import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import type { TournamentId } from "#/lib/analog/types";
import { runAnalogBacktestRpc } from "#/lib/backtest/runAnalogBacktestRpc";
import { analogFinderQueryKeys } from "#/lib/query/queryKeys";

export type RunAnalogBacktestVariables = {
  tournamentId: TournamentId;
  targetYear: number;
};

export function useAnalogBacktestMutation() {
  const queryClient = useQueryClient();
  const runBacktest = useServerFn(runAnalogBacktestRpc);

  return useMutation({
    mutationKey: analogFinderQueryKeys.runBacktest(),
    mutationFn: async (variables: RunAnalogBacktestVariables) => {
      return runBacktest({ data: variables });
    },
    onSuccess: (data, variables) => {
      queryClient.setQueryData(analogFinderQueryKeys.backtest(variables), data);
    },
  });
}

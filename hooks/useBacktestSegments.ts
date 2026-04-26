import { useState, useEffect, useCallback } from "react";
import { apiFetch } from "@/utils/api";

export interface BacktestTargetRow {
  target: string;
  model_type: string;
  mae: number | null;
  rmse: number | null;
  bias: number | null;
  winner_accuracy: number | null;
  n_samples: number | null;
}

export interface BacktestPlayerSegmentRow {
  segment_type: string;
  segment_value: string;
  target: string;
  model_type: string;
  mae: number | null;
  rmse: number | null;
  bias: number | null;
  n_samples: number | null;
}

export interface BacktestCrossSectionRow {
  team_tier: string;
  player_group: string;
  target: string;
  model_type: string | null;
  mae: number | null;
  rmse: number | null;
  bias: number | null;
  n_samples: number | null;
}

export interface BacktestClusterRow {
  segment_type: string;
  segment_value: string;
  target: string;
  model_type: string | null;
  mae: number | null;
  rmse: number | null;
  bias: number | null;
  n_samples: number | null;
}

export interface BacktestRollingTierRow {
  rolling_team_tier: string;
  player_group: string;
  target: string;
  model_type: string | null;
  mae: number | null;
  rmse: number | null;
  bias: number | null;
  n_samples: number | null;
}

export interface BacktestRoleDepthRow {
  role_depth_bucket: string;
  role: string;
  target: string;
  model_type: string | null;
  mae: number | null;
  rmse: number | null;
  bias: number | null;
  n_samples: number | null;
}

export interface AnomalyTopTeamsRow {
  team_id: string;
  team_label: string;
  total_player_games: number;
  transient_pickup_count: number | null;
  transient_pickup_rate: number | null;
  shutdown_risk_count: number | null;
  shutdown_risk_rate: number | null;
  load_management_count: number | null;
  load_management_rate: number | null;
}

export type SegmentView =
  | "summary"
  | "player-segments"
  | "cross-sections"
  | "cluster-segments"
  | "rolling-tier"
  | "role-depth"
  | "anomaly-top-teams";

type RowType<T extends SegmentView> =
  T extends "summary" ? BacktestTargetRow :
  T extends "player-segments" ? BacktestPlayerSegmentRow :
  T extends "cross-sections" ? BacktestCrossSectionRow :
  T extends "cluster-segments" ? BacktestClusterRow :
  T extends "rolling-tier" ? BacktestRollingTierRow :
  T extends "role-depth" ? BacktestRoleDepthRow :
  T extends "anomaly-top-teams" ? AnomalyTopTeamsRow :
  never;

export function useBacktestSegments<T extends SegmentView>(
  segmentView: T,
  target: string | null = null,
  namespace = "post_stage3_stage5_anomaly_v4_retrain",
  season = "2025-26",
) {
  const [data, setData] = useState<RowType<T>[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ namespace, season });
      if (target) params.set("target", target);
      const rows = await apiFetch<RowType<T>[]>(
        `/predictions/backtest/${segmentView}?${params.toString()}`
      );
      setData(rows);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load backtest data");
    } finally {
      setLoading(false);
    }
  }, [segmentView, target, namespace, season]);

  useEffect(() => {
    load();
  }, [load]);

  return { data, loading, error, reload: load };
}

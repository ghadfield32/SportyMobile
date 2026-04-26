import { useState, useEffect, useCallback } from "react";
import { apiFetch } from "@/utils/api";

// ---- Data interfaces ----

export interface PlayoffDashboard {
  team_id: number;
  team_abbreviation: string | null;
  conference: string | null;
  season_id: string;
  recommended_seed: number;
  recommended_seed_reason: string;
  alt_seeds: Array<{ seed: number; p_champion: number; bracket_quality_score: number; p_lte_target_seed: number | null }>;
  top_leverage_games: Array<{
    GAME_ID: string;
    OPP_TEAM_ID: number;
    SEED_LEVERAGE: number;
    opp_team_abbrev: string | null;
    game_date: string | null;
  }>;
  best_matchup_opp_team_id: number | null;
  best_matchup_team_abbrev: string | null;
  worst_matchup_opp_team_id: number | null;
  worst_matchup_team_abbrev: string | null;
  matchup_advantage_factors: Record<string, number> | null;
  top_risk_player_id: number | null;
  top_risk_player_name: string | null;
  top_risk_delta_champ: number | null;
  lineup_recommendations: Array<Record<string, string>>;
  p_champion_at_recommended_seed: number;
  cutoff_date: string;
}

export interface BracketPath {
  team_id: number;
  conference: string | null;
  seed: number;
  p_advance_r1: number | null;
  p_advance_r2: number | null;
  p_advance_conf_final: number | null;
  p_advance_finals: number | null;
  p_champion: number | null;
  bracket_quality_score: number | null;
  best_case_opp_r1_team_id: number | null;
  worst_case_opp_r1_team_id: number | null;
  expected_series_wins: number | null;
  likely_r1_opponent_id: number | null;
  likely_r1_opp_abbrev: string | null;
  likely_r1_win_prob: number | null;
  likely_r1_reason_tags: string[];
  likely_r2_opponent_id: number | null;
  likely_r2_opp_abbrev: string | null;
  likely_r2_win_prob: number | null;
  likely_r2_reason_tags: string[];
}

export interface BracketPathResponse {
  rows: BracketPath[];
  team_id: number;
  best_seed: number | null;
  best_seed_p_champion: number | null;
}

export interface SeedRequirement {
  team_id: number;
  target_seed: number;
  current_track_seed: number | null;
  p_at_target_seed: number | null;
  p_lte_target_seed: number | null;
  current_wins: number | null;
  current_losses: number | null;
  games_remaining: number | null;
  required_wins_for_p50: number | null;
  sos_remaining: number | null;
  leverage_games: Array<{ game_id: string; leverage: number }>;
  games_until_seed_locks: number | null;
}

export interface SeedRequirementResponse {
  rows: SeedRequirement[];
  team_id: number;
}

export interface MatchupRow {
  team_a: number;
  team_b: number;
  base_series_win_prob: number | null;
  series_win_prob_adj: number | null;
  style_logit_delta: number | null;
  injury_logit_delta: number | null;
  same_conference: boolean;
  reason_tags: string[];
}

export interface ScenarioResult {
  team_id: number;
  scenario_type: "injury" | "rest" | "trade";
  scenario_player_id: number | null;
  player_name: string | null;
  scenario_param: number | null;
  baseline_champ_prob: number | null;
  scenario_champ_prob: number | null;
  delta_champ_prob: number | null;
  bracket_quality_delta: number | null;
  scenario_description: string | null;
}

export interface ScenarioResponse {
  rows: ScenarioResult[];
  team_id: number;
  count: number;
}

export interface RosterPlayer {
  player_id: number;
  player_name: string;
  role: string | null;
  p_plays: number | null;
  health_mult: number | null;
  is_max_contract: boolean | null;
  season_value: number | null;
}

export interface RosterResponse {
  players: RosterPlayer[];
  team_id: number;
  team_abbreviation: string | null;
  season_id: string;
  count: number;
}

export interface BracketScenarioDelta {
  seed: number;
  baseline_p_r1: number | null;
  scenario_p_r1: number | null;
  baseline_p_r2: number | null;
  scenario_p_r2: number | null;
  baseline_p_champion: number | null;
  scenario_p_champion: number | null;
  delta_champion: number | null;
}

export interface BracketScenarioResponse {
  team_id: number;
  season_id: string;
  scenario_type: string;
  scenario_player_id: number | null;
  scenario_description: string;
  seed_deltas: BracketScenarioDelta[];
  recommended_seed_baseline: number;
  recommended_seed_scenario: number;
  overall_delta_champ_prob: number;
}

// ---- Fetch state ----

type FetchState<T> = { data: T | null; loading: boolean; error: string | null };

function useFetch<T>(url: string | null): FetchState<T> {
  const [state, setState] = useState<FetchState<T>>({ data: null, loading: false, error: null });

  useEffect(() => {
    if (!url) return;
    let cancelled = false;
    setState({ data: null, loading: true, error: null });
    apiFetch<T>(url)
      .then((data) => { if (!cancelled) setState({ data, loading: false, error: null }); })
      .catch((err: Error) => { if (!cancelled) setState({ data: null, loading: false, error: err.message }); });
    return () => { cancelled = true; };
  }, [url]);

  return state;
}

// ---- GET hooks ----

export function usePlayoffDashboard(teamId: string | number | null) {
  return useFetch<PlayoffDashboard>(teamId ? `/playoff-strategy/dashboard/${teamId}` : null);
}

export function useBracketPaths(teamId: string | number | null) {
  return useFetch<BracketPathResponse>(teamId ? `/playoff-strategy/bracket-paths/${teamId}` : null);
}

export function useSeedRequirements(teamId: string | number | null) {
  return useFetch<SeedRequirementResponse>(teamId ? `/playoff-strategy/seed-requirements/${teamId}` : null);
}

export function useMatchupAdvantage(teamId: string | number | null) {
  return useFetch<{ rows: MatchupRow[]; count: number; team_id: number }>(
    teamId ? `/playoff-strategy/matchup-advantage/${teamId}` : null
  );
}

export function usePlayoffScenarios(teamId: string | number | null) {
  return useFetch<ScenarioResponse>(teamId ? `/playoff-strategy/scenarios/${teamId}` : null);
}

export function useTeamRoster(teamId: string | number | null) {
  return useFetch<RosterResponse>(teamId ? `/playoff-strategy/team-roster/${teamId}` : null);
}

// ---- Scenario runner (stateful, imperative) ----

export function useScenarioRunner() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<BracketScenarioResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = useCallback(async (
    numericTeamId: number,
    playerId: number,
    scenarioType: "injury" | "rest" = "injury"
  ) => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<BracketScenarioResponse>(
        "/playoff-strategy/scenario/bracket-path",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            team_id: numericTeamId,
            scenario_type: scenarioType,
            player_id: playerId,
          }),
        }
      );
      setResult(data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setResult(null);
    setError(null);
  }, []);

  return { run, reset, loading, result, error };
}

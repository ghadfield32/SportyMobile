import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { BorderRadius, Spacing } from "@/constants/theme";
import {
  BracketPath,
  BracketScenarioResponse,
  PlayoffDashboard,
  RosterPlayer,
  SeedRequirement,
  useBracketPaths,
  usePlayoffDashboard,
  usePlayoffScenarios,
  useScenarioRunner,
  useSeedRequirements,
  useTeamRoster,
} from "@/hooks/usePlayoffStrategy";

interface Props {
  teamId: string | number;
}

// ---- Shared helpers ----

function pct(v: number | null | undefined): string {
  if (v == null || isNaN(v)) return "—";
  return `${(v * 100).toFixed(1)}%`;
}

function fmtSeed(v: number | null | undefined): string {
  if (v == null) return "—";
  if (v > 8) return `${v} (miss)`;
  return `#${v}`;
}

function healthColor(pPlays: number | null | undefined): string {
  if (pPlays == null) return "#888";
  if (pPlays >= 0.8) return "#4CAF50";
  if (pPlays >= 0.4) return "#FF9800";
  return "#F44336";
}

// ---- Sub-components ----

function SectionHeader({ title }: { title: string }) {
  const { theme } = useTheme();
  return (
    <View style={[styles.sectionHeader, { borderBottomColor: theme.border }]}>
      <ThemedText
        type="label"
        style={{ color: theme.textSecondary, textTransform: "uppercase", letterSpacing: 1 }}
      >
        {title}
      </ThemedText>
    </View>
  );
}

function StatRow({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  const { theme } = useTheme();
  return (
    <View style={styles.statRow}>
      <ThemedText type="body" style={{ color: theme.textSecondary, flex: 1 }}>
        {label}
      </ThemedText>
      <ThemedText
        type="body"
        style={{ color: highlight ? theme.accent : theme.text, fontWeight: highlight ? "700" : "400" }}
      >
        {value}
      </ThemedText>
    </View>
  );
}

function EmptyState({ message }: { message: string }) {
  const { theme } = useTheme();
  return (
    <View style={styles.emptyState}>
      <ThemedText type="caption" style={{ color: theme.textSecondary, textAlign: "center" }}>
        {message}
      </ThemedText>
    </View>
  );
}

function LoadingCard() {
  const { theme } = useTheme();
  return (
    <View style={[styles.loadingCard, { backgroundColor: theme.backgroundDefault }]}>
      <ActivityIndicator color={theme.accent} />
      <ThemedText type="caption" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>
        Loading strategy data...
      </ThemedText>
    </View>
  );
}

// ---- TeamStrategyHeader ----

function TeamStrategyHeader({
  dash,
  seedReq,
}: {
  dash: PlayoffDashboard;
  seedReq: SeedRequirement | undefined;
}) {
  const { theme } = useTheme();
  const wins = seedReq?.current_wins;
  const losses = seedReq?.current_losses;
  const record = wins != null && losses != null ? `${wins}-${losses}` : null;

  return (
    <View style={[styles.teamHeader, { backgroundColor: theme.backgroundSecondary }]}>
      <View style={styles.teamHeaderLeft}>
        <ThemedText type="h2" style={{ color: theme.text, fontWeight: "700" }}>
          {dash.team_abbreviation ?? `Team ${dash.team_id}`}
        </ThemedText>
        {dash.conference ? (
          <View style={[styles.confBadge, { backgroundColor: theme.backgroundTertiary }]}>
            <ThemedText type="caption" style={{ color: theme.textSecondary, fontSize: 10 }}>
              {dash.conference.toUpperCase()}
            </ThemedText>
          </View>
        ) : null}
      </View>
      <View style={styles.teamHeaderRight}>
        {record ? (
          <ThemedText type="body" style={{ color: theme.text, fontWeight: "600" }}>
            {record}
          </ThemedText>
        ) : null}
        <ThemedText type="caption" style={{ color: theme.accent }}>
          {pct(dash.p_champion_at_recommended_seed)} champ
        </ThemedText>
      </View>
    </View>
  );
}

// ---- SeedSelector ----

function SeedSelector({
  paths,
  recommendedSeed,
  selectedSeed,
  onSelect,
}: {
  paths: BracketPath[];
  recommendedSeed: number | null;
  selectedSeed: number | null;
  onSelect: (seed: number) => void;
}) {
  const { theme } = useTheme();
  const sorted = [...paths].sort((a, b) => a.seed - b.seed);

  return (
    <View>
      <SectionHeader title="Target Seed" />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.seedScroll}
      >
        {sorted.map((p) => {
          const isSelected = p.seed === selectedSeed;
          const isRec = p.seed === recommendedSeed;
          return (
            <TouchableOpacity
              key={p.seed}
              onPress={() => onSelect(p.seed)}
              style={[
                styles.seedChip,
                {
                  backgroundColor: isSelected ? theme.accent : theme.backgroundSecondary,
                  borderColor: isRec ? theme.accent : "transparent",
                  borderWidth: isRec && !isSelected ? 1.5 : 0,
                },
              ]}
            >
              <ThemedText
                type="label"
                style={{
                  color: isSelected ? "#fff" : theme.text,
                  fontWeight: "700",
                  fontSize: 13,
                }}
              >
                #{p.seed}
              </ThemedText>
              <ThemedText
                type="caption"
                style={{ color: isSelected ? "rgba(255,255,255,0.85)" : theme.accent, fontSize: 10 }}
              >
                {pct(p.p_champion)}
              </ThemedText>
              {isRec && (
                <ThemedText style={{ fontSize: 8, color: isSelected ? "#fff" : theme.accent }}>
                  REC
                </ThemedText>
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

// ---- WinsNeededPanel ----

function WinsNeededPanel({
  seedReqs,
  selectedSeed,
}: {
  seedReqs: SeedRequirement[];
  selectedSeed: number | null;
}) {
  if (selectedSeed == null) return null;
  const req = seedReqs.find((r) => r.target_seed === selectedSeed);
  if (!req) return null;

  const { theme } = useTheme();
  const pReach = req.p_lte_target_seed;

  return (
    <View>
      <SectionHeader title={`To Reach Seed #${selectedSeed}`} />
      {req.required_wins_for_p50 != null && req.games_remaining != null ? (
        <StatRow
          label="Wins needed (50% confidence)"
          value={`${req.required_wins_for_p50} of ${req.games_remaining} games`}
          highlight
        />
      ) : null}
      <StatRow
        label="P(reach this seed)"
        value={pct(pReach)}
        highlight={(pReach ?? 0) >= 0.5}
      />
      {req.games_until_seed_locks != null ? (
        <StatRow
          label="Seed locks in ~"
          value={`${req.games_until_seed_locks} games`}
        />
      ) : null}
      {req.sos_remaining != null ? (
        <StatRow
          label="Remaining SOS"
          value={req.sos_remaining > 0 ? `+${req.sos_remaining.toFixed(3)}` : req.sos_remaining.toFixed(3)}
        />
      ) : null}
    </View>
  );
}

// ---- LeverageGamesPanel ----

function LeverageGamesPanel({ dash }: { dash: PlayoffDashboard }) {
  const { theme } = useTheme();
  const games = dash.top_leverage_games ?? [];
  if (!games.length) return null;

  return (
    <View>
      <SectionHeader title="Top Leverage Games" />
      {games.slice(0, 5).map((g, i) => {
        const opp = g.opp_team_abbrev ?? `Team ${g.OPP_TEAM_ID}`;
        const date = g.game_date ? g.game_date.substring(0, 10) : null;
        const leveragePct = (g.SEED_LEVERAGE * 100).toFixed(1);
        return (
          <View key={i} style={styles.leverageRow}>
            <View style={styles.leverageLeft}>
              {date ? (
                <ThemedText type="caption" style={{ color: theme.textSecondary, fontSize: 10 }}>
                  {date}
                </ThemedText>
              ) : null}
              <ThemedText type="body" style={{ color: theme.text }}>
                vs {opp}
              </ThemedText>
            </View>
            <View style={styles.leverageBar}>
              <View
                style={[
                  styles.leverageFill,
                  {
                    width: `${Math.min(g.SEED_LEVERAGE * 500, 100)}%` as any,
                    backgroundColor: theme.accent,
                  },
                ]}
              />
            </View>
            <ThemedText
              type="caption"
              style={{ color: theme.accent, width: 36, textAlign: "right" }}
            >
              {leveragePct}%
            </ThemedText>
          </View>
        );
      })}
    </View>
  );
}

// ---- BracketPathGrid ----

function BracketPathGrid({
  paths,
  selectedSeed,
}: {
  paths: BracketPath[];
  selectedSeed: number | null;
}) {
  const { theme } = useTheme();
  const sorted = [...paths].sort((a, b) => a.seed - b.seed);
  const selected = sorted.find((p) => p.seed === selectedSeed);
  const r1Label = selected?.likely_r1_opp_abbrev ? `R1 vs ${selected.likely_r1_opp_abbrev}` : "R1";
  const r2Label = selected?.likely_r2_opp_abbrev ? `R2 vs ${selected.likely_r2_opp_abbrev}` : "R2";

  return (
    <View>
      <SectionHeader title="Bracket Path by Seed" />
      <View style={styles.pathGrid}>
        <View style={styles.pathHeaderRow}>
          {["Seed", r1Label, r2Label, "CF", "Fin", "Champ"].map((h) => (
            <ThemedText
              key={h}
              type="caption"
              style={[styles.pathCell, { color: theme.textSecondary }]}
            >
              {h}
            </ThemedText>
          ))}
        </View>
        {sorted.slice(0, 8).map((p) => {
          const isSelected = p.seed === selectedSeed;
          return (
            <View
              key={p.seed}
              style={[
                styles.pathRow,
                isSelected && { backgroundColor: theme.backgroundSecondary, borderRadius: BorderRadius.sm },
              ]}
            >
              <ThemedText
                type="caption"
                style={[styles.pathCell, isSelected && { color: theme.accent, fontWeight: "700" }]}
              >
                #{p.seed}
              </ThemedText>
              <ThemedText type="caption" style={styles.pathCell}>{pct(p.p_advance_r1)}</ThemedText>
              <ThemedText type="caption" style={styles.pathCell}>{pct(p.p_advance_r2)}</ThemedText>
              <ThemedText type="caption" style={styles.pathCell}>{pct(p.p_advance_conf_final)}</ThemedText>
              <ThemedText type="caption" style={styles.pathCell}>{pct(p.p_advance_finals)}</ThemedText>
              <ThemedText type="caption" style={[styles.pathCell, { color: theme.accent }]}>
                {pct(p.p_champion)}
              </ThemedText>
            </View>
          );
        })}
      </View>
    </View>
  );
}

// ---- MatchupEdgesPanel ----

function MatchupEdgesPanel({ dash }: { dash: PlayoffDashboard }) {
  const { theme } = useTheme();
  const hasBest = dash.best_matchup_opp_team_id != null;
  const hasWorst = dash.worst_matchup_opp_team_id != null;
  if (!hasBest && !hasWorst) return null;

  const bestLabel = dash.best_matchup_team_abbrev ?? `Team ${dash.best_matchup_opp_team_id}`;
  const worstLabel = dash.worst_matchup_team_abbrev ?? `Team ${dash.worst_matchup_opp_team_id}`;

  return (
    <View>
      <SectionHeader title="Matchup Edges" />
      {hasBest && <StatRow label="Favorable matchup vs" value={bestLabel} />}
      {hasWorst && <StatRow label="Avoid if possible" value={worstLabel} />}
      {dash.matchup_advantage_factors && Object.keys(dash.matchup_advantage_factors).length > 0 && (
        <View style={styles.tagsRow}>
          {Object.entries(dash.matchup_advantage_factors)
            .slice(0, 4)
            .map(([factor]) => (
              <View key={factor} style={[styles.tag, { backgroundColor: theme.backgroundSecondary }]}>
                <ThemedText type="caption" style={{ color: theme.accent, fontSize: 10 }}>
                  {factor.replace(/_/g, " ")}
                </ThemedText>
              </View>
            ))}
        </View>
      )}
    </View>
  );
}

// ---- ScenarioBuilder ----

function ScenarioBuilder({
  dash,
  roster,
  injuredPlayers,
  onTogglePlayer,
  scenarioRunner,
}: {
  dash: PlayoffDashboard;
  roster: RosterPlayer[];
  injuredPlayers: Set<number>;
  onTogglePlayer: (playerId: number) => void;
  scenarioRunner: ReturnType<typeof useScenarioRunner>;
}) {
  const { theme } = useTheme();
  const hasSelection = injuredPlayers.size > 0;
  const firstSelected = hasSelection ? Array.from(injuredPlayers)[0] : null;

  const handleRun = () => {
    if (!firstSelected || !dash.team_id) return;
    scenarioRunner.run(dash.team_id, firstSelected, "injury");
  };

  return (
    <View>
      <SectionHeader title="What If Scenarios" />
      {roster.length === 0 ? (
        <EmptyState message="Roster data unavailable." />
      ) : (
        <>
          <ThemedText
            type="caption"
            style={{ color: theme.textSecondary, paddingHorizontal: Spacing.md, paddingBottom: Spacing.xs }}
          >
            Tap a player to simulate their injury impact on championship odds.
          </ThemedText>
          {roster.slice(0, 12).map((player) => {
            const isSelected = injuredPlayers.has(player.player_id);
            const dot = healthColor(player.p_plays);
            return (
              <TouchableOpacity
                key={player.player_id}
                onPress={() => onTogglePlayer(player.player_id)}
                style={[
                  styles.playerRow,
                  isSelected && { backgroundColor: "rgba(244,67,54,0.08)" },
                ]}
              >
                <View style={[styles.healthDot, { backgroundColor: dot }]} />
                <View style={{ flex: 1 }}>
                  <ThemedText
                    type="body"
                    style={{
                      color: theme.text,
                      textDecorationLine: isSelected ? "line-through" : "none",
                      fontSize: 13,
                    }}
                  >
                    {player.player_name}
                  </ThemedText>
                  {player.role ? (
                    <ThemedText type="caption" style={{ color: theme.textSecondary, fontSize: 10 }}>
                      {player.role.replace(/_/g, " ")}
                    </ThemedText>
                  ) : null}
                </View>
                {isSelected && (
                  <View style={[styles.injuredBadge, { backgroundColor: "#F44336" }]}>
                    <ThemedText type="caption" style={{ color: "#fff", fontSize: 9 }}>
                      OUT
                    </ThemedText>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
          <View style={styles.runButtonRow}>
            <TouchableOpacity
              onPress={handleRun}
              disabled={!hasSelection || scenarioRunner.loading}
              style={[
                styles.runButton,
                {
                  backgroundColor:
                    hasSelection && !scenarioRunner.loading
                      ? theme.accent
                      : theme.backgroundSecondary,
                },
              ]}
            >
              {scenarioRunner.loading ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <ThemedText
                  type="label"
                  style={{
                    color: hasSelection ? "#fff" : theme.textSecondary,
                    fontWeight: "700",
                  }}
                >
                  {hasSelection ? "Simulate Impact" : "Select a player"}
                </ThemedText>
              )}
            </TouchableOpacity>
            {scenarioRunner.result && (
              <TouchableOpacity onPress={scenarioRunner.reset} style={styles.resetButton}>
                <ThemedText type="caption" style={{ color: theme.textSecondary }}>
                  Reset
                </ThemedText>
              </TouchableOpacity>
            )}
          </View>
          {scenarioRunner.error ? (
            <ThemedText
              type="caption"
              style={{ color: "#F44336", paddingHorizontal: Spacing.md, paddingBottom: Spacing.sm }}
            >
              {scenarioRunner.error}
            </ThemedText>
          ) : null}
        </>
      )}
    </View>
  );
}

// ---- BracketScenarioDeltaPanel ----

function BracketScenarioDeltaPanel({
  result,
  selectedSeed,
}: {
  result: BracketScenarioResponse;
  selectedSeed: number | null;
}) {
  const { theme } = useTheme();
  const delta = result.overall_delta_champ_prob;
  const deltaLabel = delta >= 0 ? `+${pct(delta)}` : pct(delta);
  const seedChanged =
    result.recommended_seed_baseline !== result.recommended_seed_scenario;

  return (
    <View>
      <SectionHeader title="Scenario Impact" />
      <View style={[styles.scenarioBanner, { backgroundColor: delta < 0 ? "rgba(244,67,54,0.1)" : "rgba(76,175,80,0.1)" }]}>
        <ThemedText type="body" style={{ color: theme.textSecondary, flex: 1 }}>
          {result.scenario_description}
        </ThemedText>
        <ThemedText
          type="h3"
          style={{ color: delta < 0 ? "#F44336" : "#4CAF50", fontWeight: "700" }}
        >
          {deltaLabel}
        </ThemedText>
      </View>
      {seedChanged && (
        <View style={styles.seedChangeRow}>
          <ThemedText type="caption" style={{ color: theme.textSecondary }}>
            Optimal seed shifts:{" "}
            <ThemedText type="caption" style={{ color: theme.accent }}>
              #{result.recommended_seed_baseline} -> #{result.recommended_seed_scenario}
            </ThemedText>
          </ThemedText>
        </View>
      )}
      <View style={styles.pathGrid}>
        <View style={styles.pathHeaderRow}>
          {["Seed", "Baseline", "Scenario", "Delta"].map((h) => (
            <ThemedText key={h} type="caption" style={[styles.pathCell, { color: theme.textSecondary }]}>
              {h}
            </ThemedText>
          ))}
        </View>
        {result.seed_deltas.map((d) => {
          const dc = d.delta_champion;
          const isSelected = d.seed === selectedSeed;
          return (
            <View
              key={d.seed}
              style={[
                styles.pathRow,
                isSelected && { backgroundColor: theme.backgroundSecondary, borderRadius: BorderRadius.sm },
              ]}
            >
              <ThemedText
                type="caption"
                style={[styles.pathCell, isSelected && { color: theme.accent, fontWeight: "700" }]}
              >
                #{d.seed}
              </ThemedText>
              <ThemedText type="caption" style={styles.pathCell}>
                {pct(d.baseline_p_champion)}
              </ThemedText>
              <ThemedText type="caption" style={styles.pathCell}>
                {pct(d.scenario_p_champion)}
              </ThemedText>
              <ThemedText
                type="caption"
                style={[
                  styles.pathCell,
                  { color: dc == null ? theme.textSecondary : dc < 0 ? "#F44336" : "#4CAF50" },
                ]}
              >
                {dc != null ? (dc >= 0 ? "+" : "") + pct(dc) : "—"}
              </ThemedText>
            </View>
          );
        })}
      </View>
    </View>
  );
}

// ---- Main component ----

export default function PlayoffStrategyCard({ teamId }: Props) {
  const { theme } = useTheme();

  const { data: dash, loading: loadingDash, error: errorDash } = usePlayoffDashboard(teamId);
  const { data: pathResp, loading: loadingPaths } = useBracketPaths(teamId);
  const { data: seedResp, loading: loadingSeeds } = useSeedRequirements(teamId);
  const { data: scenarioResp, loading: loadingScenarios } = usePlayoffScenarios(teamId);
  const { data: rosterResp, loading: loadingRoster } = useTeamRoster(teamId);
  const scenarioRunner = useScenarioRunner();

  const [selectedSeed, setSelectedSeed] = useState<number | null>(null);
  const [injuredPlayers, setInjuredPlayers] = useState<Set<number>>(new Set());

  // Default selected seed to recommended once dashboard loads
  useEffect(() => {
    if (dash?.recommended_seed != null && selectedSeed === null) {
      setSelectedSeed(dash.recommended_seed);
    }
  }, [dash?.recommended_seed]);

  const togglePlayer = useCallback(
    (playerId: number) => {
      setInjuredPlayers((prev) => {
        const next = new Set(prev);
        if (next.has(playerId)) {
          next.delete(playerId);
          scenarioRunner.reset();
        } else {
          next.clear(); // one at a time
          next.add(playerId);
          scenarioRunner.reset();
        }
        return next;
      });
    },
    [scenarioRunner]
  );

  if (loadingDash) return <LoadingCard />;

  if (errorDash) {
    return (
      <View style={[styles.card, { backgroundColor: theme.backgroundDefault }]}>
        <EmptyState message={`Strategy data unavailable\n${errorDash}`} />
      </View>
    );
  }

  if (!dash) {
    return (
      <View style={[styles.card, { backgroundColor: theme.backgroundDefault }]}>
        <EmptyState message="No strategy data for this team." />
      </View>
    );
  }

  const paths = pathResp?.rows ?? [];
  const seedReqs = seedResp?.rows ?? [];
  const scenarios = scenarioResp?.rows ?? [];
  const roster = rosterResp?.players ?? [];

  // Current seed from seed requirements (any target_seed row has current_track_seed)
  const currentSeedRow = seedReqs[0];

  // Injury scenario with largest negative delta (from pre-built scenarios)
  const injuryScenarios = scenarios
    .filter((s) => s.scenario_type === "injury" && s.delta_champ_prob != null)
    .sort((a, b) => (a.delta_champ_prob ?? 0) - (b.delta_champ_prob ?? 0));
  const topRisk = injuryScenarios[0] ?? null;

  const selectedSeedReq = seedReqs.find((r) => r.target_seed === selectedSeed);

  return (
    <View style={styles.wrapper}>
      {/* Recommendation Banner */}
      <View style={[styles.banner, { backgroundColor: theme.accent }]}>
        <ThemedText type="caption" style={styles.bannerLabel}>
          TARGET SEED
        </ThemedText>
        <ThemedText type="h2" style={styles.bannerSeed}>
          #{dash.recommended_seed}
        </ThemedText>
        <ThemedText type="caption" style={styles.bannerChamp}>
          {pct(dash.p_champion_at_recommended_seed)} championship probability
        </ThemedText>
      </View>

      <View style={[styles.card, { backgroundColor: theme.backgroundDefault }]}>
        {/* Team Header */}
        <TeamStrategyHeader dash={dash} seedReq={currentSeedRow} />

        {/* Season Position */}
        <SectionHeader title="Season Position" />
        <StatRow label="Currently projected" value={fmtSeed(currentSeedRow?.current_track_seed)} />
        <StatRow label="Recommended target" value={fmtSeed(dash.recommended_seed)} highlight />
        <StatRow label="P(Championship)" value={pct(dash.p_champion_at_recommended_seed)} highlight />
        {dash.recommended_seed_reason ? (
          <View style={styles.reasonBox}>
            <ThemedText type="caption" style={{ color: theme.textSecondary }}>
              {dash.recommended_seed_reason}
            </ThemedText>
          </View>
        ) : null}

        {/* Seed Selector */}
        {paths.length > 0 && (
          <SeedSelector
            paths={paths}
            recommendedSeed={dash.recommended_seed}
            selectedSeed={selectedSeed}
            onSelect={setSelectedSeed}
          />
        )}

        {/* Wins Needed Panel */}
        {loadingSeeds ? (
          <View style={styles.inlineLoading}>
            <ActivityIndicator size="small" color={theme.accent} />
          </View>
        ) : seedReqs.length > 0 ? (
          <WinsNeededPanel seedReqs={seedReqs} selectedSeed={selectedSeed} />
        ) : null}

        {/* Leverage Games */}
        <LeverageGamesPanel dash={dash} />

        {/* Bracket Paths Table */}
        {loadingPaths ? (
          <View style={styles.inlineLoading}>
            <ActivityIndicator size="small" color={theme.accent} />
          </View>
        ) : paths.length > 0 ? (
          <BracketPathGrid paths={paths} selectedSeed={selectedSeed} />
        ) : null}

        {/* Matchup Edges */}
        <MatchupEdgesPanel dash={dash} />

        {/* Lineup Recommendations */}
        {dash.lineup_recommendations?.length > 0 && (
          <>
            <SectionHeader title="Lineup Notes" />
            {dash.lineup_recommendations.slice(0, 3).map((r, i) => (
              <View key={i} style={styles.lineupRow}>
                <View style={[styles.roleBadge, { backgroundColor: theme.backgroundTertiary }]}>
                  <ThemedText type="caption" style={{ color: theme.textSecondary, fontSize: 10 }}>
                    {(r.role ?? "").replace(/_/g, " ")}
                  </ThemedText>
                </View>
                <ThemedText
                  type="caption"
                  style={{ color: theme.text, flex: 1, marginLeft: Spacing.sm }}
                >
                  {r.reason ?? ""}
                </ThemedText>
              </View>
            ))}
          </>
        )}

        {/* Scenario Builder */}
        {loadingRoster ? (
          <View style={styles.inlineLoading}>
            <ActivityIndicator size="small" color={theme.accent} />
          </View>
        ) : (
          <ScenarioBuilder
            dash={dash}
            roster={roster}
            injuredPlayers={injuredPlayers}
            onTogglePlayer={togglePlayer}
            scenarioRunner={scenarioRunner}
          />
        )}

        {/* Scenario Result Panel */}
        {scenarioRunner.result && (
          <BracketScenarioDeltaPanel
            result={scenarioRunner.result}
            selectedSeed={selectedSeed}
          />
        )}

        {/* Pre-built Top Risk (only if no custom scenario active) */}
        {!scenarioRunner.result && topRisk && topRisk.delta_champ_prob != null && (
          <>
            <SectionHeader title="Biggest Injury Risk" />
            <StatRow
              label={topRisk.player_name ?? `Player ${topRisk.scenario_player_id}`}
              value={`${pct(topRisk.delta_champ_prob)} champ impact`}
            />
            {topRisk.scenario_description ? (
              <View style={styles.reasonBox}>
                <ThemedText type="caption" style={{ color: theme.textSecondary }}>
                  {topRisk.scenario_description}
                </ThemedText>
              </View>
            ) : null}
          </>
        )}
      </View>
    </View>
  );
}

// ---- Styles ----

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  banner: {
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  bannerLabel: {
    color: "rgba(255,255,255,0.75)",
    fontSize: 10,
    letterSpacing: 1.5,
    marginBottom: Spacing.xs,
  },
  bannerSeed: {
    color: "#fff",
    fontSize: 36,
    fontWeight: "700",
  },
  bannerChamp: {
    color: "rgba(255,255,255,0.9)",
    marginTop: Spacing.xs,
  },
  card: {
    borderRadius: BorderRadius.md,
    overflow: "hidden",
  },
  teamHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  teamHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  teamHeaderRight: {
    alignItems: "flex-end",
  },
  confBadge: {
    paddingHorizontal: Spacing.xs,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
  },
  sectionHeader: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    marginTop: Spacing.sm,
  },
  statRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  reasonBox: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  seedScroll: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    gap: Spacing.xs,
  },
  seedChip: {
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    minWidth: 52,
    gap: 2,
  },
  pathGrid: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  pathHeaderRow: {
    flexDirection: "row",
    marginBottom: Spacing.xs,
  },
  pathRow: {
    flexDirection: "row",
    paddingVertical: 3,
    paddingHorizontal: Spacing.xs,
  },
  pathCell: {
    flex: 1,
    textAlign: "center",
    fontSize: 11,
  },
  leverageRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    gap: Spacing.sm,
  },
  leverageLeft: {
    width: 100,
  },
  leverageBar: {
    flex: 1,
    height: 4,
    backgroundColor: "rgba(128,128,128,0.2)",
    borderRadius: 2,
    overflow: "hidden",
  },
  leverageFill: {
    height: "100%",
    borderRadius: 2,
  },
  tagsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.sm,
    gap: Spacing.xs,
  },
  tag: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
  },
  playerRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
  },
  healthDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  injuredBadge: {
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
  },
  runButtonRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
  },
  runButton: {
    flex: 1,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    alignItems: "center",
  },
  resetButton: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  scenarioBanner: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
  },
  seedChangeRow: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.xs,
  },
  lineupRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  roleBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
    minWidth: 80,
    alignItems: "center",
  },
  emptyState: {
    padding: Spacing.xl,
    alignItems: "center",
  },
  loadingCard: {
    borderRadius: BorderRadius.md,
    padding: Spacing.xl,
    alignItems: "center",
    marginHorizontal: Spacing.lg,
  },
  inlineLoading: {
    padding: Spacing.md,
    alignItems: "center",
  },
});

import React, { useState } from "react";
import { StyleSheet, View, Pressable, ActivityIndicator } from "react-native";
import { ScreenScrollView } from "@/components/ScreenScrollView";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import {
  useBacktestSegments,
  type SegmentView,
  type BacktestTargetRow,
  type BacktestPlayerSegmentRow,
  type BacktestCrossSectionRow,
  type BacktestClusterRow,
  type BacktestRollingTierRow,
  type BacktestRoleDepthRow,
  type AnomalyTopTeamsRow,
} from "@/hooks/useBacktestSegments";

const TARGETS = ["ALL", "PTS", "MIN", "AST", "REB", "FT"] as const;
type TargetFilter = (typeof TARGETS)[number];

const SEGMENT_VIEWS: { label: string; value: SegmentView }[] = [
  { label: "Summary", value: "summary" },
  { label: "Player Type", value: "player-segments" },
  { label: "Preseason Tier", value: "cross-sections" },
  { label: "Rolling Tier", value: "rolling-tier" },
  { label: "Role Depth", value: "role-depth" },
  { label: "Cluster", value: "cluster-segments" },
  { label: "Anomaly Impact", value: "anomaly-top-teams" },
];

function fmt(v: number | null, decimals = 2): string {
  return v == null ? "—" : v.toFixed(decimals);
}

function biasColor(
  bias: number | null,
  theme: { success: string; error: string; textSecondary: string }
): string {
  if (bias == null) return theme.textSecondary;
  if (bias > 0.5) return theme.error;
  if (bias < -0.5) return theme.error;
  return theme.success;
}

// ─── Summary table (per-target MAE / bias / winner accuracy) ─────────────────

function SummaryTable({ target }: { target: TargetFilter }) {
  const { theme } = useTheme();
  const { data, loading, error } = useBacktestSegments(
    "summary",
    target === "ALL" ? null : target
  );

  if (loading) return <ActivityIndicator style={styles.loader} color={theme.accent} />;
  if (error) return <ThemedText type="small" style={{ color: theme.error, padding: Spacing.md }}>{error}</ThemedText>;
  if (!data.length) return <ThemedText type="small" style={{ color: theme.textSecondary, padding: Spacing.md }}>No data for this namespace. Run backtest first.</ThemedText>;

  return (
    <View style={[styles.table, { backgroundColor: theme.backgroundDefault }]}>
      <View style={[styles.headerRow, { borderBottomColor: theme.border }]}>
        <ThemedText type="caption" style={[styles.colTarget, { color: theme.textSecondary }]}>Target</ThemedText>
        <ThemedText type="caption" style={[styles.colModel, { color: theme.textSecondary }]}>Model</ThemedText>
        <ThemedText type="caption" style={[styles.colNum, { color: theme.textSecondary }]}>MAE</ThemedText>
        <ThemedText type="caption" style={[styles.colNum, { color: theme.textSecondary }]}>Bias</ThemedText>
        <ThemedText type="caption" style={[styles.colNum, { color: theme.textSecondary }]}>Win%</ThemedText>
        <ThemedText type="caption" style={[styles.colN, { color: theme.textSecondary }]}>n</ThemedText>
      </View>
      {(data as BacktestTargetRow[]).map((row, i) => (
        <View key={i} style={[styles.dataRow, { borderBottomColor: theme.border }]}>
          <ThemedText type="small" style={styles.colTarget}>{row.target}</ThemedText>
          <ThemedText type="small" style={[styles.colModel, { color: theme.textSecondary }]}>{row.model_type}</ThemedText>
          <ThemedText type="small" style={styles.colNum}>{fmt(row.mae)}</ThemedText>
          <ThemedText type="small" style={[styles.colNum, { color: biasColor(row.bias, theme) }]}>
            {row.bias != null ? (row.bias > 0 ? "+" : "") + fmt(row.bias) : "—"}
          </ThemedText>
          <ThemedText type="small" style={styles.colNum}>
            {row.winner_accuracy != null ? (row.winner_accuracy * 100).toFixed(1) + "%" : "—"}
          </ThemedText>
          <ThemedText type="small" style={[styles.colN, { color: theme.textSecondary }]}>
            {row.n_samples != null ? row.n_samples.toLocaleString() : "—"}
          </ThemedText>
        </View>
      ))}
    </View>
  );
}

// ─── Player segment table ─────────────────────────────────────────────────────

function PlayerSegmentTable({ target }: { target: TargetFilter }) {
  const { theme } = useTheme();
  const { data, loading, error } = useBacktestSegments(
    "player-segments",
    target === "ALL" ? null : target
  );

  if (loading) return <ActivityIndicator style={styles.loader} color={theme.accent} />;
  if (error) return <ThemedText type="small" style={{ color: theme.error, padding: Spacing.md }}>{error}</ThemedText>;
  if (!data.length) return <ThemedText type="small" style={{ color: theme.textSecondary, padding: Spacing.md }}>No segment data. Run backtest first.</ThemedText>;

  const rows = data as BacktestPlayerSegmentRow[];
  const segmentTypes = [...new Set(rows.map((r) => r.segment_type))];

  return (
    <View>
      {segmentTypes.map((segType) => {
        const group = rows.filter((r) => r.segment_type === segType);
        return (
          <View key={segType} style={styles.segmentSection}>
            <ThemedText type="caption" style={[styles.segmentHeader, { color: theme.textSecondary }]}>
              {segType.replace(/_/g, " ").toUpperCase()}
            </ThemedText>
            <View style={[styles.table, { backgroundColor: theme.backgroundDefault }]}>
              <View style={[styles.headerRow, { borderBottomColor: theme.border }]}>
                <ThemedText type="caption" style={[styles.colSegment, { color: theme.textSecondary }]}>Segment</ThemedText>
                <ThemedText type="caption" style={[styles.colTarget, { color: theme.textSecondary }]}>Target</ThemedText>
                <ThemedText type="caption" style={[styles.colNum, { color: theme.textSecondary }]}>MAE</ThemedText>
                <ThemedText type="caption" style={[styles.colNum, { color: theme.textSecondary }]}>Bias</ThemedText>
                <ThemedText type="caption" style={[styles.colN, { color: theme.textSecondary }]}>n</ThemedText>
              </View>
              {group.map((row, i) => (
                <View key={i} style={[styles.dataRow, { borderBottomColor: theme.border }]}>
                  <ThemedText type="small" style={styles.colSegment} numberOfLines={1}>{row.segment_value}</ThemedText>
                  <ThemedText type="small" style={styles.colTarget}>{row.target}</ThemedText>
                  <ThemedText type="small" style={styles.colNum}>{fmt(row.mae)}</ThemedText>
                  <ThemedText type="small" style={[styles.colNum, { color: biasColor(row.bias, theme) }]}>
                    {row.bias != null ? (row.bias > 0 ? "+" : "") + fmt(row.bias) : "—"}
                  </ThemedText>
                  <ThemedText type="small" style={[styles.colN, { color: theme.textSecondary }]}>
                    {row.n_samples != null ? row.n_samples.toLocaleString() : "—"}
                  </ThemedText>
                </View>
              ))}
            </View>
          </View>
        );
      })}
    </View>
  );
}

// ─── Cross-section table (team tier x player group) ──────────────────────────

const TIER_ORDER = ["contender", "playoff", "play_in", "lottery"];

function CrossSectionTable({ target }: { target: TargetFilter }) {
  const { theme } = useTheme();
  const { data, loading, error } = useBacktestSegments(
    "cross-sections",
    target === "ALL" ? null : target
  );

  if (loading) return <ActivityIndicator style={styles.loader} color={theme.accent} />;
  if (error) return <ThemedText type="small" style={{ color: theme.error, padding: Spacing.md }}>{error}</ThemedText>;
  if (!data.length) return <ThemedText type="small" style={{ color: theme.textSecondary, padding: Spacing.md }}>No cross-section data. Run run_sectioned_backtest.py first.</ThemedText>;

  const rows = data as BacktestCrossSectionRow[];
  const targets = target === "ALL" ? [...new Set(rows.map((r) => r.target))] : [target];

  return (
    <View>
      {targets.map((tgt) => {
        const tgtRows = rows.filter((r) => r.target === tgt);
        const playerGroups = [...new Set(tgtRows.map((r) => r.player_group))];
        const sortedTiers = TIER_ORDER.filter((t) =>
          tgtRows.some((r) => r.team_tier === t)
        );

        return (
          <View key={tgt} style={styles.segmentSection}>
            <ThemedText type="caption" style={[styles.segmentHeader, { color: theme.textSecondary }]}>
              {tgt}
            </ThemedText>
            <View style={[styles.table, { backgroundColor: theme.backgroundDefault }]}>
              <View style={[styles.headerRow, { borderBottomColor: theme.border }]}>
                <ThemedText type="caption" style={[styles.colTier, { color: theme.textSecondary }]}>Tier</ThemedText>
                <ThemedText type="caption" style={[styles.colSegment, { color: theme.textSecondary }]}>Player Type</ThemedText>
                <ThemedText type="caption" style={[styles.colNum, { color: theme.textSecondary }]}>MAE</ThemedText>
                <ThemedText type="caption" style={[styles.colNum, { color: theme.textSecondary }]}>Bias</ThemedText>
                <ThemedText type="caption" style={[styles.colN, { color: theme.textSecondary }]}>n</ThemedText>
              </View>
              {sortedTiers.flatMap((tier) =>
                playerGroups.map((group) => {
                  const row = tgtRows.find(
                    (r) => r.team_tier === tier && r.player_group === group
                  );
                  if (!row) return null;
                  return (
                    <View key={`${tier}-${group}`} style={[styles.dataRow, { borderBottomColor: theme.border }]}>
                      <ThemedText type="small" style={[styles.colTier, { color: theme.textSecondary }]}>
                        {tier.replace("_", "-")}
                      </ThemedText>
                      <ThemedText type="small" style={styles.colSegment} numberOfLines={1}>
                        {group.replace(/_/g, " ")}
                      </ThemedText>
                      <ThemedText type="small" style={styles.colNum}>{fmt(row.mae)}</ThemedText>
                      <ThemedText type="small" style={[styles.colNum, { color: biasColor(row.bias, theme) }]}>
                        {row.bias != null ? (row.bias > 0 ? "+" : "") + fmt(row.bias) : "—"}
                      </ThemedText>
                      <ThemedText type="small" style={[styles.colN, { color: theme.textSecondary }]}>
                        {row.n_samples != null ? row.n_samples.toLocaleString() : "—"}
                      </ThemedText>
                    </View>
                  );
                }).filter(Boolean)
              )}
            </View>
          </View>
        );
      })}
    </View>
  );
}

// ─── Cluster segment table ────────────────────────────────────────────────────

function ClusterTable({ target }: { target: TargetFilter }) {
  const { theme } = useTheme();
  const { data, loading, error } = useBacktestSegments(
    "cluster-segments",
    target === "ALL" ? null : target
  );

  if (loading) return <ActivityIndicator style={styles.loader} color={theme.accent} />;
  if (error) return <ThemedText type="small" style={{ color: theme.error, padding: Spacing.md }}>{error}</ThemedText>;
  if (!data.length) return <ThemedText type="small" style={{ color: theme.textSecondary, padding: Spacing.md }}>No cluster data. Run run_sectioned_backtest.py first.</ThemedText>;

  const rows = data as BacktestClusterRow[];
  const segmentTypes = [...new Set(rows.map((r) => r.segment_type))];

  return (
    <View>
      {segmentTypes.map((segType) => {
        const group = rows.filter((r) => r.segment_type === segType);
        return (
          <View key={segType} style={styles.segmentSection}>
            <ThemedText type="caption" style={[styles.segmentHeader, { color: theme.textSecondary }]}>
              {segType.replace(/_/g, " ").toUpperCase()}
            </ThemedText>
            <View style={[styles.table, { backgroundColor: theme.backgroundDefault }]}>
              <View style={[styles.headerRow, { borderBottomColor: theme.border }]}>
                <ThemedText type="caption" style={[styles.colSegment, { color: theme.textSecondary }]}>Cluster</ThemedText>
                <ThemedText type="caption" style={[styles.colTarget, { color: theme.textSecondary }]}>Target</ThemedText>
                <ThemedText type="caption" style={[styles.colNum, { color: theme.textSecondary }]}>MAE</ThemedText>
                <ThemedText type="caption" style={[styles.colNum, { color: theme.textSecondary }]}>Bias</ThemedText>
                <ThemedText type="caption" style={[styles.colN, { color: theme.textSecondary }]}>n</ThemedText>
              </View>
              {group.map((row, i) => (
                <View key={i} style={[styles.dataRow, { borderBottomColor: theme.border }]}>
                  <ThemedText type="small" style={styles.colSegment} numberOfLines={1}>{row.segment_value}</ThemedText>
                  <ThemedText type="small" style={styles.colTarget}>{row.target}</ThemedText>
                  <ThemedText type="small" style={styles.colNum}>{fmt(row.mae)}</ThemedText>
                  <ThemedText type="small" style={[styles.colNum, { color: biasColor(row.bias, theme) }]}>
                    {row.bias != null ? (row.bias > 0 ? "+" : "") + fmt(row.bias) : "—"}
                  </ThemedText>
                  <ThemedText type="small" style={[styles.colN, { color: theme.textSecondary }]}>
                    {row.n_samples != null ? row.n_samples.toLocaleString() : "—"}
                  </ThemedText>
                </View>
              ))}
            </View>
          </View>
        );
      })}
    </View>
  );
}

// ─── Rolling tier table (by win% as of game date) ───────────────────────────

function RollingTierTable({ target }: { target: TargetFilter }) {
  const { theme } = useTheme();
  const { data, loading, error } = useBacktestSegments(
    "rolling-tier",
    target === "ALL" ? null : target
  );

  if (loading) return <ActivityIndicator style={styles.loader} color={theme.accent} />;
  if (error) return <ThemedText type="small" style={{ color: theme.error, padding: Spacing.md }}>{error}</ThemedText>;
  if (!data.length) return <ThemedText type="small" style={{ color: theme.textSecondary, padding: Spacing.md }}>No rolling-tier data. Run run_sectioned_backtest.py first.</ThemedText>;

  const rows = data as BacktestRollingTierRow[];

  return (
    <View style={[styles.table, { backgroundColor: theme.backgroundDefault }]}>
      <View style={[styles.headerRow, { borderBottomColor: theme.border }]}>
        <ThemedText type="caption" style={[styles.colTier, { color: theme.textSecondary }]}>Tier</ThemedText>
        <ThemedText type="caption" style={[styles.colSegment, { color: theme.textSecondary }]}>Player</ThemedText>
        <ThemedText type="caption" style={[styles.colTarget, { color: theme.textSecondary }]}>Target</ThemedText>
        <ThemedText type="caption" style={[styles.colNum, { color: theme.textSecondary }]}>MAE</ThemedText>
        <ThemedText type="caption" style={[styles.colNum, { color: theme.textSecondary }]}>Bias</ThemedText>
        <ThemedText type="caption" style={[styles.colN, { color: theme.textSecondary }]}>n</ThemedText>
      </View>
      {rows.map((row, i) => (
        <View key={i} style={[styles.dataRow, { borderBottomColor: theme.border }]}>
          <ThemedText type="small" style={styles.colTier}>{row.rolling_team_tier}</ThemedText>
          <ThemedText type="small" style={styles.colSegment}>{row.player_group}</ThemedText>
          <ThemedText type="small" style={styles.colTarget}>{row.target}</ThemedText>
          <ThemedText type="small" style={styles.colNum}>{fmt(row.mae)}</ThemedText>
          <ThemedText type="small" style={[styles.colNum, { color: biasColor(row.bias, theme) }]}>
            {row.bias != null ? (row.bias > 0 ? "+" : "") + fmt(row.bias) : "—"}
          </ThemedText>
          <ThemedText type="small" style={[styles.colN, { color: theme.textSecondary }]}>
            {row.n_samples != null ? row.n_samples.toLocaleString() : "—"}
          </ThemedText>
        </View>
      ))}
    </View>
  );
}

// ─── Role depth table ────────────────────────────────────────────────────────

function RoleDepthTable({ target }: { target: TargetFilter }) {
  const { theme } = useTheme();
  const { data, loading, error } = useBacktestSegments(
    "role-depth",
    target === "ALL" ? null : target
  );

  if (loading) return <ActivityIndicator style={styles.loader} color={theme.accent} />;
  if (error) return <ThemedText type="small" style={{ color: theme.error, padding: Spacing.md }}>{error}</ThemedText>;
  if (!data.length) return <ThemedText type="small" style={{ color: theme.textSecondary, padding: Spacing.md }}>No role-depth data. Rerun sectioned backtest.</ThemedText>;

  const rows = data as BacktestRoleDepthRow[];

  return (
    <View style={[styles.table, { backgroundColor: theme.backgroundDefault }]}>
      <View style={[styles.headerRow, { borderBottomColor: theme.border }]}>
        <ThemedText type="caption" style={[styles.colTier, { color: theme.textSecondary }]}>Depth</ThemedText>
        <ThemedText type="caption" style={[styles.colSegment, { color: theme.textSecondary }]}>Role</ThemedText>
        <ThemedText type="caption" style={[styles.colTarget, { color: theme.textSecondary }]}>Target</ThemedText>
        <ThemedText type="caption" style={[styles.colNum, { color: theme.textSecondary }]}>MAE</ThemedText>
        <ThemedText type="caption" style={[styles.colNum, { color: theme.textSecondary }]}>Bias</ThemedText>
        <ThemedText type="caption" style={[styles.colN, { color: theme.textSecondary }]}>n</ThemedText>
      </View>
      {rows.map((row, i) => (
        <View key={i} style={[styles.dataRow, { borderBottomColor: theme.border }]}>
          <ThemedText type="small" style={styles.colTier}>{row.role_depth_bucket}</ThemedText>
          <ThemedText type="small" style={styles.colSegment} numberOfLines={1}>{row.role}</ThemedText>
          <ThemedText type="small" style={styles.colTarget}>{row.target}</ThemedText>
          <ThemedText type="small" style={styles.colNum}>{fmt(row.mae)}</ThemedText>
          <ThemedText type="small" style={[styles.colNum, { color: biasColor(row.bias, theme) }]}>
            {row.bias != null ? (row.bias > 0 ? "+" : "") + fmt(row.bias) : "—"}
          </ThemedText>
          <ThemedText type="small" style={[styles.colN, { color: theme.textSecondary }]}>
            {row.n_samples != null ? row.n_samples.toLocaleString() : "—"}
          </ThemedText>
        </View>
      ))}
    </View>
  );
}

// ─── Anomaly top-teams table ─────────────────────────────────────────────────

function AnomalyTopTeamsTable() {
  const { theme } = useTheme();
  const { data, loading, error } = useBacktestSegments("anomaly-top-teams", null);

  if (loading) return <ActivityIndicator style={styles.loader} color={theme.accent} />;
  if (error) return <ThemedText type="small" style={{ color: theme.error, padding: Spacing.md }}>{error}</ThemedText>;
  if (!data.length) return <ThemedText type="small" style={{ color: theme.textSecondary, padding: Spacing.md }}>No anomaly-top-teams data. Rerun sectioned backtest.</ThemedText>;

  const rows = data as AnomalyTopTeamsRow[];

  return (
    <View style={[styles.table, { backgroundColor: theme.backgroundDefault }]}>
      <View style={[styles.headerRow, { borderBottomColor: theme.border }]}>
        <ThemedText type="caption" style={[styles.colSegment, { color: theme.textSecondary }]}>Team</ThemedText>
        <ThemedText type="caption" style={[styles.colNum, { color: theme.textSecondary }]}>Pickup%</ThemedText>
        <ThemedText type="caption" style={[styles.colNum, { color: theme.textSecondary }]}>Shutdown%</ThemedText>
        <ThemedText type="caption" style={[styles.colNum, { color: theme.textSecondary }]}>LoadMgmt%</ThemedText>
        <ThemedText type="caption" style={[styles.colN, { color: theme.textSecondary }]}>n</ThemedText>
      </View>
      {rows.map((row, i) => (
        <View key={i} style={[styles.dataRow, { borderBottomColor: theme.border }]}>
          <ThemedText type="small" style={styles.colSegment} numberOfLines={1}>{row.team_label}</ThemedText>
          <ThemedText type="small" style={styles.colNum}>
            {row.transient_pickup_rate != null ? (row.transient_pickup_rate * 100).toFixed(2) + "%" : "—"}
          </ThemedText>
          <ThemedText type="small" style={styles.colNum}>
            {row.shutdown_risk_rate != null ? (row.shutdown_risk_rate * 100).toFixed(2) + "%" : "—"}
          </ThemedText>
          <ThemedText type="small" style={styles.colNum}>
            {row.load_management_rate != null ? (row.load_management_rate * 100).toFixed(2) + "%" : "—"}
          </ThemedText>
          <ThemedText type="small" style={[styles.colN, { color: theme.textSecondary }]}>
            {row.total_player_games.toLocaleString()}
          </ThemedText>
        </View>
      ))}
    </View>
  );
}

// ─── Main screen ──────────────────────────────────────────────────────────────

export default function BacktestAnalysisScreen() {
  const { theme } = useTheme();
  const [segmentView, setSegmentView] = useState<SegmentView>("summary");
  const [targetFilter, setTargetFilter] = useState<TargetFilter>("PTS");

  const renderSegmentPicker = () => (
    <View style={[styles.pickerRow, { backgroundColor: theme.backgroundSecondary }]}>
      {SEGMENT_VIEWS.map(({ label, value }) => (
        <Pressable
          key={value}
          onPress={() => setSegmentView(value)}
          style={({ pressed }) => [
            styles.pickerButton,
            segmentView === value && { backgroundColor: theme.accent },
            { opacity: pressed ? 0.7 : 1 },
          ]}
        >
          <ThemedText
            type="small"
            style={[
              styles.pickerText,
              { color: segmentView === value ? "#FFFFFF" : theme.textSecondary },
            ]}
          >
            {label}
          </ThemedText>
        </Pressable>
      ))}
    </View>
  );

  const renderTargetPicker = () => (
    <View style={[styles.targetRow, { backgroundColor: theme.backgroundSecondary }]}>
      {TARGETS.map((t) => (
        <Pressable
          key={t}
          onPress={() => setTargetFilter(t)}
          style={({ pressed }) => [
            styles.targetButton,
            targetFilter === t && { backgroundColor: theme.backgroundTertiary },
            { opacity: pressed ? 0.7 : 1 },
          ]}
        >
          <ThemedText
            type="caption"
            style={{ color: targetFilter === t ? theme.text : theme.textSecondary, fontWeight: "600" }}
          >
            {t}
          </ThemedText>
        </Pressable>
      ))}
    </View>
  );

  const renderContent = () => {
    switch (segmentView) {
      case "summary":
        return <SummaryTable target={targetFilter} />;
      case "player-segments":
        return <PlayerSegmentTable target={targetFilter} />;
      case "cross-sections":
        return <CrossSectionTable target={targetFilter} />;
      case "cluster-segments":
        return <ClusterTable target={targetFilter} />;
      case "rolling-tier":
        return <RollingTierTable target={targetFilter} />;
      case "role-depth":
        return <RoleDepthTable target={targetFilter} />;
      case "anomaly-top-teams":
        return <AnomalyTopTeamsTable />;
    }
  };

  return (
    <ScreenScrollView>
      {renderSegmentPicker()}
      {renderTargetPicker()}
      <View style={styles.contentContainer}>{renderContent()}</View>
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  pickerRow: {
    flexDirection: "row",
    padding: Spacing.xs,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
  },
  pickerButton: {
    flex: 1,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
  },
  pickerText: {
    fontWeight: "600",
    fontSize: 11,
  },
  targetRow: {
    flexDirection: "row",
    padding: Spacing.xs,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.lg,
  },
  targetButton: {
    flex: 1,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
    alignItems: "center",
  },
  contentContainer: {
    gap: Spacing.md,
  },
  loader: {
    marginVertical: Spacing.xl,
  },
  segmentSection: {
    marginBottom: Spacing.md,
  },
  segmentHeader: {
    marginBottom: Spacing.xs,
    paddingHorizontal: Spacing.xs,
    fontWeight: "600",
    letterSpacing: 0.5,
  },
  table: {
    borderRadius: BorderRadius.md,
    overflow: "hidden",
  },
  headerRow: {
    flexDirection: "row",
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderBottomWidth: 1,
  },
  dataRow: {
    flexDirection: "row",
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderBottomWidth: 1,
    alignItems: "center",
  },
  colTier: {
    width: 64,
    fontSize: 11,
  },
  colSegment: {
    flex: 1,
    fontSize: 11,
  },
  colTarget: {
    width: 44,
    fontSize: 11,
  },
  colModel: {
    width: 60,
    fontSize: 11,
  },
  colNum: {
    width: 48,
    textAlign: "right",
    fontSize: 11,
  },
  colN: {
    width: 44,
    textAlign: "right",
    fontSize: 11,
  },
});

import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { colors } from "../theme/colors";
import { typography } from "../theme/typography";
import ScreenContainer from "../components/common/ScreenContainer";
import AppHeader from "../components/common/AppHeader";
import StatusBadge from "../components/common/StatusBadge";
import { mockDoseRecords } from "../data/mockData";

export default function HistoryScreen() {
  const weeklyStats = [
    { label: "M", pct: 100, total: 3 },
    { label: "T", pct: 80, total: 4 },
    { label: "W", pct: 60, total: 3 },
    { label: "T", pct: 100, total: 3 },
    { label: "F", pct: 80, total: 5 },
    { label: "S", pct: 40, total: 3 },
    { label: "S", pct: 100, total: 3 },
  ];

  return (
    <ScreenContainer>
      <AppHeader
        title="History"
        subtitle="Your adherence history and recorded doses"
      />

      <View style={{ gap: 24 }}>
        {/* This week card */}
        <View style={styles.weekCard}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" }}>
            <Text style={styles.weekTitle}>This week</Text>
            <Text style={styles.weekPct}>82% taken</Text>
          </View>

          <View style={styles.barsContainer}>
            {weeklyStats.map((stat, i) => {
              const barColor =
                stat.pct >= 80 ? colors.success : stat.pct >= 40 ? colors.warning : colors.danger;
              return (
                <View key={i} style={styles.barCol}>
                  <Text style={styles.barPctText}>{stat.pct}%</Text>
                  <View style={styles.barBg}>
                    <View style={[styles.barFill, { height: `${stat.pct}%`, backgroundColor: barColor }]} />
                  </View>
                  <Text style={styles.barDayLabel}>{stat.label}</Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Daily groups */}
        <View style={{ gap: 20 }}>
          <View>
            <View style={styles.dayHeaderRow}>
              <Text style={styles.dayTitle}>Today · Dec 6</Text>
              <Text style={styles.daySub}>3 of 3 taken</Text>
            </View>
            <View style={styles.dayRecordsBox}>
              <View style={styles.recordRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.recordMedName}>Metformin · 08:00 AM</Text>
                  <Text style={styles.recordDose}>500 mg</Text>
                </View>
                <StatusBadge status="taken" />
              </View>
            </View>
          </View>

          <View>
            <View style={styles.dayHeaderRow}>
              <Text style={styles.dayTitle}>Yesterday · Dec 5</Text>
              <Text style={styles.daySub}>2 of 3 taken</Text>
            </View>
            <View style={styles.dayRecordsBox}>
              <View style={[styles.recordRow, { borderBottomWidth: 1, borderBottomColor: colors.border }]}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.recordMedName}>Metformin · 08:00 AM</Text>
                  <Text style={styles.recordDose}>500 mg</Text>
                </View>
                <StatusBadge status="taken" />
              </View>
              <View style={styles.recordRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.recordMedName}>Vitamin D3 · 02:00 PM</Text>
                  <Text style={styles.recordDose}>1000 IU</Text>
                </View>
                <StatusBadge status="skipped" />
              </View>
            </View>
          </View>
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  weekCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    padding: 20,
    gap: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  weekTitle: { ...typography.cardTitle, color: colors.textPrimary, fontSize: 20 },
  weekPct: { ...typography.bodyMedium, color: colors.primary, fontWeight: "700", fontSize: 16 },
  barsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    height: 100,
    paddingTop: 10,
  },
  barCol: { flex: 1, alignItems: "center", gap: 8 },
  barPctText: { fontSize: 12, color: colors.textSecondary, fontWeight: "600" },
  barBg: { width: "100%", maxWidth: 32, height: 70, backgroundColor: colors.skippedLight, borderRadius: 8, justifyContent: "flex-end", overflow: "hidden" },
  barFill: { width: "100%", borderTopLeftRadius: 6, borderTopRightRadius: 6 },
  barDayLabel: { fontSize: 13, color: colors.textSecondary, fontWeight: "700" },
  dayHeaderRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline", marginBottom: 10 },
  dayTitle: { ...typography.sectionTitle, color: colors.textPrimary, fontSize: 20 },
  daySub: { ...typography.supporting, color: colors.textSecondary, fontSize: 15, fontWeight: "600" },
  dayRecordsBox: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  recordRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 14 },
  recordMedName: { ...typography.bodyMedium, fontWeight: "700", color: colors.textPrimary },
  recordDose: { ...typography.supporting, color: colors.textSecondary, fontSize: 14, marginTop: 2 },
});

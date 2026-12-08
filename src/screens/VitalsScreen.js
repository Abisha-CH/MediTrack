import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { mockSugarReadings, mockBloodPressureReadings } from "../data/mockData";
import { colors } from "../theme/colors";
import { spacing } from "../theme/spacing";
import { typography } from "../theme/typography";

import ScreenContainer from "../components/common/ScreenContainer";
import AppHeader from "../components/common/AppHeader";
import VitalInput from "../components/vitals/VitalInput";
import VitalChart from "../components/vitals/VitalChart";
import MedicalDisclaimer from "../components/common/MedicalDisclaimer";

function formatReadingDate(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatContextLabel(ctx) {
  if (!ctx) return "";
  if (ctx === "fasting") return "Fasting";
  if (ctx === "afterMeal") return "After meal";
  if (ctx === "bedtime") return "Bedtime";
  return ctx;
}

export default function VitalsScreen({
  sugarReadings: propSugarReadings,
  bpReadings: propBpReadings,
  onSaveReading,
}) {
  const [activeType, setActiveType] = useState("sugar");
  const [localSugar, setLocalSugar] = useState(mockSugarReadings || []);
  const [localBp, setLocalBp] = useState(mockBloodPressureReadings || []);

  // Dev-only toggle for empty state testing
  const [forceEmpty, setForceEmpty] = useState(false);

  const sugarReadings = propSugarReadings || localSugar;
  const bpReadings = propBpReadings || localBp;

  const isBloodPressure = activeType === "bloodPressure";
  const rawReadings = isBloodPressure ? bpReadings : sugarReadings;
  const currentReadings = forceEmpty ? [] : rawReadings;

  const sortedNewestFirst = [...currentReadings].sort(
    (a, b) => new Date(b.recordedAt) - new Date(a.recordedAt)
  );

  const handleSave = (newReading) => {
    if (onSaveReading) {
      return onSaveReading(newReading, activeType);
    }
    if (isBloodPressure) {
      setLocalBp((prev) => [newReading, ...prev]);
    } else {
      setLocalSugar((prev) => [newReading, ...prev]);
    }
    return true;
  };

  // Latest reading
  const latestReading = sortedNewestFirst.length > 0 ? sortedNewestFirst[0] : null;

  // 7-reading average calculation
  const recent7 = sortedNewestFirst.slice(0, 7);
  let averageDisplay = "—";
  if (recent7.length > 0) {
    if (isBloodPressure) {
      const avgSys = Math.round(recent7.reduce((acc, r) => acc + Number(r.systolic), 0) / recent7.length);
      const avgDia = Math.round(recent7.reduce((acc, r) => acc + Number(r.diastolic), 0) / recent7.length);
      averageDisplay = `${avgSys} / ${avgDia} mmHg`;
    } else {
      const avgVal = Math.round(recent7.reduce((acc, r) => acc + Number(r.value), 0) / recent7.length);
      averageDisplay = `${avgVal} mg/dL`;
    }
  }

  return (
    <ScreenContainer>
      <AppHeader
        title="Vitals"
        subtitle="Blood sugar and blood pressure records"
      />

      <View style={{ gap: 20 }}>
        {/* Segmented Toggle: Blood Sugar / Blood Pressure */}
        <View accessibilityRole="tablist" style={styles.toggleContainer}>
          {[
            { id: "sugar", label: "Blood Sugar" },
            { id: "bloodPressure", label: "Blood Pressure" },
          ].map((tab) => {
            const selected = activeType === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                accessibilityRole="tab"
                accessibilityState={{ selected }}
                onPress={() => setActiveType(tab.id)}
                style={[
                  styles.toggleButton,
                  selected && styles.activeToggleButton,
                ]}
              >
                <Text
                  style={[
                    styles.toggleButtonText,
                    selected && styles.activeToggleButtonText,
                  ]}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Two Summary Cards: Latest & 7-reading average */}
        <View style={styles.summaryCardsRow}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryCardLabel}>Latest</Text>
            <Text style={styles.summaryCardValue}>
              {latestReading
                ? isBloodPressure
                  ? `${latestReading.systolic}/${latestReading.diastolic}`
                  : `${latestReading.value}`
                : "—"}
            </Text>
            <Text style={styles.summaryCardUnit}>
              {latestReading ? (isBloodPressure ? "mmHg" : "mg/dL") : "No data"}
            </Text>
          </View>

          <View style={styles.summaryCard}>
            <Text style={styles.summaryCardLabel}>7-Reading Average</Text>
            <Text style={styles.summaryCardValue}>{averageDisplay}</Text>
            <Text style={styles.summaryCardUnit}>
              {recent7.length > 0 ? `Based on ${recent7.length} readings` : "No data"}
            </Text>
          </View>
        </View>

        {/* 7-Reading Trend Card with SVG */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>7-Reading Trend</Text>
          <VitalChart type={activeType} readings={currentReadings} />
        </View>

        {/* Log Reading Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Log reading</Text>
          <VitalInput type={activeType} onSave={handleSave} />
        </View>

        {/* Recent and Older Readings List */}
        <View style={styles.card}>
          <View style={styles.listHeaderRow}>
            <Text style={styles.cardTitle}>Recent readings</Text>
            <Text style={styles.countBadgeText}>
              {sortedNewestFirst.length} saved
            </Text>
          </View>

          {/* Dev-only toggle for empty state */}
          {__DEV__ && (
            <TouchableOpacity
              onPress={() => setForceEmpty(!forceEmpty)}
              style={styles.devToggle}
            >
              <Text style={styles.devToggleText}>
                [DEV] Toggle Empty State: {forceEmpty ? "ON" : "OFF"}
              </Text>
            </TouchableOpacity>
          )}

          {sortedNewestFirst.length === 0 ? (
            <View style={styles.emptyStateBox}>
              <Text style={styles.emptyStateText}>No readings yet</Text>
            </View>
          ) : (
            <View style={styles.readingsList}>
              {sortedNewestFirst.map((item, index) => {
                const ctxLabel = formatContextLabel(item.context);
                return (
                  <View
                    key={item.id || index}
                    style={[
                      styles.readingRow,
                      index === sortedNewestFirst.length - 1 && styles.lastRow,
                    ]}
                  >
                    <View>
                      <Text style={styles.readingDate}>
                        {formatReadingDate(item.recordedAt)}
                      </Text>
                      {ctxLabel ? (
                        <Text style={styles.readingContext}>{ctxLabel}</Text>
                      ) : null}
                    </View>
                    <Text style={styles.readingVal}>
                      {isBloodPressure
                        ? `${item.systolic} / ${item.diastolic} mmHg`
                        : `${item.value} mg/dL`}
                    </Text>
                  </View>
                );
              })}
            </View>
          )}
        </View>

        <MedicalDisclaimer />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  toggleContainer: {
    flexDirection: "row",
    gap: 8,
    padding: 6,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderLight,
    borderRadius: 16,
  },
  toggleButton: {
    flex: 1,
    minHeight: 46,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  activeToggleButton: {
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.primary + "33",
  },
  toggleButtonText: {
    ...typography.button,
    color: colors.textSecondary,
    fontWeight: "600",
    fontSize: 15,
  },
  activeToggleButtonText: {
    color: colors.primaryDark,
    fontWeight: "700",
  },
  summaryCardsRow: {
    flexDirection: "row",
    gap: 12,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.borderLight,
    justifyContent: "space-between",
  },
  summaryCardLabel: {
    ...typography.supporting,
    color: colors.textSecondary,
    fontWeight: "600",
    marginBottom: 6,
  },
  summaryCardValue: {
    ...typography.screenTitle,
    color: colors.textPrimary,
    fontSize: 20,
    fontWeight: "700",
  },
  summaryCardUnit: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: 4,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.borderLight,
    gap: 16,
  },
  cardTitle: {
    ...typography.sectionTitle,
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: "700",
  },
  listHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  countBadgeText: {
    ...typography.supporting,
    color: colors.textMuted,
    fontWeight: "600",
  },
  devToggle: {
    padding: 8,
    backgroundColor: colors.surfaceAlt,
    borderRadius: 8,
    alignSelf: "flex-start",
    borderWidth: 1,
    borderColor: colors.border,
  },
  devToggleText: {
    fontSize: 12,
    color: colors.warning,
    fontWeight: "700",
  },
  emptyStateBox: {
    paddingVertical: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyStateText: {
    ...typography.bodyMedium,
    color: colors.textMuted,
    textAlign: "center",
  },
  readingsList: {
    gap: 0,
  },
  readingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  lastRow: {
    borderBottomWidth: 0,
  },
  readingDate: {
    ...typography.bodyMedium,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  readingContext: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: 2,
  },
  readingVal: {
    ...typography.bodyMedium,
    fontWeight: "700",
    color: colors.textPrimary,
    fontSize: 16,
  },
});

import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from "react-native";
import { mockDoseRecords } from "../data/mockData";
import { colors } from "../theme/colors";
import { spacing } from "../theme/spacing";
import { typography } from "../theme/typography";

import ScreenContainer from "../components/common/ScreenContainer";
import AppHeader from "../components/common/AppHeader";
import HistoryDoseRow from "../components/history/HistoryDoseRow";
import MedicalDisclaimer from "../components/common/MedicalDisclaimer";

function getDateHeading(dateString) {
  if (!dateString) return "Recent History";

  const parts = String(dateString).split("-");
  let dateValue;
  if (parts.length === 3) {
    dateValue = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  } else {
    dateValue = new Date(dateString);
  }

  if (Number.isNaN(dateValue.getTime())) return String(dateString);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const targetDate = new Date(dateValue);
  targetDate.setHours(0, 0, 0, 0);

  const diffTime = today.getTime() - targetDate.getTime();
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";

  return targetDate.toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  });
}

export default function HistoryScreen({ records = mockDoseRecords }) {
  const [activeFilter, setActiveFilter] = useState("all");
  const [forceEmpty, setForceEmpty] = useState(false);

  const currentRecords = forceEmpty ? [] : records;

  // Compute counts
  const totalCount = currentRecords.length;
  const takenCount = currentRecords.filter((r) => r.status === "taken").length;
  const skippedCount = currentRecords.filter((r) => r.status === "skipped").length;
  const missedCount = currentRecords.filter((r) => r.status === "missed").length;

  const adherencePercentage = totalCount > 0 ? Math.round((takenCount / totalCount) * 100) : 0;

  // Filter records
  const filteredRecords = currentRecords.filter((r) => {
    if (activeFilter === "all") return true;
    return r.status === activeFilter;
  });

  const sortedRecords = [...filteredRecords].sort((a, b) => {
    const first = `${a.date || ""} ${a.scheduledTime || ""}`;
    const second = `${b.date || ""} ${b.scheduledTime || ""}`;
    return second.localeCompare(first);
  });

  const groupedRecords = sortedRecords.reduce((groups, record) => {
    const dateKey = record.date || "Unknown";
    if (!groups[dateKey]) {
      groups[dateKey] = [];
    }
    groups[dateKey].push(record);
    return groups;
  }, {});

  const dates = Object.keys(groupedRecords);

  const takenPct = totalCount > 0 ? (takenCount / totalCount) * 100 : 0;
  const skippedPct = totalCount > 0 ? (skippedCount / totalCount) * 100 : 0;
  const missedPct = totalCount > 0 ? (missedCount / totalCount) * 100 : 0;

  return (
    <ScreenContainer>
      <AppHeader
        title="History"
        subtitle="Past records grouped by date"
      />

      <View style={{ gap: 20 }}>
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

        {currentRecords.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No doses recorded yet</Text>
          </View>
        ) : (
          <>
            {/* Summary Card */}
            <View style={styles.summaryCard}>
              <View style={styles.summaryTopRow}>
                <View>
                  <Text style={styles.periodLabel}>Last 7 days</Text>
                  <Text style={styles.headlineTaken}>{adherencePercentage}% taken</Text>
                  <Text style={styles.countsSubtext}>
                    {takenCount} of {totalCount} doses taken
                  </Text>
                </View>

                {/* Progress Ring / Badge */}
                <View style={styles.progressRingBadge}>
                  <Text style={styles.progressRingText}>{takenCount}/{totalCount}</Text>
                  <Text style={styles.progressRingSub}>taken</Text>
                </View>
              </View>

              {/* ONE Stacked Bar for Taken, Skipped, Missed with labels and counts under each */}
              <View style={styles.stackedBarWrapper}>
                <View style={styles.stackedBarContainer}>
                  {takenPct > 0 && (
                    <View style={[styles.barSegment, { flex: takenPct, backgroundColor: colors.success }]} />
                  )}
                  {skippedPct > 0 && (
                    <View style={[styles.barSegment, { flex: skippedPct, backgroundColor: colors.skipped }]} />
                  )}
                  {missedPct > 0 && (
                    <View style={[styles.barSegment, { flex: missedPct, backgroundColor: colors.danger }]} />
                  )}
                  {totalCount === 0 && (
                    <View style={[styles.barSegment, { flex: 100, backgroundColor: colors.border }]} />
                  )}
                </View>

                <View style={styles.stackedBarLabelsRow}>
                  <View style={styles.barLabelGroup}>
                    <View style={[styles.dotMarker, { backgroundColor: colors.success }]} />
                    <Text style={styles.barLabelText}>Taken ({takenCount})</Text>
                  </View>
                  <View style={styles.barLabelGroup}>
                    <View style={[styles.dotMarker, { backgroundColor: colors.skipped }]} />
                    <Text style={styles.barLabelText}>Skipped ({skippedCount})</Text>
                  </View>
                  <View style={styles.barLabelGroup}>
                    <View style={[styles.dotMarker, { backgroundColor: colors.danger }]} />
                    <Text style={styles.barLabelText}>Missed ({missedCount})</Text>
                  </View>
                </View>
              </View>
            </View>

            {/* Filter Tabs with Counts */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterTabsScroll}
            >
              {[
                { id: "all", label: "All", count: totalCount },
                { id: "taken", label: "Taken", count: takenCount },
                { id: "skipped", label: "Skipped", count: skippedCount },
                { id: "missed", label: "Missed", count: missedCount },
              ].map((tab) => {
                const isActive = activeFilter === tab.id;
                return (
                  <TouchableOpacity
                    key={tab.id}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: isActive }}
                    onPress={() => setActiveFilter(tab.id)}
                    style={[
                      styles.filterTab,
                      isActive && styles.filterTabActive,
                    ]}
                  >
                    <Text style={[styles.filterTabText, isActive && styles.filterTabTextActive]}>
                      {tab.label} ({tab.count})
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* Day Groups */}
            {dates.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No doses found for this filter.</Text>
              </View>
            ) : (
              <View style={{ gap: 20 }}>
                {dates.map((date) => {
                  const dayRecords = groupedRecords[date];
                  const dayTaken = dayRecords.filter((r) => r.status === "taken").length;
                  const dayTotal = dayRecords.length;

                  return (
                    <View key={date}>
                      <View style={styles.dateHeaderRow}>
                        <Text style={styles.dateHeadingText}>
                          {getDateHeading(date)}
                        </Text>
                        <Text style={styles.dateCountText}>
                          {dayTaken} of {dayTotal} taken
                        </Text>
                      </View>

                      <View style={styles.groupContainer}>
                        {dayRecords.map((record, index) => (
                          <HistoryDoseRow
                            key={record.id || `${date}-${index}`}
                            record={record}
                            isLast={index === dayRecords.length - 1}
                          />
                        ))}
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
          </>
        )}

        <MedicalDisclaimer />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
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
  emptyContainer: {
    paddingVertical: 50,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  emptyText: {
    ...typography.bodyMedium,
    color: colors.textMuted,
    fontWeight: "600",
  },
  summaryCard: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.borderLight,
    gap: 16,
  },
  summaryTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  periodLabel: {
    ...typography.supporting,
    color: colors.textMuted,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  headlineTaken: {
    ...typography.screenTitle,
    color: colors.textPrimary,
    fontSize: 26,
    fontWeight: "700",
  },
  countsSubtext: {
    ...typography.supporting,
    color: colors.textSecondary,
    marginTop: 2,
  },
  progressRingBadge: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: colors.primaryLight,
    borderWidth: 2,
    borderColor: colors.primary + "44",
    alignItems: "center",
    justifyContent: "center",
  },
  progressRingText: {
    ...typography.bodyMedium,
    color: colors.primaryDark,
    fontWeight: "700",
    fontSize: 15,
  },
  progressRingSub: {
    ...typography.caption,
    color: colors.primaryDark,
    fontSize: 10,
    marginTop: -2,
  },
  stackedBarWrapper: {
    gap: 8,
  },
  stackedBarContainer: {
    flexDirection: "row",
    height: 12,
    borderRadius: 6,
    overflow: "hidden",
    backgroundColor: colors.borderLight,
    gap: 2,
  },
  barSegment: {
    height: "100%",
  },
  stackedBarLabelsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 2,
  },
  barLabelGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  dotMarker: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  barLabelText: {
    ...typography.supporting,
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: "600",
  },
  filterTabsScroll: {
    gap: 8,
    paddingVertical: 2,
  },
  filterTab: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  filterTabActive: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
  },
  filterTabText: {
    ...typography.bodyMedium,
    color: colors.textSecondary,
    fontWeight: "600",
    fontSize: 14,
  },
  filterTabTextActive: {
    color: colors.primaryDark,
    fontWeight: "700",
  },
  dateHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  dateHeadingText: {
    ...typography.sectionTitle,
    color: colors.textPrimary,
    fontSize: 17,
    fontWeight: "700",
  },
  dateCountText: {
    ...typography.supporting,
    color: colors.textSecondary,
    fontWeight: "600",
  },
  groupContainer: {
    paddingHorizontal: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderLight,
    borderRadius: 18,
  },
});

import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { colors } from "../../theme/colors";
import { typography } from "../../theme/typography";
import StatusBadge from "../common/StatusBadge";

export default function HistoryDoseRow({ record, isLast = false }) {
  const statusLabels = {
    taken: "Taken",
    skipped: "Skipped",
    missed: "Missed",
  };

  const statusColor =
    record.status === "taken"
      ? colors.success
      : record.status === "skipped"
      ? colors.skipped
      : colors.danger;

  return (
    <View
      style={[
        styles.row,
        {
          borderBottomWidth: isLast ? 0 : 1,
          borderBottomColor: colors.borderLight,
        },
      ]}
    >
      {/* Pill Tile */}
      <View
        style={[
          styles.pillTile,
          { backgroundColor: record.color || colors.primary },
        ]}
      />

      <View style={styles.textContainer}>
        <Text style={styles.medicineName}>
          {record.medicineName}
        </Text>
        <Text style={styles.doseText}>
          {record.dose} • {record.scheduledTime || "09:00 AM"}
        </Text>
        {record.note ? (
          <Text style={styles.noteText}>{record.note}</Text>
        ) : null}

        {/* Status pill below name on compact widths */}
        <View style={styles.mobileStatusRow}>
          <View style={[styles.statusPill, { backgroundColor: statusColor + "15" }]}>
            <Text style={[styles.statusPillText, { color: statusColor }]}>
              {statusLabels[record.status] || record.status}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.desktopStatusContainer}>
        <StatusBadge status={record.status} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingVertical: 14,
  },
  pillTile: {
    width: 32,
    height: 18,
    borderRadius: 9,
    flexShrink: 0,
  },
  textContainer: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  medicineName: {
    ...typography.bodyMedium,
    color: colors.textPrimary,
    fontWeight: "700",
  },
  doseText: {
    ...typography.supporting,
    color: colors.textSecondary,
  },
  noteText: {
    ...typography.caption,
    color: colors.textMuted,
    fontStyle: "italic",
  },
  mobileStatusRow: {
    flexDirection: "row",
    marginTop: 4,
  },
  statusPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    alignSelf: "flex-start",
  },
  statusPillText: {
    fontSize: 11,
    fontWeight: "700",
  },
  desktopStatusContainer: {
    display: "flex",
  },
});

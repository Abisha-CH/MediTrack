import React, { useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { MaterialCommunityIcons, Ionicons, Feather } from "@expo/vector-icons";
import { colors } from "../theme/colors";
import { typography } from "../theme/typography";
import { spacing } from "../theme/spacing";
import { formatDose } from "../utils/formatters";
import ScreenContainer from "../components/common/ScreenContainer";
import StatusBadge from "../components/common/StatusBadge";
import { mockMedicines } from "../data/mockData";

const PASTEL_PALETTES = [
  { bg: "#E6F4F3", fg: "#087E80" },
  { bg: "#E0F2FE", fg: "#0284C7" },
  { bg: "#FEF3C7", fg: "#D97706" },
  { bg: "#F3E8FF", fg: "#9333EA" },
];

export default function MedicinesScreen({ navigation }) {
  const [medicines, setMedicines] = useState(mockMedicines);
  const [forceEmpty, setForceEmpty] = useState(false);
  const [medicineToDelete, setMedicineToDelete] = useState(null);

  const displayMedicines = forceEmpty ? [] : medicines;

  const handleConfirmDelete = () => {
    if (medicineToDelete) {
      setMedicines((prev) => prev.filter((m) => m.id !== medicineToDelete.id));
      setMedicineToDelete(null);
    }
  };

  return (
    <ScreenContainer>
      {/* Dev-only toggle for empty state, appearing only when __DEV__ is true, with no emoji */}
      {__DEV__ && (
        <Pressable
          style={styles.devToggle}
          onPress={() => setForceEmpty(!forceEmpty)}
        >
          <Text style={styles.devToggleText}>
            [Dev Toggle: {forceEmpty ? "Empty State" : "Normal State"}]
          </Text>
        </Pressable>
      )}

      {/* Header */}
      <View style={styles.headerContainer}>
        <Text style={styles.screenTitle} maxFontSizeMultiplier={1.3}>
          Medicines
        </Text>
        <Text style={styles.screenSubtitle}>
          {displayMedicines.length} active
        </Text>

        {/* Full-width Add Medicine button below subtitle */}
        <Pressable
          style={styles.fullWidthAddButton}
          onPress={() => navigation.navigate("AddMedicine")}
        >
          <Text style={styles.fullWidthAddButtonText} maxFontSizeMultiplier={1.3}>
            + Add Medicine
          </Text>
        </Pressable>
      </View>

      {displayMedicines.length === 0 ? (
        <View style={styles.emptyContainer}>
          <MaterialCommunityIcons name="pill" size={48} color={colors.primary} />
          <Text style={styles.emptyTitle} maxFontSizeMultiplier={1.3}>No medicines yet</Text>
          <Text style={styles.emptyMessage}>Add your first medicine to keep its schedule and stock in one place.</Text>
          <Pressable
            style={styles.primaryButton}
            onPress={() => navigation.navigate("AddMedicine")}
          >
            <Text style={styles.primaryButtonText} maxFontSizeMultiplier={1.3}>+ Add Medicine</Text>
          </Pressable>
        </View>
      ) : (
        <View style={{ gap: 16 }}>
          {displayMedicines.map((med, index) => {
            const lowStock = Number(med.estimatedRemainingDays) <= 3;
            const palette = PASTEL_PALETTES[index % PASTEL_PALETTES.length];
            const start = Math.max(Number(med.startingStock) || 1, 1);
            const remaining = Math.max(Number(med.remainingStock) || 0, 0);
            const stockPercent = Math.max(0, Math.min(100, (remaining / start) * 100));

            return (
              <View
                key={med.id}
                style={[
                  styles.card,
                  lowStock && { borderColor: colors.warning, borderWidth: 2 },
                ]}
              >
                {/* Two-Tier Structure: Top row has pill tile and right-aligned 44px icon buttons */}
                <View style={styles.cardTopRow}>
                  <View style={[styles.pillIconTile, { backgroundColor: palette.bg }]}>
                    <MaterialCommunityIcons name="pill" size={22} color={palette.fg} />
                  </View>
                  <View style={styles.iconButtonsContainer}>
                    <Pressable
                      style={styles.iconButton}
                      onPress={() => navigation.navigate("AddMedicine", { medicine: med })}
                      accessibilityLabel={`Edit ${med.name}`}
                    >
                      <Feather name="edit-2" size={18} color={colors.textPrimary} />
                    </Pressable>
                    <Pressable
                      style={styles.iconButton}
                      onPress={() => setMedicineToDelete(med)}
                      accessibilityLabel={`Delete ${med.name}`}
                    >
                      <Feather name="trash-2" size={18} color={colors.danger} />
                    </Pressable>
                  </View>
                </View>

                {/* Rows below: Name, dose, chips, refill tag, and stock text at full card width */}
                <View style={styles.cardContentRows}>
                  <Text style={styles.medName} numberOfLines={0}>
                    {med.name}
                  </Text>
                  <Text style={styles.medDose} numberOfLines={0}>
                    {formatDose(med.dose)}
                  </Text>

                  {lowStock && (
                    <View style={{ alignSelf: "flex-start", marginTop: 4 }}>
                      <StatusBadge status="refill" />
                    </View>
                  )}

                  <View style={styles.chipsRow}>
                    {(med.schedule || []).map((sch) => (
                      <View key={sch.id} style={styles.chip}>
                        <Text style={styles.chipText}>{sch.label || sch.period}</Text>
                      </View>
                    ))}
                  </View>

                  <View style={styles.stockBox}>
                    <View style={styles.stockInfoRow}>
                      <Text style={styles.stockText}>
                        {remaining} tablets left · about {med.estimatedRemainingDays} {Number(med.estimatedRemainingDays) === 1 ? "day" : "days"}
                      </Text>
                      <Text style={styles.stockPct}>{Math.round(stockPercent)}%</Text>
                    </View>
                    <View style={styles.progressBarBg}>
                      <View
                        style={[
                          styles.progressBarFill,
                          {
                            width: `${stockPercent}%`,
                            backgroundColor: lowStock ? colors.warning : colors.primary,
                          },
                        ]}
                      />
                    </View>
                  </View>

                  {lowStock && (
                    <View style={styles.lowStockWarning}>
                      <Ionicons name="alert-circle-outline" size={16} color={colors.warning} />
                      <Text style={styles.lowStockWarningText}>
                        About {med.estimatedRemainingDays} days left. Order more from your pharmacy.
                      </Text>
                    </View>
                  )}
                </View>
              </View>
            );
          })}
        </View>
      )}

      {/* Custom Confirmation Sheet for Delete */}
      {medicineToDelete && (
        <View style={styles.modalOverlay}>
          <View style={styles.sheetContainer}>
            <View style={styles.sheetIndicator} />
            <Text style={styles.sheetTitle} maxFontSizeMultiplier={1.3}>
              Delete {medicineToDelete.name}?
            </Text>
            <Text style={styles.sheetMessage}>
              This will remove this medicine and its schedule from your active tracker.
            </Text>
            <View style={styles.sheetButtonsRow}>
              <Pressable
                style={styles.keepButton}
                onPress={() => setMedicineToDelete(null)}
              >
                <Text style={styles.keepButtonText} maxFontSizeMultiplier={1.3}>Keep</Text>
              </Pressable>
              <Pressable
                style={styles.deleteButtonSheet}
                onPress={handleConfirmDelete}
              >
                <Text style={styles.deleteButtonTextSheet} maxFontSizeMultiplier={1.3}>Delete</Text>
              </Pressable>
            </View>
          </View>
        </View>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  devToggle: {
    backgroundColor: colors.warningLight,
    borderWidth: 1,
    borderColor: colors.warning,
    borderRadius: spacing.radii.sm,
    padding: 8,
    marginBottom: 12,
    alignItems: "center",
  },
  devToggleText: { fontSize: 13, fontWeight: "600", color: "#92400E" },
  headerContainer: { marginBottom: 20, gap: 6 },
  screenTitle: { ...typography.display, color: colors.textPrimary, fontSize: 32 },
  screenSubtitle: { ...typography.bodySmall, color: colors.textSecondary, fontSize: 15 },
  fullWidthAddButton: {
    minHeight: spacing.minimumTouchTarget,
    backgroundColor: colors.primary,
    borderRadius: spacing.radii.md,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  fullWidthAddButtonText: { ...typography.button, color: colors.white },
  emptyContainer: { alignItems: "center", justifyContent: "center", paddingVertical: 48, gap: spacing.scale[12] },
  emptyTitle: { ...typography.display, color: colors.textPrimary },
  emptyMessage: { ...typography.body, color: colors.textSecondary, textAlign: "center" },
  primaryButton: {
    minHeight: spacing.minimumTouchTarget,
    paddingHorizontal: spacing.scale[24],
    backgroundColor: colors.primary,
    borderRadius: spacing.radii.md,
    alignItems: "center",
    justifyContext: "center",
    marginTop: spacing.scale[12],
  },
  primaryButtonText: { ...typography.button, color: colors.white },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    borderRadius: spacing.radii.lg,
    padding: spacing.scale[16],
    gap: spacing.scale[12],
    shadowColor: "#1C2D37",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  cardTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  pillIconTile: {
    width: 44,
    height: 44,
    borderRadius: spacing.radii.md,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  iconButtonsContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: spacing.radii.sm,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  cardContentRows: {
    gap: spacing.scale[8],
    minWidth: 0,
  },
  medName: { ...typography.subheading, color: colors.textPrimary, fontSize: 19, flexWrap: "wrap" },
  medDose: { ...typography.bodySmall, color: colors.textSecondary, fontSize: 15, flexWrap: "wrap" },
  chipsRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 4 },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: spacing.radii.sm,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipText: { ...typography.caption, color: colors.textPrimary, fontWeight: "600", textTransform: "capitalize" },
  stockBox: {
    backgroundColor: colors.background,
    padding: spacing.scale[12],
    borderRadius: spacing.radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: 4,
  },
  stockInfoRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6 },
  stockText: { ...typography.bodySmall, color: colors.textPrimary, fontWeight: "600", fontSize: 14 },
  stockPct: { ...typography.caption, color: colors.textSecondary, fontWeight: "700" },
  progressBarBg: { height: 8, borderRadius: 99, backgroundColor: colors.skippedLight, overflow: "hidden" },
  progressBarFill: { height: "100%", borderRadius: 99 },
  lowStockWarning: {
    backgroundColor: colors.warningLight,
    padding: 10,
    borderRadius: spacing.radii.sm,
    borderWidth: 1,
    borderColor: colors.warning,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 4,
  },
  lowStockWarningText: { ...typography.bodySmall, color: "#92400E", fontWeight: "600", fontSize: 13, flex: 1, flexWrap: "wrap" },
  modalOverlay: {
    position: "absolute",
    inset: 0,
    backgroundColor: "rgba(28, 45, 55, 0.6)",
    justifyContent: "flex-end",
    zIndex: 100,
  },
  sheetContainer: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: spacing.radii.xl,
    borderTopRightRadius: spacing.radii.xl,
    padding: spacing.scale[24],
    gap: spacing.scale[16],
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  sheetIndicator: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.borderStrong,
    alignSelf: "center",
  },
  sheetTitle: { ...typography.heading, color: colors.textPrimary, fontSize: 22 },
  sheetMessage: { ...typography.body, color: colors.textSecondary, fontSize: 16 },
  sheetButtonsRow: { flexDirection: "row", gap: spacing.scale[12], marginTop: 8 },
  keepButton: {
    flex: 1,
    minHeight: spacing.minimumTouchTarget,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    borderRadius: spacing.radii.md,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  keepButtonText: { ...typography.button, color: colors.textPrimary, fontSize: 17 },
  deleteButtonSheet: {
    flex: 1,
    minHeight: spacing.minimumTouchTarget,
    backgroundColor: colors.danger,
    borderRadius: spacing.radii.md,
    alignItems: "center",
    justifyContext: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
  },
  deleteButtonTextSheet: { ...typography.button, color: colors.white, fontSize: 17, fontWeight: "700" },
});

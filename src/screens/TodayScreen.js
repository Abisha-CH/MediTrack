import React, { useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import Svg, { Circle } from "react-native-svg";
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

export default function TodayScreen({ navigation }) {
  const [medicines] = useState(mockMedicines);
  const [doses, setDoses] = useState([
    { id: "d1", medicineName: "Metformin", dose: "500 mg", scheduledTime: "08:00 AM", period: "morning", status: "taken", medId: "med-001" },
    { id: "d2", medicineName: "Vitamin D3", dose: "1000 IU", scheduledTime: "02:00 PM", period: "afternoon", status: "pending", medId: "med-002" },
    { id: "d3", medicineName: "Blood Pressure Medicine", dose: "5 mg", scheduledTime: "09:00 PM", period: "night", status: "pending", medId: "med-003" },
  ]);

  const [forceAllDone, setForceAllDone] = useState(false);

  const updateStatus = (id, newStatus) => {
    setDoses((prev) =>
      prev.map((d) => (d.id === id ? { ...d, status: newStatus } : d))
    );
  };

  const lowStock = medicines.filter((m) => m.estimatedRemainingDays <= 3);
  const total = doses.length;
  const takenCount = forceAllDone ? total : doses.filter((d) => d.status === "taken").length;
  const percent = total === 0 ? 0 : Math.round((takenCount / total) * 100);
  const nextDose = forceAllDone ? null : doses.find((d) => d.status === "pending");
  const allDone = forceAllDone || (total > 0 && takenCount === total);

  // SVG Progress Ring calculations
  const ringSize = 64;
  const strokeWidth = 5;
  const center = ringSize / 2;
  const radius = center - strokeWidth;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percent / 100) * circumference;

  return (
    <ScreenContainer>
      {/* Dev toggle appears ONLY when __DEV__ is true, with no emoji */}
      {__DEV__ && (
        <Pressable
          style={styles.devToggle}
          onPress={() => setForceAllDone(!forceAllDone)}
        >
          <Text style={styles.devToggleText}>
            [Dev Toggle: {forceAllDone ? "All-Done State" : "Normal State"}]
          </Text>
        </Pressable>
      )}

      {/* Refill Warning Banner */}
      {lowStock.length > 0 && (
        <View style={styles.refillBanner}>
          <Ionicons name="warning-outline" size={22} color={colors.warning} />
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={styles.refillBannerTitle} maxFontSizeMultiplier={1.3}>Refill Warning</Text>
            {lowStock.map((m) => (
              <Text key={m.id} style={styles.refillBannerText}>
                {m.name} is running low ({m.estimatedRemainingDays} days left). Refill soon.
              </Text>
            ))}
          </View>
        </View>
      )}

      {/* Header: Big Lora greeting as title, date smaller below */}
      <View style={styles.headerContainer}>
        <Text style={styles.screenTitle} maxFontSizeMultiplier={1.3}>
          Good afternoon
        </Text>
        <Text style={styles.screenDate}>
          {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
        </Text>
      </View>

      {medicines.length === 0 ? (
        <View style={styles.emptyContainer}>
          <MaterialCommunityIcons name="pill" size={48} color={colors.primary} />
          <Text style={styles.emptyTitle} maxFontSizeMultiplier={1.3}>No medicines yet</Text>
          <Text style={styles.emptyMessage}>Add a medicine to see your daily dose reminders here.</Text>
          <Pressable
            style={styles.primaryButton}
            onPress={() => navigation.navigate("AddMedicine")}
          >
            <Text style={styles.primaryButtonText} maxFontSizeMultiplier={1.3}>+ Add Medicine</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.content}>
          {/* Deep Teal Hero Card with Real SVG Progress Arc */}
          <View style={[styles.heroCard, allDone && styles.heroCardCompact]}>
            <View style={styles.heroTopRow}>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={styles.heroKicker}>TODAY&apos;S PROGRESS</Text>
                <Text style={styles.heroTitle} maxFontSizeMultiplier={1.3}>
                  {takenCount} of {total} taken
                </Text>
              </View>

              {/* Real SVG Progress Ring */}
              <View style={styles.progressRingContainer}>
                <Svg width={ringSize} height={ringSize}>
                  <Circle
                    stroke="rgba(255, 255, 255, 0.2)"
                    cx={center}
                    cy={center}
                    r={radius}
                    strokeWidth={strokeWidth}
                    fill="none"
                  />
                  <Circle
                    stroke="#2DD4BF"
                    cx={center}
                    cy={center}
                    r={radius}
                    strokeWidth={strokeWidth}
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    fill="none"
                    transform={`rotate(-90 ${center} ${center})`}
                  />
                </Svg>
                <View style={styles.progressRingLabel}>
                  <Text style={styles.progressRingText} maxFontSizeMultiplier={1.3}>{percent}%</Text>
                </View>
              </View>
            </View>

            {allDone ? (
              <View style={styles.heroDivider}>
                <View style={styles.allDoneRow}>
                  <Ionicons name="sparkles" size={20} color="#5EEAD4" />
                  <Text style={styles.allDoneText}>All done for today</Text>
                </View>
              </View>
            ) : nextDose ? (
              <View style={styles.heroDivider}>
                <Text style={styles.heroKicker}>NEXT DOSE</Text>
                <View style={styles.heroNextContainer}>
                  <Text style={styles.heroNextName} numberOfLines={0}>
                    {nextDose.medicineName}
                  </Text>
                  <Text style={styles.heroNextDetails} numberOfLines={0}>
                    {formatDose(nextDose.dose)} · <Text style={{ color: "#5EEAD4", fontWeight: "700" }}>{nextDose.scheduledTime}</Text>
                  </Text>
                  <View style={styles.heroActionButtons}>
                    <Pressable
                      style={styles.takeButton}
                      onPress={() => updateStatus(nextDose.id, "taken")}
                    >
                      <Text style={styles.takeButtonText} maxFontSizeMultiplier={1.3}>✓ Take</Text>
                    </Pressable>
                    <Pressable
                      style={styles.skipButton}
                      onPress={() => updateStatus(nextDose.id, "skipped")}
                    >
                      <Text style={styles.skipButtonText} maxFontSizeMultiplier={1.3}>Skip</Text>
                    </Pressable>
                  </View>
                </View>
              </View>
            ) : null}
          </View>

          {/* Schedule List with Two-Tiered Rows */}
          <View style={{ gap: 16 }}>
            <Text style={styles.sectionHeader} maxFontSizeMultiplier={1.3}>Schedule by Time</Text>

            <View style={{ gap: 16 }}>
              {doses.map((dose) => {
                const isTaken = forceAllDone || dose.status === "taken";
                const isSkipped = !forceAllDone && dose.status === "skipped";
                const isPending = !forceAllDone && dose.status === "pending";

                const paletteIdx =
                  (dose.medId || "").split("").reduce((acc, char) => acc + char.charCodeAt(0), 0) %
                  PASTEL_PALETTES.length;
                const tileColor = PASTEL_PALETTES[paletteIdx];

                return (
                  <View
                    key={dose.id}
                    style={[
                      styles.doseCard,
                      (isTaken || isSkipped) && styles.doseCardFaded,
                    ]}
                  >
                    {/* Always Two-Tiered Layout */}
                    <View style={{ flex: 1, minWidth: 0 }}>
                      {/* Top Tier: time chip, pill tile, name + dose (flex: 1, minWidth: 0, wrapping on whole words only) */}
                      <View style={styles.doseTopTier}>
                        <View style={styles.timelineTimeTag}>
                          <Feather name="clock" size={11} color={colors.textSecondary} />
                          <Text style={styles.timelineTimeText} numberOfLines={1}>{dose.scheduledTime}</Text>
                        </View>

                        <View style={[styles.pastelPillTile, { backgroundColor: tileColor.bg }]}>
                          <MaterialCommunityIcons name="pill" size={18} color={tileColor.fg} />
                        </View>

                        <View style={{ flex: 1, minWidth: 0 }}>
                          <Text
                            style={[
                              styles.doseName,
                              (isTaken || isSkipped) ? styles.textCompletedName : styles.textPendingName,
                            ]}
                            numberOfLines={0}
                          >
                            {dose.medicineName}
                          </Text>
                          <Text style={[styles.doseSub, (isTaken || isSkipped) && styles.textFaded]}>
                            {formatDose(dose.dose)} · {dose.period}
                          </Text>

                          {/* Status pill on its own line below the name, never beside it */}
                          {!isPending && (
                            <View style={{ marginTop: 6, alignSelf: "flex-start" }}>
                              <StatusBadge status={forceAllDone ? "taken" : dose.status} />
                            </View>
                          )}
                        </View>
                      </View>

                      {/* Bottom Tier for pending: Take and Skip side by side, each flex: 1, minHeight 44 */}
                      {isPending && (
                        <View style={styles.doseBottomTier}>
                          <Pressable
                            style={styles.takeButtonTier}
                            onPress={() => updateStatus(dose.id, "taken")}
                          >
                            <Text style={styles.takeTextTier} maxFontSizeMultiplier={1.3}>Take</Text>
                          </Pressable>
                          <Pressable
                            style={styles.skipButtonTier}
                            onPress={() => updateStatus(dose.id, "skipped")}
                          >
                            <Text style={styles.skipTextTier} maxFontSizeMultiplier={1.3}>Skip</Text>
                          </Pressable>
                        </View>
                      )}
                    </View>
                  </View>
                );
              })}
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
  refillBanner: {
    backgroundColor: colors.warningLight,
    borderWidth: 1.5,
    borderColor: colors.warning,
    borderRadius: spacing.radii.lg,
    padding: spacing.scale[16],
    marginBottom: spacing.scale[16],
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.scale[12],
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  refillBannerTitle: { ...typography.bodyMedium, fontWeight: "700", color: "#92400E" },
  refillBannerText: { ...typography.bodySmall, color: colors.textPrimary, marginTop: 2, fontSize: 13 },
  headerContainer: { marginBottom: 24 },
  screenTitle: { ...typography.display, color: colors.textPrimary, fontSize: 32 },
  screenDate: { ...typography.bodySmall, color: colors.textSecondary, marginTop: 4, fontSize: 15 },
  emptyContainer: { alignItems: "center", justifyContent: "center", paddingVertical: 48, gap: spacing.scale[12] },
  emptyTitle: { ...typography.display, color: colors.textPrimary },
  emptyMessage: { ...typography.body, color: colors.textSecondary, textAlign: "center" },
  primaryButton: {
    minHeight: spacing.minimumTouchTarget,
    paddingHorizontal: spacing.scale[24],
    backgroundColor: colors.primary,
    borderRadius: spacing.radii.md,
    alignItems: "center",
    justifyContent: "center",
    marginTop: spacing.scale[12],
  },
  primaryButtonText: { ...typography.button, color: colors.white },
  content: { gap: spacing.scale[24] },
  heroCard: {
    backgroundColor: colors.primaryDark,
    borderRadius: spacing.radii.xl,
    padding: spacing.scale[24],
    shadowColor: "#1C2D37",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 12,
    elevation: 5,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
  },
  heroCardCompact: { padding: spacing.scale[20] },
  heroTopRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  heroKicker: { ...typography.label, color: "#99F6E4", fontSize: 13, letterSpacing: 0.5 },
  heroTitle: { ...typography.display, color: colors.white, marginTop: 4, fontSize: 26 },
  progressRingContainer: {
    width: 64,
    height: 64,
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },
  progressRingLabel: {
    position: "absolute",
    inset: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  progressRingText: { ...typography.bodyMedium, fontWeight: "800", color: colors.white, fontSize: 15 },
  heroDivider: { borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.2)", marginTop: spacing.scale[16], paddingTop: spacing.scale[16] },
  allDoneRow: { flexDirection: "row", alignItems: "center", gap: spacing.scale[8], marginTop: 4 },
  allDoneText: { ...typography.bodyMedium, color: colors.white, fontWeight: "700", fontSize: 16 },
  heroNextContainer: { marginTop: spacing.scale[8], gap: spacing.scale[8] },
  heroNextName: { ...typography.subheading, color: colors.white, fontSize: 19, flexWrap: "wrap" },
  heroNextDetails: { ...typography.bodySmall, color: "#E6F4F3", fontSize: 15 },
  heroActionButtons: { flexDirection: "row", gap: spacing.scale[12], marginTop: spacing.scale[8] },
  takeButton: {
    flex: 1,
    minHeight: spacing.minimumTouchTarget,
    backgroundColor: colors.white,
    borderRadius: spacing.radii.md,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  takeButtonText: { ...typography.button, color: colors.primaryDark, fontSize: 16 },
  skipButton: {
    flex: 1,
    minHeight: spacing.minimumTouchTarget,
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.4)",
    borderRadius: spacing.radii.md,
    alignItems: "center",
    justifyContent: "center",
  },
  skipButtonText: { ...typography.button, color: colors.white, fontSize: 15 },
  sectionHeader: { ...typography.heading, color: colors.textPrimary, fontSize: 20 },
  doseCard: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    borderRadius: spacing.radii.lg,
    padding: spacing.scale[16],
    flexDirection: "column",
    gap: spacing.scale[12],
    shadowColor: "#1C2D37",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  doseCardFaded: { backgroundColor: colors.background, opacity: 0.9 },
  textFaded: { color: colors.textSecondary },
  textCompletedName: { ...typography.bodyMedium, fontWeight: "500", color: colors.textSecondary, fontSize: 16, flexWrap: "wrap" },
  textPendingName: { ...typography.bodyMedium, fontWeight: "700", color: colors.textPrimary, fontSize: 17, flexWrap: "wrap" },
  doseTopTier: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.scale[12],
    minWidth: 0,
  },
  timelineTimeTag: {
    backgroundColor: colors.background,
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    flexShrink: 0,
  },
  timelineTimeText: { ...typography.caption, color: colors.textSecondary, fontSize: 12, fontWeight: "600" },
  pastelPillTile: {
    width: 38,
    height: 38,
    borderRadius: spacing.radii.sm,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  doseSub: { ...typography.bodySmall, color: colors.textSecondary, marginTop: 2, fontSize: 13, textTransform: "capitalize", flexWrap: "wrap" },
  doseBottomTier: {
    flexDirection: "row",
    gap: spacing.scale[12],
    marginTop: spacing.scale[12],
    paddingTop: spacing.scale[12],
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  takeButtonTier: {
    flex: 1,
    minHeight: spacing.minimumTouchTarget,
    backgroundColor: colors.primary,
    borderRadius: spacing.radii.md,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  takeTextTier: { ...typography.button, color: colors.white, fontSize: 16 },
  skipButtonTier: {
    flex: 1,
    minHeight: spacing.minimumTouchTarget,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    borderRadius: spacing.radii.md,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.white,
  },
  skipTextTier: { ...typography.button, color: colors.skipped, fontSize: 16 },
});

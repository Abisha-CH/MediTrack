import React, { useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet } from "react-native";
import { colors } from "../theme/colors";
import { typography } from "../theme/typography";
import ScreenContainer from "../components/common/ScreenContainer";
import AppHeader from "../components/common/AppHeader";
import { mockSugarReadings, mockBloodPressureReadings } from "../data/mockData";

export default function VitalsScreen() {
  const [activeType, setActiveType] = useState("sugar");
  const [readingInput, setReadingInput] = useState("");
  const [systolicInput, setSystolicInput] = useState("");
  const [diastolicInput, setDiastolicInput] = useState("");

  const isBP = activeType === "bloodPressure";
  const readings = isBP ? mockBloodPressureReadings : mockSugarReadings;
  const latest = readings[readings.length - 1];

  return (
    <ScreenContainer>
      <AppHeader
        title="Vitals"
        subtitle="Log and track your blood sugar and blood pressure"
      />

      <View style={{ gap: 24 }}>
        {/* Toggle */}
        <View style={styles.toggleRow}>
          {[
            { id: "sugar", label: "Blood Sugar" },
            { id: "bloodPressure", label: "Blood Pressure" },
          ].map((tab) => {
            const selected = activeType === tab.id;
            return (
              <Pressable
                key={tab.id}
                style={[styles.toggleBtn, selected && styles.toggleBtnSelected]}
                onPress={() => setActiveType(tab.id)}
              >
                <Text style={[styles.toggleText, selected && styles.toggleTextSelected]}>
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Input Form */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Record New Reading</Text>
          {isBP ? (
            <View style={{ flexDirection: "row", gap: 12 }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.inputLabel}>Systolic</Text>
                <TextInput
                  style={styles.input}
                  placeholder="120"
                  placeholderTextColor={colors.textMuted}
                  keyboardDataType="numeric"
                  value={systolicInput}
                  onChangeText={setSystolicInput}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.inputLabel}>Diastolic</Text>
                <TextInput
                  style={styles.input}
                  placeholder="80"
                  placeholderTextColor={colors.textMuted}
                  keyboardDataType="numeric"
                  value={diastolicInput}
                  onChangeText={setDiastolicInput}
                />
              </View>
            </View>
          ) : (
            <View>
              <Text style={styles.inputLabel}>Blood Sugar Reading</Text>
              <TextInput
                style={styles.input}
                placeholder="112"
                placeholderTextColor={colors.textMuted}
                keyboardDataType="numeric"
                value={readingInput}
                onChangeText={setReadingInput}
              />
            </View>
          )}

          <Pressable style={styles.saveBtn}>
            <Text style={styles.saveBtnText}>Save Reading</Text>
          </Pressable>
        </View>

        {/* Latest reading box */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Latest 7 Readings Trend</Text>
          <View style={styles.latestBox}>
            <View>
              <Text style={styles.latestSub}>Latest reading</Text>
              <Text style={styles.latestValue}>
                {isBP ? `${latest.systolic} / ${latest.diastolic} mmHg` : `${latest.value} mg/dL`}
              </Text>
            </View>
          </View>

          {/* Simple placeholder trend chart view */}
          <View style={styles.chartPlaceholder}>
            {readings.map((r, i) => {
              const val = isBP ? r.systolic : r.value;
              return (
                <View key={r.id} style={styles.chartBarCol}>
                  <Text style={{ fontSize: 11, color: colors.textSecondary }}>{val}</Text>
                  <View style={[styles.chartBar, { height: Math.min(100, val * 0.6) }]} />
                  <Text style={{ fontSize: 10, color: colors.textSecondary }}>
                    {new Date(r.recordedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Older Readings */}
        <View>
          <Text style={styles.sectionTitle}>Older Readings</Text>
          <View style={styles.olderList}>
            {readings.slice().reverse().map((item, idx) => (
              <View
                key={item.id}
                style={[
                  styles.olderRow,
                  idx === readings.length - 1 && { borderBottomWidth: 0 },
                ]}
              >
                <Text style={styles.olderVal}>
                  {isBP ? `${item.systolic} / ${item.diastolic} mmHg` : `${item.value} mg/dL`}
                </Text>
                <Text style={styles.olderDate}>
                  {new Date(item.recordedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  toggleRow: {
    flexDirection: "row",
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 6,
    gap: 8,
  },
  toggleBtn: {
    flex: 1,
    minHeight: 52,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  toggleBtnSelected: { backgroundColor: colors.primary },
  toggleText: { ...typography.button, color: colors.textPrimary, fontSize: 16, fontWeight: "600" },
  toggleTextSelected: { color: colors.white },
  sectionCard: {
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
  sectionTitle: { ...typography.cardTitle, color: colors.textPrimary, fontSize: 20 },
  inputLabel: { ...typography.bodyMedium, fontWeight: "700", color: colors.textPrimary, marginBottom: 8 },
  input: {
    minHeight: 56,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    borderRadius: 12,
    backgroundColor: colors.white,
    paddingHorizontal: 16,
    fontSize: 20,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  saveBtn: {
    minHeight: 56,
    backgroundColor: colors.primary,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  saveBtnText: { ...typography.button, color: colors.white },
  latestBox: {
    backgroundColor: colors.background,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  latestSub: { ...typography.supporting, color: colors.textSecondary, fontSize: 13 },
  latestValue: { ...typography.bodyMedium, color: colors.textPrimary, fontWeight: "700", fontSize: 18, marginTop: 2 },
  chartPlaceholder: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    height: 140,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  chartBarCol: { flex: 1, alignItems: "center", gap: 6 },
  chartBar: { width: 24, backgroundColor: colors.primary, borderRadius: 6 },
  olderList: {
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
  olderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  olderVal: { ...typography.bodyMedium, fontWeight: "700", color: colors.textPrimary, fontSize: 17 },
  olderDate: { ...typography.supporting, color: colors.textSecondary, fontSize: 15 },
});

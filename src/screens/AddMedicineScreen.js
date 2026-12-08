import React, { useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet } from "react-native";
import { colors } from "../theme/colors";
import { typography } from "../theme/typography";
import { spacing } from "../theme/spacing";
import ScreenContainer from "../components/common/ScreenContainer";

const TIME_OPTIONS = [
  { id: "morning", label: "Morning", time: "8:00 AM" },
  { id: "afternoon", label: "Afternoon", time: "2:00 PM" },
  { id: "evening", label: "Evening", time: "6:00 PM" },
  { id: "night", label: "Night", time: "9:00 PM" },
];

export default function AddMedicineScreen({ navigation, route }) {
  const initial = route.params?.medicine || null;

  const [name, setName] = useState(initial?.name || "");
  const [dose, setDose] = useState(initial?.dose || "");
  const [selectedTimes, setSelectedTimes] = useState(
    initial?.schedule?.map((s) => s.period) || ["morning"]
  );
  const [durationDays, setDurationDays] = useState(String(initial?.durationDays || 30));
  const [startingStock, setStartingStock] = useState(String(initial?.startingStock || 30));

  const toggleTime = (id) => {
    setSelectedTimes((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
    );
  };

  const handleSave = () => {
    // Static UI preview only
    navigation.goBack();
  };

  return (
    <ScreenContainer>
      {/* Header with Back Arrow */}
      <View style={styles.header}>
        <Pressable
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backArrow}>←</Text>
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{initial ? "Edit Medicine" : "Add Medicine"}</Text>
          <Text style={styles.subtitle}>Enter medicine details and schedule.</Text>
        </View>
      </View>

      <View style={styles.form}>
        <View>
          <Text style={styles.label}>Medicine Name</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Metformin"
            placeholderTextColor={colors.textMuted}
            value={name}
            onChangeText={setName}
          />
        </View>

        <View>
          <Text style={styles.label}>Dose</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. 500 mg"
            placeholderTextColor={colors.textMuted}
            value={dose}
            onChangeText={setDose}
          />
        </View>

        <View>
          <Text style={styles.label}>Times of Day</Text>
          <View style={styles.grid}>
            {TIME_OPTIONS.map((opt) => {
              const selected = selectedTimes.includes(opt.id);
              return (
                <Pressable
                  key={opt.id}
                  style={[styles.timeCard, selected && styles.timeCardSelected]}
                  onPress={() => toggleTime(opt.id)}
                >
                  <Text style={[styles.timeCardLabel, selected && styles.timeCardLabelSelected]}>
                    {opt.label}
                  </Text>
                  <Text style={[styles.timeCardTime, selected && styles.timeCardTimeSelected]}>
                    {opt.time}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Duration */}
        <View>
          <Text style={styles.label}>Duration (days)</Text>
          <View style={styles.stepperRow}>
            <Pressable
              style={styles.stepButton}
              onPress={() => setDurationDays((p) => Math.max(1, Number(p || 30) - 5).toString())}
            >
              <Text style={styles.stepText}>−</Text>
            </Pressable>
            <TextInput
              style={[styles.input, { flex: 1, textAlign: "center", fontWeight: "700", fontSize: 20 }]}
              keyboardType="numeric"
              value={durationDays}
              onChangeText={setDurationDays}
            />
            <Pressable
              style={styles.stepButton}
              onPress={() => setDurationDays((p) => (Number(p || 30) + 5).toString())}
            >
              <Text style={styles.stepText}>+</Text>
            </Pressable>
          </View>
        </View>

        {/* Stock */}
        <View>
          <Text style={styles.label}>Starting Stock (tablets)</Text>
          <View style={styles.stepperRow}>
            <Pressable
              style={styles.stepButton}
              onPress={() => setStartingStock((p) => Math.max(1, Number(p || 30) - 10).toString())}
            >
              <Text style={styles.stepText}>−</Text>
            </Pressable>
            <TextInput
              style={[styles.input, { flex: 1, textAlign: "center", fontWeight: "700", fontSize: 20 }]}
              keyboardType="numeric"
              value={startingStock}
              onChangeText={setStartingStock}
            />
            <Pressable
              style={styles.stepButton}
              onPress={() => setStartingStock((p) => (Number(p || 30) + 10).toString())}
            >
              <Text style={styles.stepText}>+</Text>
            </Pressable>
          </View>
          <Text style={styles.helper}>We&apos;ll show a Refill soon reminder when 3 days or less remain.</Text>
        </View>

        <View style={styles.buttonRow}>
          <Pressable
            style={styles.cancelButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.cancelText}>Cancel</Text>
          </Pressable>
          <Pressable
            style={styles.saveButton}
            onPress={handleSave}
          >
            <Text style={styles.saveText}>Save Medicine</Text>
          </Pressable>
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 24 },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  backArrow: { fontSize: 24, color: colors.textPrimary },
  title: { ...typography.screenTitle, color: colors.textPrimary },
  subtitle: { ...typography.body, color: colors.textSecondary, marginTop: 2, fontSize: 15 },
  form: { gap: 20, paddingBottom: 40 },
  label: { ...typography.bodyMedium, fontWeight: "700", color: colors.textPrimary, marginBottom: 8 },
  input: {
    minHeight: 52,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    borderRadius: 12,
    backgroundColor: colors.white,
    paddingHorizontal: 14,
    fontSize: 17,
    color: colors.textPrimary,
  },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  timeCard: {
    width: "48%",
    minHeight: 64,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    backgroundColor: colors.white,
    justifyContent: "center",
  },
  timeCardSelected: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  timeCardLabel: { ...typography.bodyMedium, fontWeight: "700", color: colors.textPrimary },
  timeCardLabelSelected: { color: colors.primaryDark },
  timeCardTime: { ...typography.supporting, color: colors.textSecondary },
  timeCardTimeSelected: { color: colors.primaryDark },
  stepperRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  stepButton: {
    width: 52,
    height: 52,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  stepText: { fontSize: 24, fontWeight: "700", color: colors.textPrimary },
  helper: { ...typography.supporting, color: colors.textSecondary, fontSize: 13, marginTop: 6 },
  buttonRow: { flexDirection: "row", gap: 12, marginTop: 12 },
  cancelButton: {
    flex: 1,
    minHeight: 56,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelText: { ...typography.button, color: colors.textPrimary },
  saveButton: {
    flex: 1,
    minHeight: 56,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  saveText: { ...typography.button, color: colors.white },
});

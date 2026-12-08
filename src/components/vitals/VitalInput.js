import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from "react-native";
import { colors } from "../../theme/colors";
import { spacing } from "../../theme/spacing";
import { typography } from "../../theme/typography";
import InlineError from "../common/InlineError";

const SUGAR_CONTEXTS = [
  { id: "fasting", label: "Fasting" },
  { id: "afterMeal", label: "After meal" },
  { id: "bedtime", label: "Bedtime" },
];

export default function VitalInput({ type, onSave, isSaving = false }) {
  const isBloodPressure = type === "bloodPressure";

  const [sugarValue, setSugarValue] = useState("");
  const [systolic, setSystolic] = useState("");
  const [diastolic, setDiastolic] = useState("");
  const [selectedContext, setSelectedContext] = useState(null);
  const [hasError, setHasError] = useState(false);

  const handleSubmit = async () => {
    setHasError(false);

    let reading;

    if (isBloodPressure) {
      const systolicNumber = Number(systolic);
      const diastolicNumber = Number(diastolic);

      if (
        !systolic.trim() ||
        !diastolic.trim() ||
        !Number.isFinite(systolicNumber) ||
        !Number.isFinite(diastolicNumber) ||
        systolicNumber <= 0 ||
        diastolicNumber <= 0
      ) {
        setHasError(true);
        return;
      }

      reading = {
        id: `bp-${Date.now()}`,
        recordedAt: new Date().toISOString(),
        systolic: systolicNumber,
        diastolic: diastolicNumber,
      };
    } else {
      const value = Number(sugarValue);

      if (!sugarValue.trim() || !Number.isFinite(value) || value <= 0) {
        setHasError(true);
        return;
      }

      reading = {
        id: `sugar-${Date.now()}`,
        recordedAt: new Date().toISOString(),
        value,
        context: selectedContext,
      };
    }

    try {
      const result = await onSave?.(reading);
      if (result === false) {
        setHasError(true);
        return;
      }

      setSugarValue("");
      setSystolic("");
      setDiastolic("");
      setSelectedContext(null);
    } catch {
      setHasError(true);
    }
  };

  return (
    <View style={styles.form}>
      {isBloodPressure ? (
        <View style={styles.bpRow}>
          <View style={styles.flex1}>
            <Text style={styles.label}>Systolic</Text>
            <View style={styles.inputWithUnitContainer}>
              <TextInput
                accessibilityLabel="Systolic blood pressure"
                keyboardType="number-pad"
                placeholder="120"
                placeholderTextColor={colors.textMuted}
                value={systolic}
                onChangeText={setSystolic}
                style={styles.inputWithUnit}
              />
              <Text style={styles.unitLabel}>mmHg</Text>
            </View>
          </View>

          <View style={styles.flex1}>
            <Text style={styles.label}>Diastolic</Text>
            <View style={styles.inputWithUnitContainer}>
              <TextInput
                accessibilityLabel="Diastolic blood pressure"
                keyboardType="number-pad"
                placeholder="80"
                placeholderTextColor={colors.textMuted}
                value={diastolic}
                onChangeText={setDiastolic}
                style={styles.inputWithUnit}
              />
              <Text style={styles.unitLabel}>mmHg</Text>
            </View>
          </View>
        </View>
      ) : (
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Blood Sugar reading</Text>
          <View style={styles.inputWithUnitContainer}>
            <TextInput
              accessibilityLabel="Blood sugar value"
              keyboardType="decimal-pad"
              placeholder="e.g. 110"
              placeholderTextColor={colors.textMuted}
              value={sugarValue}
              onChangeText={setSugarValue}
              style={styles.inputWithUnit}
            />
            <Text style={styles.unitLabel}>mg/dL</Text>
          </View>

          {/* Optional context chips for sugar only */}
          <View style={styles.contextRow}>
            {SUGAR_CONTEXTS.map((ctx) => {
              const isSelected = selectedContext === ctx.id;
              return (
                <TouchableOpacity
                  key={ctx.id}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: isSelected }}
                  onPress={() => setSelectedContext(isSelected ? null : ctx.id)}
                  style={[
                    styles.contextChip,
                    isSelected && styles.contextChipSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.contextChipText,
                      isSelected && styles.contextChipTextSelected,
                    ]}
                  >
                    {ctx.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      )}

      {hasError && <InlineError />}

      <TouchableOpacity
        accessibilityRole="button"
        accessibilityState={{ busy: isSaving }}
        onPress={handleSubmit}
        disabled={isSaving}
        style={[
          styles.submitButton,
          {
            backgroundColor: colors.primary,
            opacity: isSaving ? 0.7 : 1,
          },
        ]}
      >
        <Text style={[typography.button, { color: "#FFFFFF", textAlign: "center", fontWeight: "700" }]}>
          {isSaving ? "Saving..." : "Save Reading"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: 16,
  },
  fieldGroup: {
    gap: 8,
  },
  bpRow: {
    flexDirection: "row",
    gap: 12,
  },
  flex1: {
    flex: 1,
  },
  label: {
    marginBottom: 6,
    color: colors.textPrimary,
    ...typography.bodyMedium,
    fontWeight: "700",
  },
  inputWithUnitContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: colors.surface,
    paddingRight: 14,
  },
  inputWithUnit: {
    flex: 1,
    minHeight: 56,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: "600",
  },
  unitLabel: {
    ...typography.supporting,
    color: colors.textMuted,
    fontWeight: "700",
  },
  contextRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 6,
  },
  contextChip: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceAlt,
  },
  contextChipSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  contextChipText: {
    ...typography.supporting,
    color: colors.textSecondary,
    fontWeight: "600",
  },
  contextChipTextSelected: {
    color: colors.primaryDark,
  },
  submitButton: {
    width: "100%",
    minHeight: 52,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 4,
  },
});

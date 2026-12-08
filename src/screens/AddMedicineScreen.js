import React, { useState, useEffect } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, BackHandler, KeyboardAvoidingView, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../theme/colors";
import { spacing } from "../theme/spacing";
import { typography } from "../theme/typography";
import ScreenContainer from "../components/common/ScreenContainer";
import AppHeader from "../components/common/AppHeader";
import MedicalDisclaimer from "../components/common/MedicalDisclaimer";

const SHAPES = [
  { id: "oval", label: "Oval" },
  { id: "round", label: "Round" },
  { id: "capsule", label: "Capsule" },
  { id: "softgel", label: "Softgel" },
];

const COLORS = [
  { id: "teal", hex: "#0A6C6E", label: "Teal" },
  { id: "blue", hex: "#2563EB", label: "Blue" },
  { id: "purple", hex: "#7C3AED", label: "Purple" },
  { id: "pink", hex: "#DB2777", label: "Pink" },
  { id: "indigo", hex: "#4F46E5", label: "Indigo" },
  { id: "slate", hex: "#475569", label: "Slate" },
];

const TIME_CARDS = [
  { id: "morning", label: "Morning", time: "8:00 AM" },
  { id: "afternoon", label: "Afternoon", time: "2:00 PM" },
  { id: "evening", label: "Evening", time: "6:00 PM" },
  { id: "night", label: "Night", time: "9:00 PM" },
];

export default function AddMedicineScreen({
  onSave: propOnSave,
  onCancel: propOnCancel,
  initialMedicine: propInitialMedicine = null,
  route,
  navigation,
}) {
  const routeParams = route?.params || {};
  const initialMedicine = propInitialMedicine || routeParams.initialMedicine || null;
  const onSave = propOnSave || routeParams.onSave || (() => navigation?.goBack?.());
  const onCancel = propOnCancel || routeParams.onCancel || (() => navigation?.goBack?.());
  const [containerWidth, setContainerWidth] = useState(400);

  const [name, setName] = useState(initialMedicine?.name || "");
  const [dose, setDose] = useState(initialMedicine?.dose || "");
  const [purpose, setPurpose] = useState(initialMedicine?.purpose || "");
  const [instructions, setInstructions] = useState(initialMedicine?.instructions || "");

  const [selectedShape, setSelectedShape] = useState(initialMedicine?.shape || "oval");
  const [selectedColor, setSelectedColor] = useState(initialMedicine?.color || "#0A6C6E");

  const [selectedTimes, setSelectedTimes] = useState(
    initialMedicine?.schedule?.map((item) => item.period) || ["morning"]
  );
  const [customTimes, setCustomTimes] = useState(initialMedicine?.customTimes || []);
  const [newCustomTime, setNewCustomTime] = useState("");
  const [showAddCustom, setShowAddCustom] = useState(false);

  const [durationDays, setDurationDays] = useState(
    initialMedicine?.durationDays?.toString() || "30"
  );
  const [startingStock, setStartingStock] = useState(
    initialMedicine?.startingStock?.toString() || "60"
  );

  const [validationError, setValidationError] = useState("");
  const [savedConfirmation, setSavedConfirmation] = useState(false);

  // Android hardware back button handler
  useEffect(() => {
    const backAction = () => {
      onCancel?.();
      return true;
    };
    const backHandler = BackHandler.addEventListener("hardwareBackPress", backAction);
    return () => backHandler.remove();
  }, [onCancel]);

  const toggleTime = (timeId) => {
    setSelectedTimes((current) =>
      current.includes(timeId)
        ? current.filter((item) => item !== timeId)
        : [...current, timeId]
    );
  };

  const removeCustomTime = (index) => {
    setCustomTimes((current) => current.filter((_, i) => i !== index));
  };

  const addCustomTimeAction = () => {
    if (newCustomTime.trim()) {
      setCustomTimes((current) => [...current, newCustomTime.trim()]);
      setNewCustomTime("");
      setShowAddCustom(false);
    }
  };

  const handleDurationChange = (delta) => {
    const val = Math.max(1, (parseInt(durationDays, 10) || 0) + delta);
    setDurationDays(val.toString());
  };

  const handleStockChange = (delta) => {
    const val = Math.max(0, (parseInt(startingStock, 10) || 0) + delta);
    setStartingStock(val.toString());
  };

  const totalTimesCount = selectedTimes.length + customTimes.length;
  const stockNum = parseInt(startingStock, 10) || 0;
  const estimatedDays = totalTimesCount > 0 ? Math.round(stockNum / totalTimesCount) : 0;

  const handleSubmit = () => {
    if (!name.trim()) {
      setValidationError("Please enter the medicine name");
      return;
    }
    if (!dose.trim()) {
      setValidationError("Please enter the dose");
      return;
    }
    if (totalTimesCount === 0) {
      setValidationError("Please choose at least one time");
      return;
    }

    setValidationError("");
    setSavedConfirmation(true);

    const schedule = TIME_CARDS.filter((opt) => selectedTimes.includes(opt.id)).map((opt) => ({
      id: opt.id,
      period: opt.id,
      label: opt.label,
      time: opt.time,
    }));

    const medicineObj = {
      id: initialMedicine?.id || `medicine-${Date.now()}`,
      name: name.trim(),
      dose: dose.trim(),
      purpose: purpose.trim(),
      instructions: instructions.trim(),
      shape: selectedShape,
      color: selectedColor,
      schedule,
      customTimes,
      durationDays: parseInt(durationDays, 10) || 30,
      startingStock: stockNum,
      remainingStock: stockNum,
      estimatedRemainingDays: estimatedDays,
    };

    setTimeout(() => {
      onSave?.(medicineObj);
    }, 600);
  };

  const isCompactWidth = containerWidth < 340;

  return (
    <ScreenContainer
      onLayout={(e) => {
        const w = e.nativeEvent.layout.width;
        if (w && w > 0) setContainerWidth(w);
      }}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardAvoid}
      >
        <View style={styles.headerRow}>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={onCancel}
            style={styles.backButton}
          >
            <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
          </TouchableOpacity>
          <View style={styles.headerTextContainer}>
            <Text style={[typography.screenTitle, { color: colors.textPrimary }]}>
              {initialMedicine ? "Edit Medicine" : "Add Medicine"}
            </Text>
            <Text style={[typography.body, { color: colors.textSecondary, marginTop: 4 }]}>
              Configure prescription details, schedule and pill appearance.
            </Text>
          </View>
        </View>

        {savedConfirmation ? (
          <View style={styles.confirmationBox}>
            <Text style={[typography.heading2, { color: colors.primary, marginBottom: 8 }]}>
              Medicine Saved Successfully
            </Text>
            <Text style={[typography.body, { color: colors.textSecondary }]}>
              Returning to your medicines...
            </Text>
          </View>
        ) : (
          <View style={styles.formContainer}>
            {/* 1. Medicine Name */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Medicine name *</Text>
              <Text style={styles.helperText}>Enter the brand or generic name of the medication.</Text>
              <TextInput
                accessibilityLabel="Medicine name"
                value={name}
                onChangeText={(t) => { setName(t); if (validationError) setValidationError(""); }}
                placeholder="e.g. Metformin"
                placeholderTextColor={colors.textMuted}
                autoCapitalize="words"
                style={styles.input}
              />
            </View>

            {/* 2. Dose */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Dose *</Text>
              <Text style={styles.helperText}>Specify strength and units (e.g. 500 mg, 1 tablet).</Text>
              <TextInput
                accessibilityLabel="Dose"
                value={dose}
                onChangeText={(t) => { setDose(t); if (validationError) setValidationError(""); }}
                placeholder="e.g. 500 mg"
                placeholderTextColor={colors.textMuted}
                style={styles.input}
              />
            </View>

            {/* 3. Optional: What is it for */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>What is it for <Text style={styles.optionalText}>(Optional)</Text></Text>
              <Text style={styles.helperText}>Add a health condition or purpose for this medicine.</Text>
              <TextInput
                accessibilityLabel="What is it for (Optional)"
                value={purpose}
                onChangeText={setPurpose}
                placeholder="e.g. Blood pressure"
                placeholderTextColor={colors.textMuted}
                style={styles.input}
              />
            </View>

            {/* 4. Optional: Instructions */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Instructions <Text style={styles.optionalText}>(Optional)</Text></Text>
              <Text style={styles.helperText}>Notes on how or when to take it.</Text>
              <TextInput
                accessibilityLabel="Instructions (Optional)"
                value={instructions}
                onChangeText={setInstructions}
                placeholder="e.g. After breakfast"
                placeholderTextColor={colors.textMuted}
                style={styles.input}
              />
            </View>

            {/* 5. Pill appearance */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Pill appearance</Text>
              <Text style={styles.helperText}>Choose shape and calm color for your pill tile.</Text>

              <View style={[styles.shapeRow, isCompactWidth && styles.compactGrid]}>
                {SHAPES.map((shape) => {
                  const isSelected = selectedShape === shape.id;
                  return (
                    <TouchableOpacity
                      key={shape.id}
                      accessibilityRole="button"
                      accessibilityState={{ selected: isSelected }}
                      onPress={() => setSelectedShape(shape.id)}
                      style={[
                        styles.shapeCard,
                        isCompactWidth ? styles.compactShapeCard : styles.flex1Card,
                        isSelected && styles.shapeCardSelected,
                      ]}
                    >
                      <View style={[styles.shapePreviewIcon, styles[`shape_${shape.id}`]]} />
                      <Text style={[styles.shapeLabel, isSelected && styles.shapeLabelSelected]}>
                        {shape.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <View style={styles.swatchRow}>
                {COLORS.map((item) => {
                  const isSelected = selectedColor === item.hex;
                  return (
                    <TouchableOpacity
                      key={item.id}
                      accessibilityRole="button"
                      accessibilityLabel={`${item.label} color swatch`}
                      accessibilityState={{ selected: isSelected }}
                      onPress={() => setSelectedColor(item.hex)}
                      style={[
                        styles.colorSwatch,
                        { backgroundColor: item.hex },
                        isSelected && styles.colorSwatchSelected,
                      ]}
                    >
                      {isSelected && <Text style={styles.swatchTick}>✓</Text>}
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* 6. Time of day */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Time of day *</Text>
              <Text style={styles.helperText}>Select one or more times to take this medication.</Text>

              <View style={[styles.timeGrid, isCompactWidth && styles.compactGrid]}>
                {TIME_CARDS.map((card) => {
                  const isSelected = selectedTimes.includes(card.id);
                  return (
                    <TouchableOpacity
                      key={card.id}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: isSelected }}
                      onPress={() => { toggleTime(card.id); if (validationError) setValidationError(""); }}
                      style={[
                        styles.timeCard,
                        isCompactWidth ? styles.compactTimeCard : styles.flex1Card,
                        isSelected && styles.timeCardSelected,
                      ]}
                    >
                      <View style={styles.timeCardHeader}>
                        <Text style={[styles.timeCardTitle, isSelected && styles.timeCardTitleSelected]}>
                          {card.label}
                        </Text>
                        {isSelected && <Text style={styles.timeCardTick}>✓</Text>}
                      </View>
                      <Text style={[styles.timeCardTime, isSelected && styles.timeCardTimeSelected]}>
                        {card.time}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {customTimes.length > 0 && (
                <View style={styles.customTimesRow}>
                  {customTimes.map((ct, idx) => (
                    <View key={idx} style={styles.customTimeChip}>
                      <Text style={styles.customTimeChipText}>{ct}</Text>
                      <TouchableOpacity
                        accessibilityRole="button"
                        accessibilityLabel="Remove custom time"
                        onPress={() => removeCustomTime(idx)}
                        style={styles.removeChipBtn}
                      >
                        <Text style={styles.removeChipText}>×</Text>
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              )}

              {showAddCustom ? (
                <View style={styles.addCustomBox}>
                  <TextInput
                    accessibilityLabel="Custom time input"
                    value={newCustomTime}
                    onChangeText={setNewCustomTime}
                    placeholder="e.g. 3:30 PM"
                    placeholderTextColor={colors.textMuted}
                    style={[styles.input, { flex: 1, minHeight: 48 }]}
                  />
                  <TouchableOpacity
                    accessibilityRole="button"
                    onPress={addCustomTimeAction}
                    style={styles.addCustomConfirmBtn}
                  >
                    <Text style={{ color: colors.white, fontWeight: "600" }}>Add</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    accessibilityRole="button"
                    onPress={() => setShowAddCustom(false)}
                    style={styles.addCustomCancelBtn}
                  >
                    <Text style={{ color: colors.textSecondary }}>Cancel</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity
                  accessibilityRole="button"
                  onPress={() => setShowAddCustom(true)}
                  style={styles.addTimeBtn}
                >
                  <Text style={styles.addTimeBtnText}>+ Add time</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* 7. Duration (days) */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Duration (days)</Text>
              <Text style={styles.helperText}>How many days should this prescription last?</Text>
              <View style={styles.stepperRow}>
                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityLabel="Decrease duration"
                  onPress={() => handleDurationChange(-1)}
                  style={styles.stepBtn}
                >
                  <Text style={styles.stepBtnText}>−</Text>
                </TouchableOpacity>
                <TextInput
                  accessibilityLabel="Duration in days"
                  keyboardType="number-pad"
                  value={durationDays}
                  onChangeText={setDurationDays}
                  style={styles.stepperInput}
                />
                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityLabel="Increase duration"
                  onPress={() => handleDurationChange(1)}
                  style={styles.stepBtn}
                >
                  <Text style={styles.stepBtnText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* 8. Starting Stock */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Starting stock</Text>
              <Text style={styles.helperText}>Number of pills currently on hand.</Text>
              <View style={styles.stepperRow}>
                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityLabel="Decrease stock"
                  onPress={() => handleStockChange(-5)}
                  style={styles.stepBtn}
                >
                  <Text style={styles.stepBtnText}>−</Text>
                </TouchableOpacity>
                <TextInput
                  accessibilityLabel="Starting stock count"
                  keyboardType="number-pad"
                  value={startingStock}
                  onChangeText={setStartingStock}
                  style={styles.stepperInput}
                />
                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityLabel="Increase stock"
                  onPress={() => handleStockChange(5)}
                  style={styles.stepBtn}
                >
                  <Text style={styles.stepBtnText}>+</Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.estimateLiveText}>
                Estimated {estimatedDays} days of supply ({totalTimesCount} {totalTimesCount === 1 ? 'dose' : 'doses'} a day) — Estimate
              </Text>
              <Text style={styles.refillNoteText}>
                We'll show a Refill soon reminder when 3 days or less of stock remain.
              </Text>
            </View>

            {validationError ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{validationError}</Text>
              </View>
            ) : null}

            {/* Medical Disclaimer as proper footer */}
            <View style={styles.disclaimerFooter}>
              <Text style={styles.disclaimerText}>
                This app is not medical advice. Follow your doctor's instructions.
              </Text>
            </View>

            {/* Actions pinned above keyboard and tab bar */}
            <View style={styles.actionsContainer}>
              <TouchableOpacity
                accessibilityRole="button"
                onPress={handleSubmit}
                style={styles.saveButton}
              >
                <Text style={styles.saveButtonText}>Save Medicine</Text>
              </TouchableOpacity>
              <TouchableOpacity
                accessibilityRole="button"
                onPress={onCancel}
                style={styles.cancelButton}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  keyboardAvoid: {
    flex: 1,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    marginBottom: 24,
  },
  backButton: {
    width: 44,
    height: 44,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  headerTextContainer: {
    flex: 1,
  },
  confirmationBox: {
    padding: 32,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surface,
    borderRadius: 16,
    marginVertical: 40,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  formContainer: {
    gap: 22,
    paddingBottom: 32,
  },
  fieldGroup: {
    gap: 6,
  },
  label: {
    ...typography.bodyMedium,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  optionalText: {
    fontWeight: "400",
    color: colors.textMuted,
    fontSize: 14,
  },
  helperText: {
    ...typography.supporting,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  input: {
    width: "100%",
    minHeight: 52,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: colors.white,
    color: colors.textPrimary,
    fontSize: 16,
  },
  shapeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 4,
  },
  compactGrid: {
    flexDirection: "column",
  },
  shapeCard: {
    minHeight: 76,
    padding: 8,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  flex1Card: {
    flex: 1,
    minWidth: 70,
  },
  compactShapeCard: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "flex-start",
    paddingHorizontal: 16,
    minHeight: 50,
  },
  shapeCardSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  shapePreviewIcon: {
    width: 28,
    height: 16,
    backgroundColor: colors.textSecondary,
  },
  shape_oval: {
    borderRadius: 8,
  },
  shape_round: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
  shape_capsule: {
    width: 32,
    height: 14,
    borderRadius: 7,
  },
  shape_softgel: {
    width: 26,
    height: 18,
    borderRadius: 9,
  },
  shapeLabel: {
    ...typography.supporting,
    color: colors.textSecondary,
    fontWeight: "600",
  },
  shapeLabelSelected: {
    color: colors.primaryDark,
  },
  swatchRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 12,
    flexWrap: "wrap",
  },
  colorSwatch: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "transparent",
  },
  colorSwatchSelected: {
    borderColor: colors.textPrimary,
  },
  swatchTick: {
    color: colors.white,
    fontSize: 18,
    fontWeight: "700",
  },
  timeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginTop: 4,
  },
  timeCard: {
    minHeight: 72,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.white,
    justifyContent: "space-between",
  },
  compactTimeCard: {
    width: "100%",
  },
  timeCardSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  timeCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  timeCardTitle: {
    ...typography.bodyMedium,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  timeCardTitleSelected: {
    color: colors.primaryDark,
  },
  timeCardTick: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: "700",
  },
  timeCardTime: {
    ...typography.supporting,
    color: colors.textSecondary,
  },
  timeCardTimeSelected: {
    color: colors.primaryDark,
  },
  customTimesRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 10,
  },
  customTimeChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
    gap: 8,
  },
  customTimeChipText: {
    ...typography.supporting,
    color: colors.textPrimary,
    fontWeight: "600",
  },
  removeChipBtn: {
    width: 20,
    height: 20,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    backgroundColor: colors.borderLight,
  },
  removeChipText: {
    color: colors.textSecondary,
    fontSize: 14,
    fontWeight: "700",
  },
  addCustomBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 10,
  },
  addCustomConfirmBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 10,
    minHeight: 48,
    justifyContent: "center",
  },
  addCustomCancelBtn: {
    paddingHorizontal: 12,
    paddingVertical: 12,
    minHeight: 48,
    justifyContent: "center",
  },
  addTimeBtn: {
    marginTop: 10,
    alignSelf: "flex-start",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceAlt,
  },
  addTimeBtnText: {
    ...typography.bodyMedium,
    color: colors.primary,
    fontWeight: "600",
  },
  stepperRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  stepBtn: {
    width: 48,
    height: 48,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  stepBtnText: {
    fontSize: 24,
    color: colors.textPrimary,
    fontWeight: "600",
  },
  stepperInput: {
    flex: 1,
    minHeight: 52,
    textAlign: "center",
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: colors.white,
    fontSize: 18,
    fontWeight: "700",
  },
  estimateLiveText: {
    ...typography.supporting,
    color: colors.textPrimary,
    fontWeight: "600",
    marginTop: 6,
  },
  refillNoteText: {
    ...typography.supporting,
    color: colors.textMuted,
    fontStyle: "italic",
    marginTop: 2,
  },
  errorBox: {
    padding: 12,
    borderRadius: 8,
    backgroundColor: colors.dangerLight,
    borderWidth: 1,
    borderColor: colors.danger,
  },
  errorText: {
    ...typography.bodyMedium,
    color: colors.danger,
    fontWeight: "600",
  },
  disclaimerFooter: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: colors.surfaceAlt,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.borderLight,
    alignItems: "center",
  },
  disclaimerText: {
    fontSize: 13,
    color: colors.textMuted,
    textAlign: "center",
    lineHeight: 18,
  },
  actionsContainer: {
    gap: 12,
    marginTop: 8,
  },
  saveButton: {
    width: "100%",
    minHeight: 54,
    backgroundColor: colors.primary,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  saveButtonText: {
    ...typography.button,
    color: colors.white,
    fontWeight: "700",
  },
  cancelButton: {
    width: "100%",
    minHeight: 52,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelButtonText: {
    ...typography.button,
    color: colors.textSecondary,
    fontWeight: "600",
  },
});

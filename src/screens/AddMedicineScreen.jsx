import { useState } from "react";

import { colors } from "../theme/colors";
import { spacing } from "../theme/spacing";
import { typography } from "../theme/typography";

import ScreenContainer from "../components/common/ScreenContainer";
import AppHeader from "../components/common/AppHeader";
import TimePickerChip from "../components/medicine/TimePickerChip";

const TIME_OPTIONS = [
  { id: "morning", label: "Morning", time: "8:00 AM" },
  { id: "afternoon", label: "Afternoon", time: "2:00 PM" },
  { id: "evening", label: "Evening", time: "6:00 PM" },
  { id: "night", label: "Night", time: "9:00 PM" },
];

const inputStyle = {
  width: "100%",
  minHeight: 52,
  boxSizing: "border-box",
  padding: "12px 14px",
  border: `1.5px solid ${colors.borderStrong}`,
  borderRadius: 12,
  background: colors.white,
  color: colors.textPrimary,
  fontFamily: "inherit",
  fontSize: 17,
};

const labelStyle = {
  display: "block",
  marginBottom: 6,
  color: colors.textPrimary,
  ...typography.bodyMedium,
  fontWeight: 700,
  fontSize: 16,
};

const helperStyle = {
  ...typography.supporting,
  color: colors.textSecondary,
  fontSize: 14,
  margin: "6px 0 0",
};

export default function AddMedicineScreen({
  onSave,
  onCancel,
  initialMedicine = null,
}) {
  const [name, setName] = useState(initialMedicine?.name || "");
  const [dose, setDose] = useState(initialMedicine?.dose || "");
  const [selectedTimes, setSelectedTimes] = useState(
    initialMedicine?.schedule?.map((item) => item.period) || ["morning"]
  );
  const [customTimes, setCustomTimes] = useState(
    initialMedicine?.schedule?.filter((item) => !TIME_OPTIONS.some(o => o.id === item.period)) || []
  );
  const [customInput, setCustomInput] = useState("");

  const [durationDays, setDurationDays] = useState(
    initialMedicine?.durationDays?.toString() || "30"
  );
  const [startingStock, setStartingStock] = useState(
    initialMedicine?.startingStock?.toString() || "30"
  );
  const [errorMessage, setErrorMessage] = useState("");

  const toggleTime = (timeId) => {
    setSelectedTimes((current) =>
      current.includes(timeId)
        ? current.filter((item) => item !== timeId)
        : [...current, timeId]
    );
  };

  const handleAddCustomTime = (e) => {
    e.preventDefault();
    if (!customInput.trim()) return;
    const newCustom = {
      id: `custom-${Date.now()}`,
      period: `custom-${Date.now()}`,
      label: customInput.trim(),
      time: customInput.trim(),
    };
    setCustomTimes((prev) => [...prev, newCustom]);
    setCustomInput("");
  };

  const handleRemoveCustomTime = (id) => {
    setCustomTimes((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const totalSelectedCount = selectedTimes.length + customTimes.length;

    if (!name.trim()) {
      setErrorMessage("Please enter a medicine name.");
      return;
    }
    if (!dose.trim()) {
      setErrorMessage("Please enter a dose (e.g. 500 mg).");
      return;
    }
    if (totalSelectedCount === 0) {
      setErrorMessage("Please select at least one time of day.");
      return;
    }
    const durationNum = Number(durationDays);
    if (isNaN(durationNum) || durationNum <= 0) {
      setErrorMessage("Please enter a valid duration in days.");
      return;
    }
    const stockNum = Number(startingStock);
    if (isNaN(stockNum) || stockNum <= 0) {
      setErrorMessage("Please enter a valid starting stock.");
      return;
    }

    setErrorMessage("");

    const baseSchedule = TIME_OPTIONS.filter((option) =>
      selectedTimes.includes(option.id)
    ).map((option) => ({
      id: option.id,
      period: option.id,
      label: option.label,
      time: option.time,
    }));

    const schedule = [...baseSchedule, ...customTimes];

    const medicine = {
      id: initialMedicine?.id || `medicine-${Date.now()}`,
      name: name.trim(),
      dose: dose.trim(),
      schedule,
      durationDays: durationNum,
      startingStock: stockNum,
      remainingStock: initialMedicine ? initialMedicine.remainingStock : stockNum,
      estimatedRemainingDays: Math.floor(
        (initialMedicine ? initialMedicine.remainingStock : stockNum) / Math.max(1, totalSelectedCount)
      ),
    };

    const result = onSave?.(medicine);
    if (result === false) {
      setErrorMessage("Unable to save medicine. Please try again.");
    }
  };

  return (
    <ScreenContainer>
      <AppHeader
        title={initialMedicine ? "Edit Medicine" : "Add Medicine"}
        subtitle="Enter medicine details, schedule, and stock."
        action={
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close"
            style={{
              minWidth: 44,
              minHeight: 44,
              border: `1px solid ${colors.borderStrong}`,
              borderRadius: 12,
              background: colors.white,
              color: colors.textPrimary,
              fontSize: 22,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
            }}
          >
            ×
          </button>
        }
      />

      <form
        onSubmit={handleSubmit}
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 22,
          paddingBottom: 60,
        }}
      >
        {/* 1. Medicine Name */}
        <div>
          <label htmlFor="medicine-name" style={labelStyle}>
            Medicine Name
          </label>
          <input
            id="medicine-name"
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Metformin"
            autoComplete="off"
            style={inputStyle}
          />
          <p style={helperStyle}>Enter brand or generic medicine name.</p>
        </div>

        {/* 2. Dose */}
        <div>
          <label htmlFor="medicine-dose" style={labelStyle}>
            Dose
          </label>
          <input
            id="medicine-dose"
            type="text"
            value={dose}
            onChange={(event) => setDose(event.target.value)}
            placeholder="e.g. 500 mg or 1 tablet"
            style={inputStyle}
          />
          <p style={helperStyle}>Specify strength per dose.</p>
        </div>

        {/* 3. Times of Day - Four big cards */}
        <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
          <legend style={labelStyle}>Times of Day</legend>
          <p style={{ ...helperStyle, margin: "0 0 12px" }}>
            Tap one or more times when you take this medicine.
          </p>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
              gap: 12,
            }}
          >
            {TIME_OPTIONS.map((option) => (
              <TimePickerChip
                key={option.id}
                label={option.label}
                time={option.time}
                selected={selectedTimes.includes(option.id)}
                onClick={() => toggleTime(option.id)}
              />
            ))}
          </div>

          {/* Custom time chips */}
          <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ display: "flex", gap: 8 }}>
              <input
                type="text"
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                placeholder="Add custom time (e.g. 10:30 AM)"
                style={{ ...inputStyle, minHeight: 44, fontSize: 15, flex: 1 }}
              />
              <button
                type="button"
                onClick={handleAddCustomTime}
                style={{
                  minHeight: 44,
                  minWidth: 44,
                  padding: "0 16px",
                  border: 0,
                  borderRadius: 10,
                  background: colors.primary,
                  color: colors.white,
                  ...typography.button,
                  fontSize: 14,
                  cursor: "pointer",
                }}
              >
                Add Time
              </button>
            </div>

            {customTimes.length > 0 && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 6 }}>
                {customTimes.map((item) => (
                  <span
                    key={item.id}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      padding: "6px 12px",
                      borderRadius: 10,
                      background: colors.primaryLight,
                      color: colors.primaryDark,
                      ...typography.supporting,
                      fontSize: 14,
                      fontWeight: 600,
                      border: `1px solid ${colors.primary}`,
                    }}
                  >
                    {item.label}
                    <button
                      type="button"
                      onClick={() => handleRemoveCustomTime(item.id)}
                      aria-label={`Remove ${item.label}`}
                      style={{
                        background: "transparent",
                        border: 0,
                        color: colors.primaryDark,
                        cursor: "pointer",
                        fontSize: 16,
                        fontWeight: 700,
                        padding: 0,
                        lineHeight: 1,
                        width: 44,
                        height: 44,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </fieldset>

        {/* 4. Duration (days) with Stepper and direct typing */}
        <div>
          <label htmlFor="duration-days" style={labelStyle}>
            Duration (days)
          </label>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button
              type="button"
              onClick={() =>
                setDurationDays((prev) =>
                  Math.max(1, Number(prev || 30) - 5).toString()
                )
              }
              aria-label="Decrease duration"
              style={{
                minWidth: 44,
                minHeight: 44,
                borderRadius: 12,
                border: `1.5px solid ${colors.borderStrong}`,
                background: colors.white,
                fontSize: 22,
                fontWeight: 700,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              −
            </button>
            <input
              id="duration-days"
              type="number"
              min="1"
              step="1"
              inputMode="numeric"
              value={durationDays}
              onChange={(event) => setDurationDays(event.target.value)}
              placeholder="e.g. 30"
              style={{ ...inputStyle, textAlign: "center", fontSize: 20, fontWeight: 700 }}
            />
            <button
              type="button"
              onClick={() =>
                setDurationDays((prev) =>
                  (Number(prev || 30) + 5).toString()
                )
              }
              aria-label="Increase duration"
              style={{
                minWidth: 44,
                minHeight: 44,
                borderRadius: 12,
                border: `1.5px solid ${colors.borderStrong}`,
                background: colors.white,
                fontSize: 22,
                fontWeight: 700,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              +
            </button>
          </div>
          <p style={helperStyle}>Total duration of this prescription course.</p>
        </div>

        {/* 5. Starting Stock with Stepper and direct typing */}
        <div>
          <label htmlFor="starting-stock" style={labelStyle}>
            Starting Stock (tablets)
          </label>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button
              type="button"
              onClick={() =>
                setStartingStock((prev) =>
                  Math.max(1, Number(prev || 30) - 10).toString()
                )
              }
              aria-label="Decrease stock"
              style={{
                minWidth: 44,
                minHeight: 44,
                borderRadius: 12,
                border: `1.5px solid ${colors.borderStrong}`,
                background: colors.white,
                fontSize: 22,
                fontWeight: 700,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              −
            </button>
            <input
              id="starting-stock"
              type="number"
              min="1"
              step="1"
              inputMode="numeric"
              value={startingStock}
              onChange={(event) => setStartingStock(event.target.value)}
              placeholder="e.g. 60"
              style={{ ...inputStyle, textAlign: "center", fontSize: 20, fontWeight: 700 }}
            />
            <button
              type="button"
              onClick={() =>
                setStartingStock((prev) =>
                  (Number(prev || 30) + 10).toString()
                )
              }
              aria-label="Increase stock"
              style={{
                minWidth: 44,
                minHeight: 44,
                borderRadius: 12,
                border: `1.5px solid ${colors.borderStrong}`,
                background: colors.white,
                fontSize: 22,
                fontWeight: 700,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              +
            </button>
          </div>
          <p style={helperStyle}>
            We'll show a Refill soon reminder when 3 days or less of stock remain.
          </p>
        </div>

        {errorMessage && (
          <div
            style={{
              background: colors.dangerLight,
              color: colors.danger,
              padding: 14,
              borderRadius: 12,
              ...typography.bodyMedium,
              fontWeight: 600,
              border: `1px solid ${colors.danger}`,
            }}
          >
            {errorMessage}
          </div>
        )}

        {/* Large Save button always visible at the bottom, not hidden behind nav/keyboard */}
        <div style={{ display: "flex", gap: 12, marginTop: 16, position: "sticky", bottom: 0, background: colors.background, paddingTop: 12, paddingBottom: 16, zIndex: 10 }}>
          <button
            type="button"
            onClick={onCancel}
            style={{
              flex: 1,
              minHeight: 56,
              padding: "14px 16px",
              border: `1.5px solid ${colors.borderStrong}`,
              borderRadius: 14,
              background: colors.white,
              color: colors.textPrimary,
              ...typography.button,
              fontSize: 17,
              cursor: "pointer",
            }}
          >
            Cancel
          </button>
          <button
            type="submit"
            style={{
              flex: 1,
              minHeight: 56,
              padding: "14px 16px",
              border: "none",
              borderRadius: 14,
              background: colors.primary,
              color: colors.white,
              ...typography.button,
              fontSize: 17,
              fontWeight: 700,
              cursor: "pointer",
              boxShadow: "0 6px 16px rgba(8, 126, 128, 0.3)",
            }}
          >
            Save Medicine
          </button>
        </div>
      </form>
    </ScreenContainer>
  );
}

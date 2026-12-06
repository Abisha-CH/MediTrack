import { useState } from "react";

import { colors } from "../theme/colors";
import { spacing } from "../theme/spacing";
import { typography } from "../theme/typography";

import ScreenContainer from "../components/common/ScreenContainer";
import AppHeader from "../components/common/AppHeader";
import InlineError from "../components/common/InlineError";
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
  border: `1.5px solid ${colors.borderStrong || colors.border}`,
  borderRadius: 10,
  background: colors.white,
  color: colors.textPrimary,
  fontFamily: "inherit",
  fontSize: 17,
};

const labelStyle = {
  display: "block",
  marginBottom: 8,
  color: colors.textPrimary,
  ...typography.bodyMedium,
  fontWeight: 700,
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
  const [durationDays, setDurationDays] = useState(
    initialMedicine?.durationDays?.toString() || "30"
  );
  const [startingStock, setStartingStock] = useState(
    initialMedicine?.startingStock?.toString() || "30"
  );
  const [hasError, setHasError] = useState(false);

  const toggleTime = (timeId) => {
    setSelectedTimes((current) =>
      current.includes(timeId)
        ? current.filter((item) => item !== timeId)
        : [...current, timeId]
    );
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const valid =
      name.trim().length > 0 &&
      dose.trim().length > 0 &&
      selectedTimes.length > 0 &&
      Number(durationDays) > 0 &&
      Number(startingStock) > 0;

    if (!valid) {
      setHasError(true);
      return;
    }

    const stock = Number(startingStock);
    const scheduleCount = selectedTimes.length;

    const schedule = TIME_OPTIONS.filter((option) =>
      selectedTimes.includes(option.id)
    ).map((option) => ({
      id: option.id,
      period: option.id,
      label: option.label,
      time: option.time,
    }));

    const medicine = {
      id: initialMedicine?.id || `medicine-${Date.now()}`,
      name: name.trim(),
      dose: dose.trim(),
      schedule,
      durationDays: Number(durationDays),
      startingStock: stock,
      remainingStock: initialMedicine ? initialMedicine.remainingStock : stock,
      estimatedRemainingDays: Math.floor(
        (initialMedicine ? initialMedicine.remainingStock : stock) / scheduleCount
      ),
    };

    setHasError(false);

    const result = onSave?.(medicine);
    if (result === false) {
      setHasError(true);
    }
  };

  return (
    <ScreenContainer>
      <AppHeader
        title={initialMedicine ? "Edit Medicine" : "Add Medicine"}
        subtitle="Enter your medicine details and schedule."
        action={
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close"
            style={{
              minWidth: 48,
              minHeight: 48,
              border: `1px solid ${colors.border}`,
              borderRadius: 10,
              background: colors.white,
              color: colors.textPrimary,
              fontSize: 24,
              cursor: "pointer",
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
          gap: 20,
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
            placeholder="e.g. 1 tablet / 500 mg"
            style={inputStyle}
          />
        </div>

        {/* 3. Times of Day */}
        <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
          <legend style={labelStyle}>Times of Day</legend>
          <p style={{ ...typography.supporting, color: colors.textSecondary, margin: "0 0 10px" }}>
            Select one or more times when you take this medicine.
          </p>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
              gap: 10,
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
        </fieldset>

        {/* 4. Duration (days) with Stepper */}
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
              style={{
                minWidth: 48,
                minHeight: 48,
                borderRadius: 10,
                border: `1.5px solid ${colors.borderStrong}`,
                background: colors.white,
                fontSize: 20,
                fontWeight: 700,
                cursor: "pointer",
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
              style={{ ...inputStyle, textAlign: "center" }}
            />
            <button
              type="button"
              onClick={() =>
                setDurationDays((prev) =>
                  (Number(prev || 30) + 5).toString()
                )
              }
              style={{
                minWidth: 48,
                minHeight: 48,
                borderRadius: 10,
                border: `1.5px solid ${colors.borderStrong}`,
                background: colors.white,
                fontSize: 20,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              +
            </button>
          </div>
          <p style={{ ...typography.supporting, color: colors.textSecondary, margin: "6px 0 0", fontSize: 13 }}>
            Total duration of this prescription course.
          </p>
        </div>

        {/* 5. Starting Stock */}
        <div>
          <label htmlFor="starting-stock" style={labelStyle}>
            Starting Stock (tablets)
          </label>
          <input
            id="starting-stock"
            type="number"
            min="1"
            step="1"
            inputMode="numeric"
            value={startingStock}
            onChange={(event) => setStartingStock(event.target.value)}
            placeholder="e.g. 60"
            style={inputStyle}
          />
          <p style={{ ...typography.supporting, color: colors.textSecondary, margin: "6px 0 0", fontSize: 13 }}>
            We'll show a Refill soon reminder when 3 days or less remain.
          </p>
        </div>

        {hasError && <InlineError />}

        <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
          <button
            type="button"
            onClick={onCancel}
            style={{
              flex: 1,
              minHeight: 52,
              padding: "12px 16px",
              border: `1.5px solid ${colors.borderStrong}`,
              borderRadius: spacing.buttonRadius || 10,
              background: colors.white,
              color: colors.textPrimary,
              ...typography.button,
              cursor: "pointer",
            }}
          >
            Cancel
          </button>
          <button
            type="submit"
            style={{
              flex: 1,
              minHeight: 52,
              padding: "12px 16px",
              border: "none",
              borderRadius: spacing.buttonRadius || 10,
              background: colors.primary,
              color: colors.white,
              ...typography.button,
              cursor: "pointer",
            }}
          >
            Save Medicine
          </button>
        </div>
      </form>
    </ScreenContainer>
  );
}

import { useState } from "react";
import { colors } from "../../theme/colors";
import { spacing } from "../../theme/spacing";
import { typography } from "../../theme/typography";
import InlineError from "../common/InlineError";

export default function VitalInput({ type, onSave, isSaving = false }) {
  const isBloodPressure = type === "bloodPressure";

  const [sugarValue, setSugarValue] = useState("");
  const [systolic, setSystolic] = useState("");
  const [diastolic, setDiastolic] = useState("");
  const [hasError, setHasError] = useState(false);

  const inputStyle = {
    width: "100%",
    minWidth: 0,
    minHeight: 56,
    boxSizing: "border-box",
    padding: "12px 14px",
    border: `1px solid ${colors.border}`,
    borderRadius: spacing.inputRadius || 10,
    backgroundColor: colors.surface || "#FFFFFF",
    color: colors.textPrimary,
    fontSize: 17,
    outlineColor: colors.primary,
  };

  const labelStyle = {
    display: "block",
    marginBottom: 8,
    color: colors.textPrimary,
    ...typography.bodyMedium,
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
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
    } catch {
      setHasError(true);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 16,
      }}
    >
      {isBloodPressure ? (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 12,
          }}
        >
          <div>
            <label style={labelStyle} htmlFor="systolic">
              Systolic (mmHg)
            </label>
            <input
              id="systolic"
              type="number"
              inputMode="numeric"
              min="1"
              step="1"
              placeholder="120"
              value={systolic}
              onChange={(event) => setSystolic(event.target.value)}
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle} htmlFor="diastolic">
              Diastolic (mmHg)
            </label>
            <input
              id="diastolic"
              type="number"
              inputMode="numeric"
              min="1"
              step="1"
              placeholder="80"
              value={diastolic}
              onChange={(event) => setDiastolic(event.target.value)}
              style={inputStyle}
            />
          </div>
        </div>
      ) : (
        <div>
          <label style={labelStyle} htmlFor="sugar-value">
            Blood Sugar (mg/dL)
          </label>
          <input
            id="sugar-value"
            type="number"
            inputMode="decimal"
            min="0.1"
            step="any"
            placeholder="Enter reading e.g. 112"
            value={sugarValue}
            onChange={(event) => setSugarValue(event.target.value)}
            style={inputStyle}
          />
        </div>
      )}

      {hasError && <InlineError />}

      <button
        type="submit"
        disabled={isSaving}
        style={{
          width: "100%",
          minHeight: 52,
          border: "none",
          borderRadius: spacing.buttonRadius || 10,
          backgroundColor: colors.primary,
          color: "#FFFFFF",
          cursor: isSaving ? "wait" : "pointer",
          opacity: isSaving ? 0.7 : 1,
          ...typography.button,
        }}
      >
        {isSaving ? "Saving..." : "Save Reading"}
      </button>
    </form>
  );
}

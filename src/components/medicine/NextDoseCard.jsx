import { colors } from "../../theme/colors";
import { spacing } from "../../theme/spacing";
import { typography } from "../../theme/typography";
import PrimaryButton from "../common/PrimaryButton";

const cardStyle = {
  background: colors.surface,
  border: `1px solid ${colors.border}`,
  borderRadius: 16,
  padding: spacing.cardPadding,
  boxShadow: "0 2px 8px rgba(23, 43, 58, 0.04)",
};

export default function NextDoseCard({ dose, onTaken, onSkipped }) {
  if (!dose) {
    return (
      <section aria-label="Next dose" style={{ ...cardStyle, background: colors.primaryLight, borderColor: "#B8DEDA" }}>
        <p style={{ ...typography.bodyMedium, color: colors.primaryDark, margin: 0 }}>You’re all caught up</p>
        <h2 style={{ ...typography.cardTitle, color: colors.textPrimary, margin: "8px 0 0" }}>No upcoming doses</h2>
        <p style={{ ...typography.supporting, color: colors.textSecondary, margin: "6px 0 0" }}>
          Your scheduled doses for today are complete.
        </p>
      </section>
    );
  }

  return (
    <section aria-label="Next dose" style={{ ...cardStyle, border: `2px solid ${colors.primary}`, padding: 18 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
        <p style={{ ...typography.bodyMedium, color: colors.primaryDark, margin: 0 }}>NEXT DOSE</p>
        <span style={{ ...typography.bodyMedium, color: colors.textSecondary }}>{dose.scheduledTime}</span>
      </div>
      <h2 style={{ ...typography.sectionTitle, color: colors.textPrimary, margin: "12px 0 4px" }}>{dose.medicineName}</h2>
      <p style={{ ...typography.body, color: colors.textSecondary, margin: 0 }}>{dose.dose}</p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 18 }}>
        <PrimaryButton onClick={() => onTaken?.(dose)} style={{ flex: "1 1 120px" }}>✓ Taken</PrimaryButton>
        <button
          type="button"
          onClick={() => onSkipped?.(dose)}
          style={{
            minHeight: 52, minWidth: 48, flex: "1 1 120px", padding: "12px 16px",
            border: `1.5px solid ${colors.borderStrong}`, borderRadius: spacing.buttonRadius,
            background: colors.white, color: colors.skipped, ...typography.button, cursor: "pointer",
          }}
        >
          Skip dose
        </button>
      </div>
    </section>
  );
}

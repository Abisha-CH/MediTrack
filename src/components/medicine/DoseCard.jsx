import { colors } from "../../theme/colors";
import { spacing } from "../../theme/spacing";
import { typography } from "../../theme/typography";
import PrimaryButton from "../common/PrimaryButton";
import StatusBadge from "../common/StatusBadge";

export default function DoseCard({ dose, onTaken, onSkipped, onUndo }) {
  const isPending = !dose.status || dose.status === "pending";

  return (
    <article
      style={{
        background: colors.surface,
        border: `1px solid ${colors.border}`,
        borderRadius: 14,
        padding: 14,
        display: "flex",
        flexDirection: "column",
        gap: 12,
        opacity: isPending ? 1 : 0.85,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
        <div style={{ minWidth: 0 }}>
          <h3 style={{ ...typography.cardTitle, color: colors.textPrimary, margin: 0 }}>
            {dose.medicineName}
          </h3>
          <p style={{ ...typography.supporting, color: colors.textSecondary, margin: "4px 0 0" }}>
            {dose.dose}
          </p>
        </div>
        <span style={{ ...typography.bodyMedium, color: colors.textPrimary, whiteSpace: "nowrap" }}>
          {dose.scheduledTime}
        </span>
      </div>

      {isPending ? (
        <div style={{ display: "flex", gap: 10 }}>
          <PrimaryButton onClick={() => onTaken?.(dose)} style={{ flex: 1 }}>
            ✓ Taken
          </PrimaryButton>
          <button
            type="button"
            onClick={() => onSkipped?.(dose)}
            style={{
              minHeight: 52,
              minWidth: 48,
              flex: 1,
              padding: "10px 14px",
              border: `1.5px solid ${colors.borderStrong}`,
              borderRadius: spacing.buttonRadius,
              background: colors.white,
              color: colors.skipped,
              ...typography.button,
              cursor: "pointer",
            }}
          >
            Skip
          </button>
        </div>
      ) : (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
          <StatusBadge status={dose.status} />
          {onUndo && (
            <button
              type="button"
              onClick={() => onUndo?.(dose)}
              style={{
                minHeight: 36,
                padding: "4px 12px",
                border: `1px solid ${colors.border}`,
                borderRadius: 8,
                background: colors.white,
                color: colors.primary,
                ...typography.supporting,
                fontSize: 14,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Undo
            </button>
          )}
        </div>
      )}
    </article>
  );
}

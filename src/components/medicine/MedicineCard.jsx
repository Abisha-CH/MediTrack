import { colors } from "../../theme/colors";
import { spacing } from "../../theme/spacing";
import { typography } from "../../theme/typography";
import StatusBadge from "../common/StatusBadge";

const PASTEL_PALETTES = [
  { bg: "#E6F4F3", fg: "#087E80" }, // Teal
  { bg: "#E0F2FE", fg: "#0284C7" }, // Blue
  { bg: "#FEF3C7", fg: "#D97706" }, // Amber
  { bg: "#F3E8FF", fg: "#9333EA" }, // Purple
];

export default function MedicineCard({ medicine, onEdit, onDelete }) {
  const lowStock = Number(medicine.estimatedRemainingDays) <= 3;
  const start = Math.max(Number(medicine.startingStock) || 0, 1);
  const remaining = Math.max(Number(medicine.remainingStock) || 0, 0);
  const stockPercent = Math.max(0, Math.min(100, (remaining / start) * 100));

  const paletteIndex =
    (medicine.id || "").split("").reduce((acc, char) => acc + char.charCodeAt(0), 0) %
    PASTEL_PALETTES.length;
  const tileColor = PASTEL_PALETTES[paletteIndex];

  return (
    <article
      style={{
        background: colors.surface,
        border: lowStock ? `2px solid ${colors.warning || "#D18A25"}` : `1px solid ${colors.border}`,
        borderRadius: 14,
        padding: spacing.cardPadding,
        display: "flex",
        flexDirection: "column",
        gap: 14,
        boxShadow: "0 2px 8px rgba(23, 43, 58, 0.035)",
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: tileColor.bg,
              color: tileColor.fg,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 22,
              flexShrink: 0,
            }}
            aria-hidden="true"
          >
            💊
          </div>
          <div style={{ minWidth: 0 }}>
            <h2 style={{ ...typography.cardTitle, color: colors.textPrimary, margin: 0 }}>
              {medicine.name}
            </h2>
            <p style={{ ...typography.body, color: colors.textSecondary, margin: "2px 0 0" }}>
              {medicine.dose}
            </p>
          </div>
        </div>

        {lowStock ? <StatusBadge status="refill" /> : null}
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        {(medicine.schedule || []).map((sch) => (
          <span
            key={sch.id}
            style={{
              display: "inline-block",
              padding: "4px 10px",
              borderRadius: 8,
              background: colors.background,
              color: colors.textPrimary,
              ...typography.supporting,
              fontSize: 13,
              fontWeight: 500,
              border: `1px solid ${colors.border}`,
            }}
          >
            {sch.label || sch.period} · {sch.time}
          </span>
        ))}
      </div>

      <div style={{ background: colors.background, padding: 12, borderRadius: 10 }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 8, marginBottom: 6 }}>
          <span style={{ ...typography.bodyMedium, color: colors.textPrimary, fontSize: 15 }}>
            {remaining} tablets left · About {medicine.estimatedRemainingDays} days
          </span>
          <span style={{ ...typography.supporting, color: lowStock ? colors.warning : colors.textSecondary, fontSize: 13 }}>
            {stockPercent}% stock
          </span>
        </div>
        <div
          role="progressbar"
          aria-label={`Estimated medicine stock: ${remaining} of ${start} units remaining`}
          aria-valuemin={0}
          aria-valuemax={start}
          aria-valuenow={Math.min(remaining, start)}
          style={{ height: 8, borderRadius: 99, background: colors.skippedLight, overflow: "hidden" }}
        >
          <div
            style={{
              width: `${stockPercent}%`,
              height: "100%",
              borderRadius: 99,
              background: lowStock ? "#D18A25" : colors.primary,
            }}
          />
        </div>
      </div>

      {lowStock && (
        <div
          style={{
            background: colors.warningLight || "#FFF1D9",
            color: colors.warning || "#A65B08",
            padding: "8px 12px",
            borderRadius: 8,
            ...typography.supporting,
            fontSize: 13,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <span>Refill soon: Order more from your pharmacy.</span>
        </div>
      )}

      <div style={{ display: "flex", gap: 10, borderTop: `1px solid ${colors.border}`, paddingTop: 12 }}>
        <button
          type="button"
          onClick={() => onEdit?.(medicine)}
          style={{
            minHeight: 44,
            minWidth: 48,
            flex: 1,
            border: `1px solid ${colors.borderStrong}`,
            borderRadius: 10,
            background: colors.white,
            color: colors.textPrimary,
            ...typography.bodyMedium,
            cursor: "pointer",
          }}
        >
          Edit
        </button>
        <button
          type="button"
          onClick={() => onDelete?.(medicine.id)}
          style={{
            minHeight: 44,
            minWidth: 48,
            flex: 1,
            border: `1px solid ${colors.border}`,
            borderRadius: 10,
            background: colors.white,
            color: colors.danger,
            ...typography.bodyMedium,
            cursor: "pointer",
          }}
        >
          Delete
        </button>
      </div>
    </article>
  );
}

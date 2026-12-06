import { colors } from "../../theme/colors";
import { spacing } from "../../theme/spacing";
import { typography } from "../../theme/typography";
import StatusBadge from "../common/StatusBadge";

const PASTEL_PALETTES = [
  { bg: "#E6F4F3", fg: "#087E80" }, // Teal
  { bg: "#E0F2FE", fg: "#0284C7" }, // Blue
  { bg: "#FEF3C7", fg: "#D97706" }, // Amber
  { bg: "#F3E8FF", fg: "#9333EA" }, // Purple
  { bg: "#FCE7F3", fg: "#DB2777" }, // Pink
  { bg: "#FEF08A", fg: "#CA8A04" }, // Yellow
];

export default function MedicineCard({ medicine, onEdit, onDeleteRequest }) {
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
        border: lowStock ? `2px solid ${colors.warning}` : `1px solid ${colors.border}`,
        borderRadius: 16,
        padding: 18,
        display: "flex",
        flexDirection: "column",
        gap: 14,
        boxShadow: "0 4px 12px rgba(28, 45, 55, 0.05)",
        position: "relative",
        minWidth: 0,
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0, flex: 1 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              background: tileColor.bg,
              color: tileColor.fg,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 24,
              flexShrink: 0,
            }}
            aria-hidden="true"
          >
            💊
          </div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <h2
              style={{
                ...typography.cardTitle,
                color: colors.textPrimary,
                margin: 0,
                fontSize: 19,
                overflowWrap: "break-word",
              }}
            >
              {medicine.name}
            </h2>
            <p
              style={{
                ...typography.body,
                color: colors.textSecondary,
                margin: "2px 0 0",
                fontSize: 16,
                overflowWrap: "break-word",
              }}
            >
              {medicine.dose}
            </p>
          </div>
        </div>

        {/* Small corner icons for edit and delete with exact 44px tap area */}
        <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
          {lowStock && <StatusBadge status="refill" />}
          <button
            type="button"
            onClick={() => onEdit?.(medicine)}
            aria-label={`Edit ${medicine.name}`}
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              border: `1px solid ${colors.borderStrong}`,
              background: colors.white,
              color: colors.textPrimary,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
              flexShrink: 0,
            }}
            title="Edit medicine"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
            </svg>
          </button>
          <button
            type="button"
            onClick={() => onDeleteRequest?.(medicine)}
            aria-label={`Delete ${medicine.name}`}
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              border: `1px solid ${colors.border}`,
              background: colors.white,
              color: colors.danger,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
              flexShrink: 0,
            }}
            title="Delete medicine"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              <line x1="10" y1="11" x2="10" y2="17"></line>
              <line x1="14" y1="11" x2="14" y2="17"></line>
            </svg>
          </button>
        </div>
      </div>

      {/* Schedule chips */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, minWidth: 0 }}>
        {(medicine.schedule || []).map((sch) => (
          <span
            key={sch.id}
            style={{
              display: "inline-block",
              padding: "6px 12px",
              borderRadius: 8,
              background: colors.background,
              color: colors.textPrimary,
              ...typography.supporting,
              fontSize: 14,
              fontWeight: 600,
              border: `1px solid ${colors.border}`,
              textTransform: "capitalize",
            }}
          >
            {sch.label || sch.period}
          </span>
        ))}
      </div>

      {/* Stock in plain words */}
      <div style={{ background: colors.background, padding: 12, borderRadius: 12, border: `1px solid ${colors.border}`, minWidth: 0 }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 8, marginBottom: 6, flexWrap: "wrap" }}>
          <span style={{ ...typography.bodyMedium, color: colors.textPrimary, fontSize: 15, fontWeight: 600 }}>
            {remaining} tablets left · about {medicine.estimatedRemainingDays} {Number(medicine.estimatedRemainingDays) === 1 ? "day" : "days"}
          </span>
          <span style={{ ...typography.supporting, color: lowStock ? colors.warning : colors.textSecondary, fontSize: 13, fontWeight: 700 }}>
            {stockPercent}% stock
          </span>
        </div>
        <div
          role="progressbar"
          aria-label={`Estimated medicine stock: ${remaining} units remaining`}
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
              background: lowStock ? colors.warning : colors.primary,
            }}
          />
        </div>
      </div>

      {/* Low stock message */}
      {lowStock && (
        <div
          style={{
            background: colors.warningLight,
            color: "#92400E",
            padding: "10px 14px",
            borderRadius: 10,
            ...typography.supporting,
            fontSize: 14,
            fontWeight: 600,
            display: "flex",
            alignItems: "center",
            gap: 8,
            border: `1px solid ${colors.warning}`,
          }}
        >
          <span aria-hidden="true">⚠️</span>
          <span>About {medicine.estimatedRemainingDays} days left. Order more from your pharmacy.</span>
        </div>
      )}
    </article>
  );
}

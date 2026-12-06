import { colors } from "../../theme/colors";
import { typography } from "../../theme/typography";

const statusConfig = {
  taken: { label: "Taken", symbol: "✓", background: colors.successLight, foreground: colors.success },
  skipped: { label: "Skipped", symbol: "−", background: colors.skippedLight, foreground: colors.skipped },
  missed: { label: "Missed", symbol: "!", background: colors.dangerLight, foreground: colors.danger },
  refill: { label: "Refill soon", symbol: "!", background: colors.warningLight, foreground: colors.warning },
};

export default function StatusBadge({ status }) {
  const config = statusConfig[status];
  if (!config) return null;

  return (
    <span
      role="status"
      aria-label={config.label}
      style={{
        minHeight: 32,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 7,
        padding: "5px 11px",
        borderRadius: 999,
        background: config.background,
        color: config.foreground,
        ...typography.badge,
        whiteSpace: "nowrap",
      }}
    >
      <span aria-hidden="true" style={{ fontSize: 17, fontWeight: 800 }}>{config.symbol}</span>
      {config.label}
    </span>
  );
}

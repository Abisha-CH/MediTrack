import { colors } from "../../theme/colors";
import { typography } from "../../theme/typography";

export default function TimePickerChip({
  label,
  time,
  selected = false,
  onClick,
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      style={{
        width: "100%",
        minHeight: 64,
        minWidth: 48,
        padding: "10px 12px",
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
        justifyContent: "center",
        gap: 4,
        borderRadius: 12,
        border: `1.5px solid ${
          selected ? colors.primary : colors.borderStrong || colors.border
        }`,
        background: selected ? colors.primaryLight || "#DDF3F0" : colors.white,
        color: selected ? colors.primaryDark || colors.primary : colors.textPrimary,
        cursor: "pointer",
        textAlign: "left",
      }}
    >
      <span
        style={{
          ...typography.bodyMedium,
          fontWeight: 700,
        }}
      >
        {label}
      </span>

      <span
        style={{
          ...typography.supporting,
          color: selected
            ? colors.primaryDark || colors.primary
            : colors.textSecondary,
        }}
      >
        {time}
      </span>
    </button>
  );
}

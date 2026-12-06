import { colors } from "../../theme/colors";
import { spacing } from "../../theme/spacing";
import { typography } from "../../theme/typography";

export default function PrimaryButton({
  children,
  onClick,
  disabled = false,
  loading = false,
  type = "button",
  fullWidth = false,
  style = {},
}) {
  const inactive = disabled || loading;
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={inactive}
      aria-busy={loading}
      style={{
        minHeight: spacing.buttonHeight,
        minWidth: spacing.minimumTouchTarget,
        width: fullWidth ? "100%" : "auto",
        padding: "12px 20px",
        border: 0,
        borderRadius: spacing.buttonRadius,
        background: inactive ? colors.disabled : colors.primary,
        color: colors.white,
        font: "inherit",
        ...typography.button,
        cursor: inactive ? "not-allowed" : "pointer",
        opacity: inactive ? 0.8 : 1,
        ...style,
      }}
    >
      {loading ? "Please wait…" : children}
    </button>
  );
}

import { colors } from "../../theme/colors";
import { spacing } from "../../theme/spacing";
import { typography } from "../../theme/typography";

export default function InlineError({ message = "Could not save. Please try again." }) {
  return (
    <div role="alert" style={{ display: "flex", alignItems: "center", gap: spacing.md, padding: spacing.lg, border: `1px solid ${colors.danger}`, borderRadius: spacing.borderRadius, background: colors.dangerLight, color: colors.danger }}>
      <span aria-hidden="true" style={{ fontSize: 20, fontWeight: 800 }}>!</span>
      <span style={{ ...typography.bodyMedium }}>{message}</span>
    </div>
  );
}

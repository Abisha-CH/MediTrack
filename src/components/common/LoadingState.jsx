import { colors } from "../../theme/colors";
import { spacing } from "../../theme/spacing";
import { typography } from "../../theme/typography";

export default function LoadingState({ message = "Loading…" }) {
  return (
    <div role="status" aria-live="polite" style={{ minHeight: 180, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: spacing.lg }}>
      <span aria-hidden="true" style={{ width: 34, height: 34, border: `4px solid ${colors.primaryLight}`, borderTopColor: colors.primary, borderRadius: "50%", animation: "meditrack-spin 0.8s linear infinite" }} />
      <span style={{ ...typography.body, color: colors.textSecondary }}>{message}</span>
      <style>{`@keyframes meditrack-spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

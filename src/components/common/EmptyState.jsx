import { colors } from "../../theme/colors";
import { spacing } from "../../theme/spacing";
import { typography } from "../../theme/typography";
import PrimaryButton from "./PrimaryButton";

export default function EmptyState({ title, message, actionLabel, onAction }) {
  return (
    <section style={{ minHeight: 220, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, padding: spacing.xxl, textAlign: "center" }}>
      <div aria-hidden="true" style={{ width: 64, height: 64, borderRadius: 32, display: "grid", placeItems: "center", background: colors.primaryLight, color: colors.primary, fontSize: 34, fontWeight: 600 }}>＋</div>
      <h2 style={{ ...typography.sectionTitle, color: colors.textPrimary, margin: 0 }}>{title}</h2>
      {message ? <p style={{ ...typography.body, color: colors.textSecondary, margin: 0 }}>{message}</p> : null}
      {actionLabel && onAction ? <PrimaryButton onClick={onAction} fullWidth>{actionLabel}</PrimaryButton> : null}
    </section>
  );
}

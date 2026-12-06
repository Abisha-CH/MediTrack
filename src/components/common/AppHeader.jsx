import { colors } from "../../theme/colors";
import { typography } from "../../theme/typography";

export default function AppHeader({ title, subtitle, action }) {
  return (
    <header style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, marginBottom: 24 }}>
      <div>
        <h1 style={{ ...typography.screenTitle, fontFamily: 'Georgia, Cambria, "Times New Roman", serif', color: colors.textPrimary, margin: 0, fontSize: 30 }}>{title}</h1>
        {subtitle ? <p style={{ ...typography.body, color: colors.textSecondary, margin: "6px 0 0", fontSize: 16 }}>{subtitle}</p> : null}
      </div>
      {action ? <div style={{ flexShrink: 0 }}>{action}</div> : null}
    </header>
  );
}

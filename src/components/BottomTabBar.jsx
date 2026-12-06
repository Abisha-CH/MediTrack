import { colors } from "../theme/colors";
import { spacing } from "../theme/spacing";
import { typography } from "../theme/typography";

const tabs = [
  { id: "today", label: "Today", symbol: "⌂" },
  { id: "medicines", label: "Medicines", symbol: "▣" },
  { id: "history", label: "History", symbol: "◷" },
  { id: "vitals", label: "Vitals", symbol: "♡" },
];

export default function BottomTabBar({ activeTab, onTabChange }) {
  return (
    <nav
      aria-label="Main navigation"
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(4, 1fr)",
        minHeight: 68,
        padding: "6px 8px max(6px, env(safe-area-inset-bottom))",
        background: colors.surface,
        borderTop: `1px solid ${colors.border}`,
      }}
    >
      {tabs.map((tab) => {
        const active = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onTabChange(tab.id)}
            aria-current={active ? "page" : undefined}
            aria-label={tab.label}
            style={{
              minWidth: spacing.minimumTouchTarget,
              minHeight: spacing.minimumTouchTarget,
              border: 0,
              borderRadius: 10,
              background: "transparent",
              color: active ? colors.primary : colors.textSecondary,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 2,
              cursor: "pointer",
              ...typography.tabLabel,
              font: "inherit",
            }}
          >
            <span aria-hidden="true" style={{ fontSize: 23, lineHeight: "26px" }}>
              {tab.symbol}
            </span>
            <span style={{ fontSize: 12, fontWeight: active ? 700 : 600 }}>
              {tab.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}

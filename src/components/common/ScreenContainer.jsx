import { colors } from "../../theme/colors";
import { spacing } from "../../theme/spacing";
import { typography } from "../../theme/typography";

export default function ScreenContainer({ children, scrollable = true, style = {} }) {
  const baseStyle = {
    minHeight: "100%",
    boxSizing: "border-box",
    background: colors.background,
    padding: `${spacing.screenVertical}px ${spacing.screenHorizontal}px`,
  };

  const content = (
    <>
      {children}
      <footer
        style={{
          marginTop: 32,
          marginBottom: 16,
          paddingTop: 16,
          borderTop: `1px solid ${colors.border}`,
          textAlign: "center",
          ...typography.supporting,
          color: colors.textSecondary,
          fontSize: 13,
        }}
      >
        This app is not medical advice. Follow your doctor's instructions.
      </footer>
    </>
  );

  if (!scrollable) {
    return <div style={{ ...baseStyle, display: "flex", flexDirection: "column", ...style }}>{content}</div>;
  }

  return (
    <div style={{ ...baseStyle, overflowY: "auto", overscrollBehavior: "contain", ...style }}>
      {content}
    </div>
  );
}

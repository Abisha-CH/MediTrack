import { colors } from "../../theme/colors";
import { typography } from "../../theme/typography";
import StatusBadge from "../common/StatusBadge";

export default function HistoryDoseRow({ record, isLast = false }) {
  return (
    <article
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        padding: "14px 0",
        borderBottom: isLast ? "none" : `1px solid ${colors.border}`,
      }}
    >
      <div style={{ minWidth: 0 }}>
        <h3
          style={{
            ...typography.bodyMedium,
            color: colors.textPrimary,
            margin: 0,
          }}
        >
          {record.medicineName}
        </h3>

        <p
          style={{
            ...typography.supporting,
            color: colors.textSecondary,
            margin: "5px 0 0",
          }}
        >
          {record.dose} · {record.scheduledTime}
        </p>
      </div>

      <StatusBadge status={record.status} />
    </article>
  );
}

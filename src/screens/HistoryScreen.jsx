import { mockDoseRecords } from "../data/mockData";
import { colors } from "../theme/colors";
import { spacing } from "../theme/spacing";
import { typography } from "../theme/typography";

import ScreenContainer from "../components/common/ScreenContainer";
import AppHeader from "../components/common/AppHeader";
import EmptyState from "../components/common/EmptyState";
import HistoryDoseRow from "../components/history/HistoryDoseRow";

function getLocalDateString(dateObj) {
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, "0");
  const day = String(dateObj.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getDateHeading(dateStr) {
  const todayStr = getLocalDateString(new Date());
  const target = new Date(`${dateStr}T12:00:00`);
  const today = new Date(`${todayStr}T12:00:00`);
  if (Number.isNaN(target.getTime())) return dateStr;

  const diffTime = today.getTime() - target.getTime();
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

  const label = target.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });

  if (diffDays === 0) return `Today · ${label}`;
  if (diffDays === 1) return `Yesterday · ${label}`;
  return label;
}

export default function HistoryScreen({ records = mockDoseRecords }) {
  const todayStr = getLocalDateString(new Date());

  const sortedRecords = [...records].sort((a, b) => {
    const first = `${a.date || todayStr} ${a.scheduledTime || "00:00"}`;
    const second = `${b.date || todayStr} ${b.scheduledTime || "00:00"}`;
    return second.localeCompare(first);
  });

  const groupedRecords = sortedRecords.reduce((groups, record) => {
    const d = record.date || todayStr;
    if (!groups[d]) {
      groups[d] = [];
    }
    groups[d].push(record);
    return groups;
  }, {});

  const dates = Object.keys(groupedRecords).sort((a, b) => b.localeCompare(a));

  const recentDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return getLocalDateString(d);
  });

  const weeklyStats = recentDays.map((dateStr) => {
    const dayRecords = records.filter((r) => r.date === dateStr);
    const total = dayRecords.length;
    const taken = dayRecords.filter((r) => r.status === "taken").length;
    const pct = total === 0 ? 0 : Math.round((taken / total) * 100);
    const label = new Date(`${dateStr}T12:00:00`).toLocaleDateString("en-US", {
      weekday: "narrow",
    });
    return { dateStr, label, total, taken, pct };
  });

  return (
    <ScreenContainer>
      <AppHeader
        title="History"
        subtitle="Your adherence history and recorded doses"
      />

      {dates.length === 0 ? (
        <EmptyState
          title="No dose history yet"
          message="Your taken, skipped, and missed doses will appear here."
        />
      ) : (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: spacing.sectionGap || 20,
          }}
        >
          {/* Weekly Adherence Summary */}
          <section
            style={{
              background: colors.surface,
              border: `1px solid ${colors.border}`,
              borderRadius: 14,
              padding: 16,
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            <h2
              style={{
                ...typography.cardTitle,
                color: colors.textPrimary,
                margin: 0,
                fontSize: 18,
              }}
            >
              Weekly Adherence Summary
            </h2>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-end",
                gap: 8,
                height: 90,
                paddingTop: 10,
              }}
            >
              {weeklyStats.map((stat) => {
                const barColor =
                  stat.pct >= 80
                    ? colors.success || "#168451"
                    : stat.pct >= 40
                    ? colors.warning || "#D97706"
                    : stat.total === 0
                    ? colors.border
                    : colors.danger || "#B54747";

                return (
                  <div
                    key={stat.dateStr}
                    style={{
                      flex: 1,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 11,
                        color: colors.textSecondary,
                        fontWeight: 600,
                      }}
                    >
                      {stat.total > 0 ? `${stat.pct}%` : "—"}
                    </span>
                    <div
                      style={{
                        width: "100%",
                        maxWidth: 28,
                        height: 60,
                        background: colors.skippedLight,
                        borderRadius: 6,
                        display: "flex",
                        alignItems: "flex-end",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: "100%",
                          height: `${stat.total === 0 ? 0 : stat.pct}%`,
                          background: barColor,
                          borderRadius: "4px 4px 0 0",
                        }}
                      />
                    </div>
                    <span
                      style={{
                        fontSize: 12,
                        color: colors.textSecondary,
                        fontWeight: 700,
                      }}
                    >
                      {stat.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Daily Groups */}
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {dates.map((date) => {
              const dayRecs = groupedRecords[date];
              const total = dayRecs.length;
              const taken = dayRecs.filter(
                (r) => r.status === "taken"
              ).length;
              const pct = total === 0 ? 0 : Math.round((taken / total) * 100);

              return (
                <section key={date}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "baseline",
                      marginBottom: 8,
                    }}
                  >
                    <h2
                      style={{
                        ...typography.sectionTitle,
                        color: colors.textPrimary,
                        margin: 0,
                        fontSize: 19,
                      }}
                    >
                      {getDateHeading(date)}
                    </h2>
                    <span
                      style={{
                        ...typography.supporting,
                        color: colors.textSecondary,
                        fontSize: 14,
                        fontWeight: 600,
                      }}
                    >
                      {pct}% taken · {taken} of {total}
                    </span>
                  </div>

                  <div
                    style={{
                      padding: "0 14px",
                      background: colors.white,
                      border: `1px solid ${colors.border}`,
                      borderRadius: 14,
                    }}
                  >
                    {dayRecs.map((record, index) => (
                      <HistoryDoseRow
                        key={record.id}
                        record={record}
                        isLast={index === dayRecs.length - 1}
                      />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      )}
    </ScreenContainer>
  );
}

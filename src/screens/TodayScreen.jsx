import { useMemo, useState } from "react";
import { mockMedicines } from "../data/mockData";
import { colors } from "../theme/colors";
import { spacing } from "../theme/spacing";
import { typography } from "../theme/typography";
import ScreenContainer from "../components/common/ScreenContainer";
import AppHeader from "../components/common/AppHeader";
import EmptyState from "../components/common/EmptyState";
import PrimaryButton from "../components/common/PrimaryButton";
import StatusBadge from "../components/common/StatusBadge";

function createTodayDoses(medicines) {
  return medicines.flatMap((medicine) =>
    (medicine.schedule || []).map((item) => ({
      id: `${medicine.id}-${item.id}-today`,
      medicineId: medicine.id,
      medicineName: medicine.name,
      dose: medicine.dose,
      scheduledTime: item.time,
      period: item.period,
      status: "pending",
      previousStatus: null,
    }))
  ).sort((a, b) => {
    const toMinutes = (time) => {
      const [clock, meridiem] = time.split(" ");
      let [hours, minutes] = clock.split(":").map(Number);
      if (meridiem === "PM" && hours !== 12) hours += 12;
      if (meridiem === "AM" && hours === 12) hours = 0;
      return hours * 60 + minutes;
    };
    return toMinutes(a.scheduledTime) - toMinutes(b.scheduledTime);
  });
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export default function TodayScreen({
  medicines = mockMedicines,
  doses: propsDoses,
  onAddMedicine,
  onDoseStatusChange,
}) {
  const [localDoses, setLocalDoses] = useState(() => propsDoses || createTodayDoses(medicines));

  const doses = propsDoses || localDoses;

  const updateStatus = (dose, status) => {
    if (propsDoses && onDoseStatusChange) {
      onDoseStatusChange(dose, status);
    } else {
      setLocalDoses((current) =>
        current.map((item) =>
          item.id === dose.id
            ? { ...item, previousStatus: item.status, status }
            : item
        )
      );
    }
  };

  const greeting = getGreeting();

  const lowStockMedicines = useMemo(() => {
    return medicines.filter((m) => Number(m.estimatedRemainingDays) <= 3);
  }, [medicines]);

  const totalDoses = doses.length;
  const completedDoses = doses.filter((d) => d.status === "taken").length;
  const adherencePercent =
    totalDoses === 0 ? 0 : Math.round((completedDoses / totalDoses) * 100);

  const nextDose = useMemo(() => doses.find((dose) => dose.status === "pending"), [doses]);

  const groupedDoses = useMemo(() => {
    const groups = {
      morning: { label: "Morning", doses: [] },
      afternoon: { label: "Afternoon", doses: [] },
      evening: { label: "Evening", doses: [] },
      night: { label: "Night", doses: [] },
    };

    doses.forEach((d) => {
      const p = (d.period || "morning").toLowerCase();
      if (groups[p]) {
        groups[p].doses.push(d);
      } else {
        groups.morning.doses.push(d);
      }
    });

    return Object.entries(groups).filter(([, g]) => g.doses.length > 0);
  }, [doses]);

  return (
    <ScreenContainer>
      <AppHeader
        title={greeting}
        subtitle="Here is your medicine schedule for today."
      />

      {medicines.length === 0 ? (
        <EmptyState
          title="No medicines yet"
          message="Add a medicine to see your daily dose reminders here."
          actionLabel="+ Add Medicine"
          onAction={onAddMedicine}
        />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: spacing.sectionGap || 20 }}>
          {lowStockMedicines.length > 0 && (
            <div
              style={{
                background: colors.warningLight || "#FFF1D9",
                border: `1.5px solid ${colors.warning || "#A65B08"}`,
                borderRadius: 14,
                padding: 14,
                display: "flex",
                flexDirection: "column",
                gap: 4,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 18 }}>⚠️</span>
                <span style={{ ...typography.bodyMedium, fontWeight: 700, color: colors.warning || "#A65B08" }}>
                  Refill Alert
                </span>
              </div>
              {lowStockMedicines.map((m) => (
                <p key={m.id} style={{ ...typography.supporting, color: colors.textPrimary, margin: "2px 0 0" }}>
                  <strong>{m.name}</strong> has {m.estimatedRemainingDays} {m.estimatedRemainingDays === 1 ? "day" : "days"} of stock left.
                </p>
              ))}
            </div>
          )}

          <section
            aria-label="Daily adherence and next dose"
            style={{
              background: colors.surface,
              border: `2px solid ${colors.primary}`,
              borderRadius: 16,
              padding: 20,
              boxShadow: "0 4px 12px rgba(8, 126, 128, 0.08)",
              display: "flex",
              flexDirection: "column",
              gap: 16,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <span style={{ ...typography.supporting, color: colors.primaryDark, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5 }}>
                  Daily Adherence
                </span>
                <h2 style={{ ...typography.screenTitle, color: colors.textPrimary, margin: "4px 0 0", fontSize: 24 }}>
                  {completedDoses} of {totalDoses} doses completed
                </h2>
              </div>
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: "50%",
                  background: colors.primaryLight,
                  color: colors.primaryDark,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  ...typography.bodyMedium,
                  fontWeight: 800,
                  fontSize: 16,
                }}
              >
                {adherencePercent}%
              </div>
            </div>

            <div
              style={{
                width: "100%",
                height: 8,
                borderRadius: 99,
                background: colors.skippedLight,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${adherencePercent}%`,
                  height: "100%",
                  borderRadius: 99,
                  background: colors.primary,
                  transition: "width 0.3s ease",
                }}
              />
            </div>

            <div style={{ borderTop: `1px solid ${colors.border}`, paddingTop: 14 }}>
              <span style={{ ...typography.supporting, color: colors.textSecondary, fontWeight: 600, fontSize: 13, textTransform: "uppercase" }}>
                Next Dose
              </span>
              {nextDose ? (
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 6, gap: 10 }}>
                  <div>
                    <h3 style={{ ...typography.cardTitle, color: colors.textPrimary, margin: 0, fontSize: 18 }}>
                      {nextDose.medicineName} · <span style={{ color: colors.primary }}>{nextDose.scheduledTime}</span>
                    </h3>
                    <p style={{ ...typography.supporting, color: colors.textSecondary, margin: "2px 0 0" }}>
                      {nextDose.dose}
                    </p>
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <PrimaryButton
                      onClick={() => updateStatus(nextDose, "taken")}
                      style={{ minHeight: 44, padding: "8px 14px", fontSize: 15 }}
                    >
                      ✓ Take
                    </PrimaryButton>
                    <button
                      type="button"
                      onClick={() => updateStatus(nextDose, "skipped")}
                      style={{
                        minHeight: 44,
                        padding: "8px 12px",
                        border: `1.5px solid ${colors.borderStrong}`,
                        borderRadius: 10,
                        background: colors.white,
                        color: colors.skipped,
                        ...typography.button,
                        fontSize: 15,
                        cursor: "pointer",
                      }}
                    >
                      Skip
                    </button>
                  </div>
                </div>
              ) : (
                <p style={{ ...typography.bodyMedium, color: colors.success, margin: "6px 0 0", fontWeight: 700 }}>
                  ✓ All doses for today are completed! Great job.
                </p>
              )}
            </div>
          </section>

          <section>
            <h2 style={{ ...typography.sectionTitle, color: colors.textPrimary, margin: "0 0 14px", fontSize: 20 }}>
              Schedule by Time
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {groupedDoses.map(([periodKey, group]) => {
                const isUpcomingGroup = group.doses.some((d) => d.status === "pending");
                return (
                  <div
                    key={periodKey}
                    style={{
                      background: colors.surface,
                      border: `1px solid ${colors.border}`,
                      borderRadius: 14,
                      padding: 14,
                      display: "flex",
                      flexDirection: "column",
                      gap: 10,
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <h3 style={{ ...typography.bodyMedium, fontWeight: 700, color: colors.textPrimary, margin: 0, textTransform: "capitalize" }}>
                        {isUpcomingGroup ? "Up next · " : "Earlier · "}
                        {group.label}
                      </h3>
                      <span style={{ ...typography.supporting, color: colors.textSecondary, fontSize: 13 }}>
                        {group.doses.filter((d) => d.status === "taken").length} / {group.doses.length} taken
                      </span>
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 4 }}>
                      {group.doses.map((dose) => (
                        <div
                          key={dose.id}
                          style={{
                            padding: 10,
                            borderRadius: 10,
                            background: dose.status !== "pending" ? colors.background : colors.white,
                            border: `1px solid ${colors.border}`,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: 10,
                          }}
                        >
                          <div style={{ minWidth: 0 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                              <span style={{ ...typography.bodyMedium, fontWeight: 700, color: colors.textPrimary }}>
                                {dose.medicineName}
                              </span>
                              <span style={{ ...typography.supporting, color: colors.textSecondary, fontSize: 13 }}>
                                {dose.scheduledTime}
                              </span>
                            </div>
                            <p style={{ ...typography.supporting, color: colors.textSecondary, margin: "2px 0 0", fontSize: 13 }}>
                              {dose.dose}
                            </p>
                          </div>

                          {dose.status === "pending" ? (
                            <div style={{ display: "flex", gap: 6 }}>
                              <button
                                type="button"
                                onClick={() => updateStatus(dose, "taken")}
                                style={{
                                  minHeight: 38,
                                  padding: "6px 10px",
                                  border: 0,
                                  borderRadius: 8,
                                  background: colors.primary,
                                  color: colors.white,
                                  ...typography.supporting,
                                  fontSize: 13,
                                  fontWeight: 700,
                                  cursor: "pointer",
                                }}
                              >
                                Take
                              </button>
                              <button
                                type="button"
                                onClick={() => updateStatus(dose, "skipped")}
                                style={{
                                  minHeight: 38,
                                  padding: "6px 10px",
                                  border: `1.5px solid ${colors.borderStrong}`,
                                  borderRadius: 8,
                                  background: colors.white,
                                  color: colors.skipped,
                                  ...typography.supporting,
                                  fontSize: 13,
                                  fontWeight: 600,
                                  cursor: "pointer",
                                }}
                              >
                                Skip
                              </button>
                            </div>
                          ) : (
                            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                              <StatusBadge status={dose.status} />
                              <button
                                type="button"
                                onClick={() =>
                                  updateStatus(
                                    dose,
                                    dose.previousStatus || "pending"
                                  )
                                }
                                style={{
                                  minHeight: 36,
                                  padding: "4px 10px",
                                  border: `1px solid ${colors.border}`,
                                  borderRadius: 8,
                                  background: colors.white,
                                  color: colors.primary,
                                  ...typography.supporting,
                                  fontSize: 13,
                                  fontWeight: 600,
                                  cursor: "pointer",
                                }}
                              >
                                Undo
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </ScreenContainer>
  );
}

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
  if (hour < 12) return "Good morning, Margaret";
  if (hour < 18) return "Good afternoon, Margaret";
  return "Good evening, Margaret";
}

function getFormattedDate() {
  return new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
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
  const currentDate = getFormattedDate();

  const lowStockMedicines = useMemo(() => {
    return medicines.filter((m) => Number(m.estimatedRemainingDays) <= 3);
  }, [medicines]);

  const totalDoses = doses.length;
  const completedDoses = doses.filter((d) => d.status === "taken").length;
  const adherencePercent =
    totalDoses === 0 ? 0 : Math.round((completedDoses / totalDoses) * 100);

  const nextDose = useMemo(() => doses.find((dose) => dose.status === "pending"), [doses]);
  const allDone = totalDoses > 0 && completedDoses === totalDoses;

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
      {/* Soft orange banner at the top when a medicine is running low */}
      {lowStockMedicines.length > 0 && (
        <div
          style={{
            background: colors.warningLight,
            border: `1.5px solid ${colors.warning}`,
            borderRadius: 14,
            padding: 14,
            marginBottom: 20,
            display: "flex",
            alignItems: "center",
            gap: 12,
            boxShadow: "0 2px 6px rgba(217, 119, 6, 0.1)",
          }}
        >
          <span style={{ fontSize: 22 }} aria-hidden="true">⚠️</span>
          <div style={{ flex: 1 }}>
            <span style={{ ...typography.bodyMedium, fontWeight: 700, color: "#92400E", display: "block" }}>
              Refill Warning
            </span>
            {lowStockMedicines.map((m) => (
              <p key={m.id} style={{ ...typography.supporting, color: colors.textPrimary, margin: "2px 0 0", fontSize: 14 }}>
                <strong>{m.name}</strong> is running low ({m.estimatedRemainingDays} {m.estimatedRemainingDays === 1 ? "day" : "days"} left). Refill soon.
              </p>
            ))}
          </div>
        </div>
      )}

      <AppHeader
        title={greeting}
        subtitle={currentDate}
      />

      {medicines.length === 0 ? (
        <EmptyState
          title="No medicines yet"
          message="Add a medicine to see your daily dose reminders here."
          actionLabel="+ Add Medicine"
          onAction={onAddMedicine}
        />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          {/* ONE Hero Card: Dark teal with white text */}
          <section
            aria-label="Daily Adherence and Next Dose Hero Card"
            style={{
              background: colors.primaryDark,
              color: colors.white,
              borderRadius: 20,
              padding: 24,
              boxShadow: "0 10px 25px rgba(5, 79, 82, 0.25)",
              display: "flex",
              flexDirection: "column",
              gap: 20,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <span style={{ ...typography.supporting, color: "#99F6E4", fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.8, fontSize: 13 }}>
                  Today's Progress
                </span>
                <h2 style={{ ...typography.screenTitle, color: colors.white, margin: "4px 0 0", fontSize: 26, fontFamily: 'Georgia, serif' }}>
                  {completedDoses} of {totalDoses} taken
                </h2>
              </div>
              {/* Circular progress ring */}
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: "50%",
                  background: "rgba(255, 255, 255, 0.15)",
                  border: "3px solid #2DD4BF",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  ...typography.bodyMedium,
                  fontWeight: 800,
                  fontSize: 16,
                  color: colors.white,
                }}
              >
                {adherencePercent}%
              </div>
            </div>

            <div style={{ borderTop: "1px solid rgba(255, 255, 255, 0.2)", paddingTop: 16 }}>
              <span style={{ ...typography.supporting, color: "#99F6E4", fontWeight: 700, fontSize: 13, textTransform: "uppercase", letterSpacing: 0.5 }}>
                Next Dose
              </span>
              {allDone ? (
                <div style={{ marginTop: 8, display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 22 }}>✨</span>
                  <p style={{ ...typography.bodyMedium, color: colors.white, margin: 0, fontWeight: 700, fontSize: 18 }}>
                    All clear! You've taken all your medicines today.
                  </p>
                </div>
              ) : nextDose ? (
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8, gap: 12 }}>
                  <div>
                    <h3 style={{ ...typography.cardTitle, color: colors.white, margin: 0, fontSize: 19 }}>
                      {nextDose.medicineName}
                    </h3>
                    <p style={{ ...typography.supporting, color: "#E6F4F3", margin: "2px 0 0", fontSize: 15 }}>
                      {nextDose.dose} · <strong style={{ color: "#5eead4" }}>{nextDose.scheduledTime}</strong>
                    </p>
                  </div>
                  <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
                    <button
                      type="button"
                      onClick={() => updateStatus(nextDose, "taken")}
                      style={{
                        minHeight: 48,
                        minWidth: 90,
                        padding: "10px 18px",
                        border: 0,
                        borderRadius: 12,
                        background: "#FFFFFF",
                        color: colors.primaryDark,
                        ...typography.button,
                        fontSize: 16,
                        fontWeight: 700,
                        cursor: "pointer",
                        boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
                      }}
                    >
                      ✓ Take
                    </button>
                    <button
                      type="button"
                      onClick={() => updateStatus(nextDose, "skipped")}
                      style={{
                        minHeight: 48,
                        padding: "10px 14px",
                        border: "1.5px solid rgba(255, 255, 255, 0.4)",
                        borderRadius: 12,
                        background: "transparent",
                        color: colors.white,
                        ...typography.button,
                        fontSize: 15,
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      Skip
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          </section>

          {/* Schedule Grouped by Time of Day */}
          <section>
            <h2 style={{ ...typography.sectionTitle, fontFamily: 'Georgia, serif', color: colors.textPrimary, margin: "0 0 16px", fontSize: 22 }}>
              Schedule by Time
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {groupedDoses.map(([periodKey, group]) => {
                const isUpcomingGroup = group.doses.some((d) => d.status === "pending");
                const isAllFinishedInGroup = group.doses.every((d) => d.status !== "pending");

                return (
                  <div
                    key={periodKey}
                    style={{
                      background: colors.surface,
                      border: `1px solid ${colors.border}`,
                      borderRadius: 16,
                      padding: 16,
                      opacity: isAllFinishedInGroup ? 0.75 : 1,
                      boxShadow: "0 2px 8px rgba(28, 45, 55, 0.04)",
                      display: "flex",
                      flexDirection: "column",
                      gap: 12,
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <h3 style={{ ...typography.bodyMedium, fontWeight: 700, color: colors.textPrimary, margin: 0, fontSize: 17, textTransform: "capitalize" }}>
                        {isUpcomingGroup ? "Up next · " : "Earlier · "}
                        {group.label}
                      </h3>
                      <span style={{ ...typography.supporting, color: colors.textSecondary, fontSize: 14, fontWeight: 600 }}>
                        {group.doses.filter((d) => d.status === "taken").length} / {group.doses.length} taken
                      </span>
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                      {group.doses.map((dose) => {
                        const isPending = dose.status === "pending";
                        return (
                          <div
                            key={dose.id}
                            style={{
                              padding: 14,
                              borderRadius: 12,
                              background: isPending ? colors.white : colors.background,
                              border: `1px solid ${colors.border}`,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              gap: 12,
                            }}
                          >
                            <div style={{ minWidth: 0 }}>
                              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                <span style={{ ...typography.bodyMedium, fontWeight: 700, color: colors.textPrimary, fontSize: 17 }}>
                                  {dose.medicineName}
                                </span>
                                <span style={{ ...typography.supporting, color: colors.primary, fontWeight: 600, fontSize: 14 }}>
                                  {dose.scheduledTime}
                                </span>
                              </div>
                              <p style={{ ...typography.supporting, color: colors.textSecondary, margin: "3px 0 0", fontSize: 14 }}>
                                {dose.dose}
                              </p>
                            </div>

                            {isPending ? (
                              <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
                                <PrimaryButton
                                  onClick={() => updateStatus(dose, "taken")}
                                  style={{ minHeight: 44, padding: "8px 16px", fontSize: 15 }}
                                >
                                  Take
                                </PrimaryButton>
                                <button
                                  type="button"
                                  onClick={() => updateStatus(dose, "skipped")}
                                  style={{
                                    minHeight: 44,
                                    padding: "8px 12px",
                                    border: `1.5px solid ${colors.borderStrong}`,
                                    borderRadius: 10,
                                    background: colors.white,
                                    color: colors.skipped,
                                    ...typography.button,
                                    fontSize: 14,
                                    fontWeight: 600,
                                    cursor: "pointer",
                                  }}
                                >
                                  Skip
                                </button>
                              </div>
                            ) : (
                              <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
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
                                    minHeight: 40,
                                    padding: "6px 12px",
                                    border: `1.5px solid ${colors.borderStrong}`,
                                    borderRadius: 10,
                                    background: colors.white,
                                    color: colors.primary,
                                    ...typography.supporting,
                                    fontSize: 14,
                                    fontWeight: 600,
                                    cursor: "pointer",
                                  }}
                                >
                                  Undo
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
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

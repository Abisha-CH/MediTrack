import { useState } from "react";
import { mockSugarReadings, mockBloodPressureReadings } from "../data/mockData";
import { colors } from "../theme/colors";
import { spacing } from "../theme/spacing";
import { typography } from "../theme/typography";

import ScreenContainer from "../components/common/ScreenContainer";
import AppHeader from "../components/common/AppHeader";
import VitalInput from "../components/vitals/VitalInput";
import VitalChart from "../components/vitals/VitalChart";

function formatReadingDate(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function VitalsScreen({
  sugarReadings: propsSugarReadings,
  bpReadings: propsBpReadings,
  onSaveSugar,
  onSaveBp,
}) {
  const [activeType, setActiveType] = useState("sugar");
  const [localSugarReadings, setLocalSugarReadings] = useState(
    mockSugarReadings || []
  );
  const [localBpReadings, setLocalBpReadings] = useState(
    mockBloodPressureReadings || []
  );

  const sugarReadings =
    propsSugarReadings !== undefined
      ? propsSugarReadings
      : localSugarReadings;
  const bpReadings =
    propsBpReadings !== undefined ? propsBpReadings : localBpReadings;

  const isBloodPressure = activeType === "bloodPressure";
  const currentReadings = isBloodPressure ? bpReadings : sugarReadings;

  const sortedNewestFirst = [...currentReadings].sort(
    (a, b) => new Date(b.recordedAt) - new Date(a.recordedAt)
  );

  const latestReading = sortedNewestFirst[0];
  const latestText = latestReading
    ? isBloodPressure
      ? `${latestReading.systolic} / ${latestReading.diastolic} mmHg`
      : `${latestReading.value} mg/dL`
    : "No readings yet";

  const handleSaveReading = (newReading) => {
    if (isBloodPressure) {
      if (onSaveBp) {
        onSaveBp(newReading);
      } else {
        setLocalBpReadings((prev) => [newReading, ...prev]);
      }
    } else {
      if (onSaveSugar) {
        onSaveSugar(newReading);
      } else {
        setLocalSugarReadings((prev) => [newReading, ...prev]);
      }
    }
    return true;
  };

  return (
    <ScreenContainer>
      <AppHeader
        title="Vitals"
        subtitle="Log and track your blood sugar and blood pressure"
      />

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: spacing.sectionGap || 20,
        }}
      >
        {/* 1. Sugar / Blood Pressure Toggle */}
        <div
          role="tablist"
          aria-label="Vital type"
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 8,
            padding: 6,
            backgroundColor: colors.white,
            border: `1px solid ${colors.border}`,
            borderRadius: 14,
          }}
        >
          {[
            { id: "sugar", label: "Blood Sugar" },
            { id: "bloodPressure", label: "Blood Pressure" },
          ].map((tab) => {
            const selected = activeType === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveType(tab.id)}
                style={{
                  minHeight: 48,
                  border: "none",
                  borderRadius: 10,
                  backgroundColor: selected ? colors.primary : "transparent",
                  color: selected ? colors.white : colors.textPrimary,
                  ...typography.button,
                  cursor: "pointer",
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* 2 & 3. Inline Numeric Entry Form + Save */}
        <section
          style={{
            padding: 16,
            backgroundColor: colors.white,
            border: `1px solid ${colors.border}`,
            borderRadius: 14,
          }}
        >
          <h2
            style={{
              ...typography.cardTitle,
              color: colors.textPrimary,
              margin: "0 0 12px",
              fontSize: 18,
            }}
          >
            Record New Reading
          </h2>
          <VitalInput type={activeType} onSave={handleSaveReading} />
        </section>

        {/* 4. Latest Readings Chart with Latest Reading Header */}
        <section
          style={{
            padding: 16,
            backgroundColor: colors.white,
            border: `1px solid ${colors.border}`,
            borderRadius: 14,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
              marginBottom: 12,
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
              Latest 7 Readings
            </h2>
            <span
              style={{
                ...typography.supporting,
                color: colors.primaryDark,
                fontWeight: 700,
                fontSize: 14,
              }}
            >
              Latest · {latestText}
            </span>
          </div>
          <VitalChart type={activeType} readings={currentReadings} />
          <p
            style={{
              ...typography.supporting,
              color: colors.textSecondary,
              fontSize: 12,
              margin: "12px 0 0",
              fontStyle: "italic",
            }}
          >
            Illustrative data only. General reference information, not personal
            medical targets.
          </p>
        </section>

        {/* 5. Older Readings / Recent History */}
        <section>
          <h2
            style={{
              ...typography.sectionTitle,
              color: colors.textPrimary,
              margin: "0 0 10px",
              fontSize: 19,
            }}
          >
            Older Readings
          </h2>

          {sortedNewestFirst.length === 0 ? (
            <div
              style={{
                padding: 20,
                backgroundColor: colors.white,
                border: `1px solid ${colors.border}`,
                borderRadius: 14,
                color: colors.textSecondary,
                textAlign: "center",
                ...typography.body,
              }}
            >
              No readings yet
            </div>
          ) : (
            <div
              style={{
                padding: "0 14px",
                backgroundColor: colors.white,
                border: `1px solid ${colors.border}`,
                borderRadius: 14,
              }}
            >
              {sortedNewestFirst.map((item, idx) => (
                <div
                  key={item.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "14px 0",
                    borderBottom:
                      idx === sortedNewestFirst.length - 1
                        ? "none"
                        : `1px solid ${colors.border}`,
                  }}
                >
                  <span
                    style={{
                      ...typography.bodyMedium,
                      fontWeight: 700,
                      color: colors.textPrimary,
                    }}
                  >
                    {isBloodPressure
                      ? `${item.systolic} / ${item.diastolic} mmHg`
                      : `${item.value} mg/dL`}
                  </span>

                  <span
                    style={{
                      ...typography.supporting,
                      color: colors.textSecondary,
                    }}
                  >
                    {formatReadingDate(item.recordedAt)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </ScreenContainer>
  );
}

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
          gap: 24,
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
            borderRadius: 16,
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
                  minHeight: 52,
                  border: "none",
                  borderRadius: 12,
                  backgroundColor: selected ? colors.primary : "transparent",
                  color: selected ? colors.white : colors.textPrimary,
                  ...typography.button,
                  fontSize: 16,
                  cursor: "pointer",
                  fontWeight: selected ? 700 : 600,
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* 2. Record New Reading */}
        <section
          style={{
            padding: 20,
            backgroundColor: colors.white,
            border: `1px solid ${colors.border}`,
            borderRadius: 18,
            boxShadow: "0 4px 12px rgba(28, 45, 55, 0.04)",
          }}
        >
          <h2
            style={{
              ...typography.cardTitle,
              fontFamily: 'Georgia, serif',
              color: colors.textPrimary,
              margin: "0 0 16px",
              fontSize: 20,
            }}
          >
            Record New Reading
          </h2>
          <VitalInput type={activeType} onSave={handleSaveReading} />
        </section>

        {/* 3. Latest Readings Chart with Status Badge at Top & Shaded Band */}
        <section
          style={{
            padding: 20,
            backgroundColor: colors.white,
            border: `1px solid ${colors.border}`,
            borderRadius: 18,
            boxShadow: "0 4px 12px rgba(28, 45, 55, 0.04)",
          }}
        >
          <h2
            style={{
              ...typography.sectionTitle,
              fontFamily: 'Georgia, serif',
              color: colors.textPrimary,
              margin: "0 0 16px",
              fontSize: 20,
            }}
          >
            Latest 7 Readings Trend
          </h2>
          <VitalChart type={activeType} readings={currentReadings} />
        </section>

        {/* 4. Older Readings / Compact Tidy List */}
        <section>
          <h2
            style={{
              ...typography.sectionTitle,
              fontFamily: 'Georgia, serif',
              color: colors.textPrimary,
              margin: "0 0 12px",
              fontSize: 20,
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
                borderRadius: 16,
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
                padding: "4px 16px",
                backgroundColor: colors.white,
                border: `1px solid ${colors.border}`,
                borderRadius: 16,
                boxShadow: "0 2px 8px rgba(28, 45, 55, 0.03)",
              }}
            >
              {sortedNewestFirst.map((item, idx) => (
                <div
                  key={item.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "16px 0",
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
                      fontSize: 17,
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
                      fontSize: 15,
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

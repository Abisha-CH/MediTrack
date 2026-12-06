import { colors } from "../../theme/colors";
import { typography } from "../../theme/typography";

const CHART_WIDTH = 340;
const CHART_HEIGHT = 210;

const PADDING = {
  top: 20,
  right: 16,
  bottom: 38,
  left: 38,
};

function getChartPoints(readings, key, minValue, maxValue) {
  const plotWidth = CHART_WIDTH - PADDING.left - PADDING.right;
  const plotHeight = CHART_HEIGHT - PADDING.top - PADDING.bottom;
  const range = Math.max(maxValue - minValue, 1);

  return readings.map((reading, index) => {
    const x =
      readings.length === 1
        ? PADDING.left + plotWidth / 2
        : PADDING.left + (index / (readings.length - 1)) * plotWidth;

    const value = Number(reading[key]);
    const y = PADDING.top + ((maxValue - value) / range) * plotHeight;

    return { x, y, value, reading };
  });
}

function formatDate(dateValue) {
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
  });
}

function buildPath(points) {
  return points
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
    .join(" ");
}

function ChartLine({ points, stroke, label }) {
  return (
    <g>
      <path
        d={buildPath(points)}
        fill="none"
        stroke={stroke}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {points.map((point, index) => (
        <g key={`${label}-${index}`}>
          <circle
            cx={point.x}
            cy={point.y}
            r="5"
            fill="#FFFFFF"
            stroke={stroke}
            strokeWidth="2.5"
          />
          <title>
            {label}: {point.value}
          </title>
        </g>
      ))}
    </g>
  );
}

function LegendItem({ color, label }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
      <span
        aria-hidden="true"
        style={{
          width: 10,
          height: 10,
          borderRadius: "50%",
          backgroundColor: color,
        }}
      />
      <span style={{ color: colors.textSecondary, ...typography.supporting }}>
        {label}
      </span>
    </div>
  );
}

export default function VitalChart({ type, readings = [] }) {
  const isBloodPressure = type === "bloodPressure";

  const sortedReadings = [...readings]
    .sort((a, b) => new Date(a.recordedAt) - new Date(b.recordedAt))
    .slice(-7);

  if (sortedReadings.length === 0) {
    return (
      <div
        style={{
          minHeight: 180,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          padding: 20,
          color: colors.textSecondary,
          ...typography.body,
        }}
      >
        Your readings chart will appear here once you save a reading.
      </div>
    );
  }

  const allValues = isBloodPressure
    ? sortedReadings.flatMap((r) => [Number(r.systolic), Number(r.diastolic)])
    : sortedReadings.map((r) => Number(r.value));

  const rawMin = Math.min(...allValues);
  const rawMax = Math.max(...allValues);
  const minValue = Math.max(0, Math.floor((rawMin - 15) / 10) * 10);
  const maxValue = Math.ceil((rawMax + 15) / 10) * 10;
  const midValue = Math.round((minValue + maxValue) / 2);

  const plotHeight = CHART_HEIGHT - PADDING.top - PADDING.bottom;
  const yTicks = [maxValue, midValue, minValue];

  const primaryPoints = isBloodPressure
    ? getChartPoints(sortedReadings, "systolic", minValue, maxValue)
    : getChartPoints(sortedReadings, "value", minValue, maxValue);

  const diastolicPoints = isBloodPressure
    ? getChartPoints(sortedReadings, "diastolic", minValue, maxValue)
    : [];

  return (
    <div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          marginBottom: 12,
        }}
      >
        {isBloodPressure ? (
          <>
            <LegendItem color={colors.primary} label="Systolic (mmHg)" />
            <LegendItem color="#D97706" label="Diastolic (mmHg)" />
          </>
        ) : (
          <LegendItem color={colors.primary} label="Blood Sugar (mg/dL)" />
        )}
      </div>

      <svg
        viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
        style={{ width: "100%", height: "auto", display: "block" }}
        role="img"
        aria-label={
          isBloodPressure
            ? "Blood pressure trend chart for latest 7 readings"
            : "Blood sugar trend chart for latest 7 readings"
        }
      >
        {yTicks.map((tick) => {
          const y =
            PADDING.top +
            ((maxValue - tick) / Math.max(maxValue - minValue, 1)) * plotHeight;
          return (
            <g key={tick}>
              <line
                x1={PADDING.left}
                y1={y}
                x2={CHART_WIDTH - PADDING.right}
                y2={y}
                stroke={colors.border}
                strokeDasharray="4 4"
              />
              <text
                x={PADDING.left - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="12"
                fill={colors.textSecondary}
              >
                {tick}
              </text>
            </g>
          );
        })}

        {primaryPoints.map((point, idx) => (
          <text
            key={idx}
            x={point.x}
            y={CHART_HEIGHT - 10}
            textAnchor="middle"
            fontSize="11"
            fill={colors.textSecondary}
          >
            {formatDate(point.reading.recordedAt)}
          </text>
        ))}

        <ChartLine
          points={primaryPoints}
          stroke={colors.primary}
          label={isBloodPressure ? "Systolic" : "Sugar"}
        />

        {isBloodPressure && (
          <ChartLine
            points={diastolicPoints}
            stroke="#D97706"
            label="Diastolic"
          />
        )}
      </svg>
    </div>
  );
}

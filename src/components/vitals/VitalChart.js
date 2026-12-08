import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Svg, Path, Circle, Line, Text as SvgText, G } from "react-native-svg";
import { colors } from "../../theme/colors";
import { typography } from "../../theme/typography";

const CHART_WIDTH = 340;
const CHART_HEIGHT = 230;

const PADDING = {
  top: 32,
  right: 16,
  bottom: 40,
  left: 44,
};

function formatDate(isoString) {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return String(isoString);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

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

function buildPath(points) {
  return points
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
    .join(" ");
}

export default function VitalChart({ type, readings = [] }) {
  const isBloodPressure = type === "bloodPressure";

  const sortedReadings = [...readings]
    .sort((a, b) => new Date(a.recordedAt) - new Date(b.recordedAt))
    .slice(-7);

  const [selectedIndex, setSelectedIndex] = useState(
    sortedReadings.length > 0 ? sortedReadings.length - 1 : 0
  );

  if (sortedReadings.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={[typography.body, { color: colors.textMuted, textAlign: "center" }]}>
          No readings yet
        </Text>
      </View>
    );
  }

  const activeIdx = Math.min(selectedIndex, sortedReadings.length - 1);
  const selectedReading = sortedReadings[activeIdx] || sortedReadings[sortedReadings.length - 1];

  const allValues = isBloodPressure
    ? sortedReadings.flatMap((r) => [Number(r.systolic), Number(r.diastolic)])
    : sortedReadings.map((r) => Number(r.value));

  const rawMin = Math.min(...allValues);
  const rawMax = Math.max(...allValues);
  // Round tick values (e.g. nearest 10 or 20)
  const minValue = Math.max(0, Math.floor((rawMin - 10) / 10) * 10);
  const maxValue = Math.ceil((rawMax + 10) / 10) * 10;
  const midValue = Math.round((minValue + maxValue) / 2);

  const plotHeight = CHART_HEIGHT - PADDING.top - PADDING.bottom;
  const yTicks = [maxValue, midValue, minValue];

  const systolicPoints = isBloodPressure
    ? getChartPoints(sortedReadings, "systolic", minValue, maxValue)
    : getChartPoints(sortedReadings, "value", minValue, maxValue);

  const diastolicPoints = isBloodPressure
    ? getChartPoints(sortedReadings, "diastolic", minValue, maxValue)
    : [];

  const selectedSysPoint = systolicPoints[activeIdx];
  const selectedDiaPoint = diastolicPoints[activeIdx];

  return (
    <View style={styles.container}>
      {/* Compact Header Chip showing selected reading's value and date */}
      <View style={styles.chipContainer}>
        <Text style={styles.chipText}>
          {formatDate(selectedReading.recordedAt)}:{" "}
          {isBloodPressure
            ? `${selectedReading.systolic} / ${selectedReading.diastolic} mmHg`
            : `${selectedReading.value} mg/dL`}
        </Text>
      </View>

      {/* Legend naming line styles */}
      <View style={styles.legendRow}>
        {isBloodPressure ? (
          <>
            <View style={styles.legendItem}>
              <View style={[styles.legendIndicator, { backgroundColor: colors.primary }]} />
              <Text style={styles.legendText}>Systolic (top, solid)</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendIndicatorDashed, { borderColor: colors.secondary }]} />
              <Text style={styles.legendText}>Diastolic (bottom, dashed)</Text>
            </View>
          </>
        ) : (
          <View style={styles.legendItem}>
            <View style={[styles.legendIndicator, { backgroundColor: colors.primary }]} />
            <Text style={styles.legendText}>Blood Sugar (mg/dL)</Text>
          </View>
        )}
      </View>

      <Svg
        viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
        style={styles.svg}
        accessibilityRole="image"
        accessibilityLabel={
          isBloodPressure
            ? "Blood pressure 7-reading trend chart"
            : "Blood sugar 7-reading trend chart"
        }
      >
        {/* Horizontal grid lines */}
        {yTicks.map((tick) => {
          const y =
            PADDING.top +
            ((maxValue - tick) / Math.max(maxValue - minValue, 1)) * plotHeight;
          return (
            <G key={tick}>
              <Line
                x1={PADDING.left}
                y1={y}
                x2={CHART_WIDTH - PADDING.right}
                y2={y}
                stroke={colors.borderLight}
                strokeDasharray="4 4"
                strokeWidth="1"
              />
              <SvgText
                x={PADDING.left - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="11"
                fill={colors.textMuted}
                fontWeight="500"
              >
                {tick}
              </SvgText>
            </G>
          );
        })}

        {/* Thin vertical connector between systolic and diastolic on selected date */}
        {isBloodPressure && selectedSysPoint && selectedDiaPoint && (
          <Line
            x1={selectedSysPoint.x}
            y1={selectedSysPoint.y}
            x2={selectedDiaPoint.x}
            y2={selectedDiaPoint.y}
            stroke={colors.border}
            strokeWidth="2"
            strokeDasharray="2 2"
          />
        )}

        {/* Systolic / Sugar Line */}
        <Path
          d={buildPath(systolicPoints)}
          fill="none"
          stroke={colors.primary}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Diastolic Line (Dashed) */}
        {isBloodPressure && (
          <Path
            d={buildPath(diastolicPoints)}
            fill="none"
            stroke={colors.secondary}
            strokeWidth="3"
            strokeDasharray="6 4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Data points and tap targets */}
        {systolicPoints.map((point, index) => {
          const isSelected = index === activeIdx;
          const isLast = index === systolicPoints.length - 1;
          return (
            <G key={`sys-${index}`} onPress={() => setSelectedIndex(index)}>
              <Circle
                cx={point.x}
                cy={point.y}
                r={isSelected || isLast ? "7" : "5"}
                fill={isSelected ? colors.primaryDark : colors.surface}
                stroke={colors.primary}
                strokeWidth={isSelected ? "3" : "2.5"}
              />
            </G>
          );
        })}

        {isBloodPressure &&
          diastolicPoints.map((point, index) => {
            const isSelected = index === activeIdx;
            return (
              <G key={`dia-${index}`} onPress={() => setSelectedIndex(index)}>
                <Circle
                  cx={point.x}
                  cy={point.y}
                  r={isSelected ? "7" : "5"}
                  fill={isSelected ? colors.secondary : colors.surface}
                  stroke={colors.secondary}
                  strokeWidth={isSelected ? "3" : "2.5"}
                />
              </G>
            );
          })}

        {/* X Axis Date Labels */}
        {systolicPoints.map((point, index) => (
          <SvgText
            key={`date-${index}`}
            x={point.x}
            y={CHART_HEIGHT - 12}
            textAnchor="middle"
            fontSize="10"
            fill={index === activeIdx ? colors.primaryDark : colors.textSecondary}
            fontWeight={index === activeIdx ? "700" : "500"}
          >
            {formatDate(point.reading.recordedAt)}
          </SvgText>
        ))}
      </Svg>

      <Text style={styles.hintText}>Tap any point on the chart to inspect that reading.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
  },
  emptyContainer: {
    minHeight: 180,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  chipContainer: {
    alignSelf: "flex-start",
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.primary + "33",
  },
  chipText: {
    ...typography.supporting,
    color: colors.primaryDark,
    fontWeight: "700",
  },
  legendRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 16,
    marginBottom: 12,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  legendIndicator: {
    width: 12,
    height: 3,
    borderRadius: 1.5,
  },
  legendIndicatorDashed: {
    width: 14,
    height: 0,
    borderWidth: 1.5,
    borderStyle: "dashed",
  },
  legendText: {
    ...typography.supporting,
    color: colors.textSecondary,
    fontSize: 12,
  },
  svg: {
    width: "100%",
    aspectRatio: CHART_WIDTH / CHART_HEIGHT,
  },
  hintText: {
    ...typography.caption,
    color: colors.textMuted,
    textAlign: "center",
    marginTop: 8,
  },
});

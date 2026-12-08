export const mockMedicines = [
  {
    id: "med-001",
    name: "Metformin",
    dose: "500 mg",
    schedule: [
      { id: "sch-001", period: "morning", time: "08:00 AM", label: "Morning" },
      { id: "sch-002", period: "afternoon", time: "01:00 PM", label: "Afternoon" },
      { id: "sch-003", period: "evening", time: "06:00 PM", label: "Evening" },
    ],
    durationDays: 30,
    startingStock: 90,
    remainingStock: 42,
    estimatedRemainingDays: 14,
  },
  {
    id: "med-002",
    name: "Vitamin D3",
    dose: "1000 IU",
    schedule: [
      { id: "sch-004", period: "afternoon", time: "02:00 PM", label: "Afternoon" },
    ],
    durationDays: 30,
    startingStock: 30,
    remainingStock: 3,
    estimatedRemainingDays: 3,
  },
  {
    id: "med-003",
    name: "Blood Pressure Medicine",
    dose: "5 mg",
    schedule: [
      { id: "sch-005", period: "night", time: "09:00 PM", label: "Night" },
    ],
    durationDays: 30,
    startingStock: 30,
    remainingStock: 18,
    estimatedRemainingDays: 18,
  },
];

export const mockDoseRecords = [
  {
    id: "dose-001",
    medicineId: "med-001",
    medicineName: "Metformin",
    dose: "500 mg",
    scheduledTime: "08:00 AM",
    date: "2026-12-05",
    status: "taken",
  },
  {
    id: "dose-002",
    medicineId: "med-002",
    medicineName: "Vitamin D3",
    dose: "1000 IU",
    scheduledTime: "02:00 PM",
    date: "2026-12-05",
    status: "skipped",
  },
  {
    id: "dose-003",
    medicineId: "med-003",
    medicineName: "Blood Pressure Medicine",
    dose: "5 mg",
    scheduledTime: "09:00 PM",
    date: "2026-12-04",
    status: "missed",
  },
];

export const mockSugarReadings = [
  { id: "sugar-001", value: 105, unit: "mg/dL", recordedAt: "2026-12-01T08:00:00.000Z" },
  { id: "sugar-002", value: 112, unit: "mg/dL", recordedAt: "2026-12-02T08:00:00.000Z" },
  { id: "sugar-003", value: 108, unit: "mg/dL", recordedAt: "2026-12-03T08:00:00.000Z" },
  { id: "sugar-004", value: 118, unit: "mg/dL", recordedAt: "2026-12-04T08:00:00.000Z" },
  { id: "sugar-005", value: 110, unit: "mg/dL", recordedAt: "2026-12-05T08:00:00.000Z" },
];

export const mockBloodPressureReadings = [
  { id: "bp-001", systolic: 125, diastolic: 82, unit: "mmHg", recordedAt: "2026-12-01T08:00:00.000Z" },
  { id: "bp-002", systolic: 130, diastolic: 85, unit: "mmHg", recordedAt: "2026-12-02T08:00:00.000Z" },
  { id: "bp-003", systolic: 122, diastolic: 80, unit: "mmHg", recordedAt: "2026-12-03T08:00:00.000Z" },
  { id: "bp-004", systolic: 128, diastolic: 84, unit: "mmHg", recordedAt: "2026-12-04T08:00:00.000Z" },
  { id: "bp-005", systolic: 126, diastolic: 81, unit: "mmHg", recordedAt: "2026-12-05T08:00:00.000Z" },
];

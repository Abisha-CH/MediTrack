// Static demonstration data only. Values are fictional and are not medical advice.

export const mockMedicines = [
  {
    id: "med-001",
    name: "Metformin",
    dose: "500 mg",
    schedule: [
      { id: "sch-001", period: "morning", time: "08:00 AM", label: "Morning" },
      { id: "sch-002", period: "evening", time: "06:00 PM", label: "Evening" },
    ],
    durationDays: 30,
    startingStock: 60,
    remainingStock: 42,
    estimatedRemainingDays: 21,
  },
  {
    id: "med-002",
    name: "Vitamin D3",
    dose: "1000 IU",
    schedule: [
      { id: "sch-003", period: "afternoon", time: "02:00 PM", label: "Afternoon" },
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
      { id: "sch-004", period: "night", time: "09:00 PM", label: "Night" },
    ],
    durationDays: 30,
    startingStock: 30,
    remainingStock: 18,
    estimatedRemainingDays: 18,
  },
  {
    id: "med-004",
    name: "Calcium",
    dose: "500 mg",
    schedule: [
      { id: "sch-005", period: "morning", time: "08:00 AM", label: "Morning" },
    ],
    durationDays: 30,
    startingStock: 30,
    remainingStock: 2,
    estimatedRemainingDays: 2,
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
  {
    id: "dose-004",
    medicineId: "med-001",
    medicineName: "Metformin",
    dose: "500 mg",
    scheduledTime: "08:00 AM",
    date: "2026-12-04",
    status: "taken",
  },
];

export const mockSugarReadings = [
  { id: "sugar-001", value: 105, unit: "mg/dL", recordedAt: "2026-11-29" },
  { id: "sugar-002", value: 112, unit: "mg/dL", recordedAt: "2026-11-30" },
  { id: "sugar-003", value: 108, unit: "mg/dL", recordedAt: "2026-12-01" },
  { id: "sugar-004", value: 118, unit: "mg/dL", recordedAt: "2026-12-02" },
  { id: "sugar-005", value: 110, unit: "mg/dL", recordedAt: "2026-12-03" },
  { id: "sugar-006", value: 115, unit: "mg/dL", recordedAt: "2026-12-04" },
  { id: "sugar-007", value: 109, unit: "mg/dL", recordedAt: "2026-12-05" },
];

export const mockBloodPressureReadings = [
  { id: "bp-001", systolic: 125, diastolic: 82, unit: "mmHg", recordedAt: "2026-11-29" },
  { id: "bp-002", systolic: 130, diastolic: 85, unit: "mmHg", recordedAt: "2026-11-30" },
  { id: "bp-003", systolic: 122, diastolic: 80, unit: "mmHg", recordedAt: "2026-12-01" },
  { id: "bp-004", systolic: 128, diastolic: 84, unit: "mmHg", recordedAt: "2026-12-02" },
  { id: "bp-005", systolic: 126, diastolic: 81, unit: "mmHg", recordedAt: "2026-12-03" },
  { id: "bp-006", systolic: 132, diastolic: 86, unit: "mmHg", recordedAt: "2026-12-04" },
  { id: "bp-007", systolic: 124, diastolic: 82, unit: "mmHg", recordedAt: "2026-12-05" },
];

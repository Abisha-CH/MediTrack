import { useState } from "react";
import "./index.css";

import {
  mockMedicines,
  mockDoseRecords,
  mockSugarReadings,
  mockBloodPressureReadings,
} from "./data/mockData";
import BottomTabBar from "./components/BottomTabBar";

import TodayScreen from "./screens/TodayScreen";
import MedicinesScreen from "./screens/MedicinesScreen";
import AddMedicineScreen from "./screens/AddMedicineScreen";
import HistoryScreen from "./screens/HistoryScreen";
import VitalsScreen from "./screens/VitalsScreen";

function getLocalDateString(dateObj) {
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, "0");
  const day = String(dateObj.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function App() {
  const [activeTab, setActiveTab] = useState("today");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [medicines, setMedicines] = useState(mockMedicines || []);
  const [editingMedicine, setEditingMedicine] = useState(null);
  const [doseRecords, setDoseRecords] = useState(mockDoseRecords || []);
  const [sugarReadings, setSugarReadings] = useState(mockSugarReadings || []);
  const [bpReadings, setBpReadings] = useState(
    mockBloodPressureReadings || []
  );

  // Today doses state linked to medicines
  const [todayDoses, setTodayDoses] = useState(() => {
    return (mockMedicines || []).flatMap((med) =>
      (med.schedule || []).map((sch) => ({
        id: `${med.id}-${sch.id}-today`,
        medicineId: med.id,
        medicineName: med.name,
        dose: med.dose,
        scheduledTime: sch.time,
        period: sch.period,
        status: "pending",
        previousStatus: null,
      }))
    );
  });

  const handleOpenAdd = () => {
    setEditingMedicine(null);
    setIsAddModalOpen(true);
  };

  const handleEditMedicine = (medicine) => {
    setEditingMedicine(medicine);
    setIsAddModalOpen(true);
  };

  const handleDeleteMedicine = (medicineId) => {
    setMedicines((prev) => prev.filter((item) => item.id !== medicineId));
    setTodayDoses((prev) => prev.filter((d) => d.medicineId !== medicineId));
  };

  const handleSaveMedicine = (savedMedicine) => {
    setMedicines((prev) => {
      const exists = prev.some((m) => m.id === savedMedicine.id);
      if (exists) {
        return prev.map((m) => (m.id === savedMedicine.id ? savedMedicine : m));
      }
      return [savedMedicine, ...prev];
    });

    // Update today doses for this medicine
    setTodayDoses((prev) => {
      const filtered = prev.filter((d) => d.medicineId !== savedMedicine.id);
      const newDoses = (savedMedicine.schedule || []).map((sch) => ({
        id: `${savedMedicine.id}-${sch.id}-today`,
        medicineId: savedMedicine.id,
        medicineName: savedMedicine.name,
        dose: savedMedicine.dose,
        scheduledTime: sch.time,
        period: sch.period,
        status: "pending",
        previousStatus: null,
      }));
      return [...filtered, ...newDoses];
    });

    setIsAddModalOpen(false);
    setEditingMedicine(null);
    return true;
  };

  const handleDoseStatusChange = (dose, newStatus) => {
    const oldStatus = dose.status;

    // Update todayDoses
    setTodayDoses((prev) =>
      prev.map((d) => {
        if (d.id === dose.id) {
          return {
            ...d,
            previousStatus: oldStatus,
            status: newStatus,
          };
        }
        return d;
      })
    );

    // Stock updates & reversals
    if (newStatus === "taken" && oldStatus !== "taken") {
      // Deduct stock
      setMedicines((prev) =>
        prev.map((m) => {
          if (m.id === dose.medicineId) {
            const newStock = Math.max(0, (m.remainingStock || 0) - 1);
            const scheduleCount = Math.max(1, (m.schedule || []).length);
            const newDays = Math.floor(newStock / scheduleCount);
            return {
              ...m,
              remainingStock: newStock,
              estimatedRemainingDays: newDays,
            };
          }
          return m;
        })
      );
    } else if (oldStatus === "taken" && newStatus !== "taken") {
      // Restore stock
      setMedicines((prev) =>
        prev.map((m) => {
          if (m.id === dose.medicineId) {
            const newStock = (m.remainingStock || 0) + 1;
            const scheduleCount = Math.max(1, (m.schedule || []).length);
            const newDays = Math.floor(newStock / scheduleCount);
            return {
              ...m,
              remainingStock: newStock,
              estimatedRemainingDays: newDays,
            };
          }
          return m;
        })
      );
    }

    // Update doseRecords for History
    const todayStr = getLocalDateString(new Date());
    setDoseRecords((prev) => {
      const existingIndex = prev.findIndex(
        (r) =>
          r.medicineId === dose.medicineId &&
          r.scheduledTime === dose.scheduledTime &&
          r.date === todayStr
      );
      if (newStatus === "pending") {
        if (existingIndex >= 0) {
          return prev.filter((_, idx) => idx !== existingIndex);
        }
        return prev;
      }
      const recordItem = {
        id: `record-${dose.id}-${Date.now()}`,
        medicineId: dose.medicineId,
        medicineName: dose.medicineName,
        dose: dose.dose,
        scheduledTime: dose.scheduledTime,
        date: todayStr,
        status: newStatus,
      };
      if (existingIndex >= 0) {
        const copy = [...prev];
        copy[existingIndex] = recordItem;
        return copy;
      }
      return [recordItem, ...prev];
    });
  };

  return (
    <div className="android-viewport">
      <div className="android-frame">
        <main className="android-screen-scroll">
          {isAddModalOpen ? (
            <AddMedicineScreen
              initialMedicine={editingMedicine}
              onSave={handleSaveMedicine}
              onCancel={() => {
                setIsAddModalOpen(false);
                setEditingMedicine(null);
              }}
            />
          ) : (
            <>
              {activeTab === "today" && (
                <TodayScreen
                  medicines={medicines}
                  doses={todayDoses}
                  onAddMedicine={handleOpenAdd}
                  onDoseStatusChange={handleDoseStatusChange}
                />
              )}
              {activeTab === "medicines" && (
                <MedicinesScreen
                  medicines={medicines}
                  onAddMedicine={handleOpenAdd}
                  onEditMedicine={handleEditMedicine}
                  onDeleteMedicine={handleDeleteMedicine}
                />
              )}
              {activeTab === "history" && (
                <HistoryScreen records={doseRecords} />
              )}
              {activeTab === "vitals" && (
                <VitalsScreen
                  sugarReadings={sugarReadings}
                  bpReadings={bpReadings}
                  onSaveSugar={(r) => setSugarReadings((prev) => [r, ...prev])}
                  onSaveBp={(r) => setBpReadings((prev) => [r, ...prev])}
                />
              )}
            </>
          )}
        </main>

        {!isAddModalOpen && (
          <BottomTabBar
            activeTab={activeTab}
            onTabChange={(tabId) => setActiveTab(tabId)}
          />
        )}
      </div>
    </div>
  );
}

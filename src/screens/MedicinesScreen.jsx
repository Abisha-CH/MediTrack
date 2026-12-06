import { mockMedicines } from "../data/mockData";
import { colors } from "../theme/colors";
import ScreenContainer from "../components/common/ScreenContainer";
import AppHeader from "../components/common/AppHeader";
import EmptyState from "../components/common/EmptyState";
import MedicineCard from "../components/medicine/MedicineCard";

export default function MedicinesScreen({
  medicines = mockMedicines,
  onAddMedicine,
  onEditMedicine,
  onDeleteMedicine,
}) {
  return (
    <ScreenContainer>
      <AppHeader
        title="Medicines"
        subtitle={`${medicines.length} ${medicines.length === 1 ? "medicine" : "medicines"} added`}
        action={
          <button
            type="button"
            onClick={onAddMedicine}
            aria-label="Add medicine"
            style={{
              minHeight: 48, minWidth: 48, padding: "0 15px", border: 0,
              borderRadius: 12, background: colors.primary, color: colors.white,
              fontSize: 18, fontWeight: 700, cursor: "pointer",
            }}
          >＋</button>
        }
      />

      {medicines.length === 0 ? (
        <EmptyState
          title="No medicines yet"
          message="Add your first medicine to keep its schedule and stock in one place."
          actionLabel="+ Add Medicine"
          onAction={onAddMedicine}
        />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {medicines.map((medicine) => (
            <MedicineCard
              key={medicine.id}
              medicine={medicine}
              onEdit={onEditMedicine}
              onDelete={onDeleteMedicine}
            />
          ))}
        </div>
      )}
    </ScreenContainer>
  );
}

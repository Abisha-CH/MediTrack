import { useState } from "react";
import { mockMedicines } from "../data/mockData";
import { colors } from "../theme/colors";
import { typography } from "../theme/typography";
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
  const [medicineToDelete, setMedicineToDelete] = useState(null);

  const handleConfirmDelete = () => {
    if (medicineToDelete) {
      onDeleteMedicine?.(medicineToDelete.id);
      setMedicineToDelete(null);
    }
  };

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
              minHeight: 48,
              minWidth: 48,
              padding: "0 16px",
              border: 0,
              borderRadius: 12,
              background: colors.primary,
              color: colors.white,
              fontSize: 18,
              fontWeight: 700,
              cursor: "pointer",
              boxShadow: "0 4px 10px rgba(8, 126, 128, 0.2)",
            }}
          >
            ＋ Add
          </button>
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
              onDeleteRequest={(med) => setMedicineToDelete(med)}
            />
          ))}
        </div>
      )}

      {/* Custom Delete Confirmation Sheet */}
      {medicineToDelete && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "rgba(28, 45, 55, 0.6)",
            backdropFilter: "blur(2px)",
            display: "flex",
            alignItems: "flex-end",
            zIndex: 50,
          }}
          onClick={() => setMedicineToDelete(null)}
        >
          <div
            style={{
              width: "100%",
              background: colors.surface,
              borderRadius: "24px 24px 0 0",
              padding: 24,
              display: "flex",
              flexDirection: "column",
              gap: 16,
              boxShadow: "0 -10px 30px rgba(0,0,0,0.15)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ width: 40, height: 4, borderRadius: 99, background: colors.borderStrong, alignSelf: "center", marginBottom: 4 }} />

            <h3 style={{ ...typography.cardTitle, color: colors.textPrimary, margin: 0, fontSize: 22 }}>
              Delete {medicineToDelete.name}?
            </h3>

            <p style={{ ...typography.body, color: colors.textSecondary, margin: 0, fontSize: 16 }}>
              This will remove this medicine and its schedule from your active tracker. You can always add it back later.
            </p>

            <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
              <button
                type="button"
                onClick={() => setMedicineToDelete(null)}
                style={{
                  flex: 1,
                  minHeight: 52,
                  padding: "12px 16px",
                  border: `1.5px solid ${colors.borderStrong}`,
                  borderRadius: 14,
                  background: colors.white,
                  color: colors.textPrimary,
                  ...typography.button,
                  fontSize: 16,
                  cursor: "pointer",
                }}
              >
                Keep
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                style={{
                  flex: 1,
                  minHeight: 52,
                  padding: "12px 16px",
                  border: "none",
                  borderRadius: 14,
                  background: colors.danger,
                  color: colors.white,
                  ...typography.button,
                  fontSize: 16,
                  fontWeight: 700,
                  cursor: "pointer",
                  boxShadow: "0 4px 12px rgba(181, 71, 71, 0.3)",
                }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </ScreenContainer>
  );
}

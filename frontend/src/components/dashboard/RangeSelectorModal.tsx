import { useState } from "react";
import { Modal, View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { colors } from "../../constants";

type Props = {
  open: boolean;
  mode: "MONTH" | "YEAR" | null;
  onClose: () => void;
  onSelect: (
    month: number | null,
    year: number | null,
    type: "MONTH" | "YEAR" | "ALL_TIME"
  ) => void;
};

const MONTHS = [
  "Jan","Feb","Mar","Apr","May","Jun",
  "Jul","Aug","Sep","Oct","Nov","Dec",
];

const CURRENT_YEAR = new Date().getFullYear();

function getYears(center: number) {
  return Array.from({ length: 9 }, (_, i) => center - 4 + i);
}

export default function RangeSelectorModal({ open, mode, onClose, onSelect }: Props) {
  // Separate year state for each picker so they don't interfere
  const [monthPickerYear, setMonthPickerYear] = useState(CURRENT_YEAR);
  const [yearBase, setYearBase] = useState(CURRENT_YEAR);

  return (
    <Modal visible={open} transparent animationType="fade">
      <View style={styles.root}>

        {/* BACKDROP */}
        <TouchableOpacity style={styles.backdrop} onPress={onClose} />

        {/* SHEET */}
        <View style={styles.sheet}>
          <View style={styles.handle} />

          {/* ═══════════════ MONTH PICKER ═══════════════ */}
          {mode === "MONTH" && (
            <>
              <Text style={styles.title}>Select Month</Text>

              {/* Year navigator */}
              <View style={styles.nav}>
                <TouchableOpacity
                  style={styles.navBtn}
                  onPress={() => setMonthPickerYear((y) => y - 1)}
                >
                  <Text style={styles.navArrow}>{"‹"}</Text>
                </TouchableOpacity>

                <Text style={styles.navYear}>{monthPickerYear}</Text>

                <TouchableOpacity
                  style={styles.navBtn}
                  onPress={() => setMonthPickerYear((y) => y + 1)}
                  disabled={monthPickerYear >= CURRENT_YEAR}
                >
                  <Text style={[
                    styles.navArrow,
                    monthPickerYear >= CURRENT_YEAR && styles.navArrowDisabled,
                  ]}>
                    {"›"}
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Month grid */}
              <View style={styles.grid}>
                {MONTHS.map((m, i) => (
                  <TouchableOpacity
                    key={m}
                    style={styles.card}
                    onPress={() => {
                      onSelect(i + 1, monthPickerYear, "MONTH");
                      onClose();
                    }}
                  >
                    <Text style={styles.cardText}>{m}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          )}

          {/* ═══════════════ YEAR PICKER ═══════════════ */}
          {mode === "YEAR" && (
            <>
              <Text style={styles.title}>Select Year</Text>

              {/* Nav */}
              <View style={styles.nav}>
                <TouchableOpacity
                  style={styles.navBtn}
                  onPress={() => setYearBase((y) => y - 9)}
                >
                  <Text style={styles.navArrow}>{"‹"}</Text>
                </TouchableOpacity>

                <Text style={styles.navYear}>
                  {getYears(yearBase)[0]} – {getYears(yearBase)[8]}
                </Text>

                <TouchableOpacity
                  style={styles.navBtn}
                  onPress={() => setYearBase((y) => y + 9)}
                  disabled={getYears(yearBase)[8] >= CURRENT_YEAR}
                >
                  <Text style={[
                    styles.navArrow,
                    getYears(yearBase)[8] >= CURRENT_YEAR && styles.navArrowDisabled,
                  ]}>
                    {"›"}
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Year grid */}
              <View style={styles.grid}>
                {getYears(yearBase).map((y) => (
                  <TouchableOpacity
                    key={y}
                    style={styles.card}
                    onPress={() => {
                      onSelect(null, y, "YEAR");
                      onClose();
                    }}
                  >
                    <Text style={styles.cardText}>{y}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          )}

        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: "flex-end",
  },

  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.5)",
  },

  sheet: {
    backgroundColor: colors.white,
    padding: 16,
    paddingBottom: 28,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },

  handle: {
    width: 40,
    height: 5,
    backgroundColor: colors.border,
    alignSelf: "center",
    borderRadius: 10,
    marginBottom: 12,
  },

  title: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 12,
    color: colors.textPrimary,
  },

  /* ── year navigator row ── */
  nav: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
    backgroundColor: colors.backgroundSecondary,
    borderRadius: 12,
    paddingVertical: 6,
    paddingHorizontal: 4,
  },

  navBtn: {
    paddingHorizontal: 16,
    paddingVertical: 4,
  },

  navArrow: {
    fontSize: 22,
    color: colors.textPrimary,
    fontWeight: "600",
  },

  navArrowDisabled: {
    color: colors.textMuted,
  },

  navYear: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.textPrimary,
  },

  /* ── grid ── */
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  card: {
    width: "30%",
    padding: 14,
    marginVertical: 6,
    backgroundColor: colors.backgroundSecondary,
    borderRadius: 10,
    alignItems: "center",
  },

  cardText: {
    fontWeight: "600",
    color: colors.textPrimary,
  },
});
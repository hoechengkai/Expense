import { useMemo, useState } from "react";
import { Modal, View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useTheme } from "../../context/ThemeContext";
import { ColorScheme } from "../../constants/theme";
import MONTHS from "../../types/months";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type Props = {
  open: boolean;
  mode: "DATE" | "MONTH" | "YEAR" | null;
  onClose: () => void;
  onSelect: (
    month: number | null,
    year: number | null,
    type: "DATE" | "MONTH" | "YEAR" | "ALL_TIME",
    date?: string | null,
  ) => void;
};

const CURRENT_YEAR = new Date().getFullYear();
const CURRENT_MONTH = new Date().getMonth();
const CURRENT_DATE = new Date().getDate();

const DAY_LABELS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function getYears(center: number) {
  return Array.from({ length: 9 }, (_, i) => center - 4 + i);
}

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number) {
  return new Date(year, month, 1).getDay(); // 0 = Sunday
}

export default function RangeSelectorModal({ open, mode, onClose, onSelect }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const styles = useMemo(() => makeStyles(colors, insets), [colors, insets]);

  const [monthPickerYear, setMonthPickerYear] = useState(CURRENT_YEAR);
  const [yearBase, setYearBase] = useState(CURRENT_YEAR);

  // Date picker state
  const [calYear, setCalYear] = useState(CURRENT_YEAR);
  const [calMonth, setCalMonth] = useState(CURRENT_MONTH);

  const daysInMonth = getDaysInMonth(calYear, calMonth);
  const firstDay = getFirstDayOfMonth(calYear, calMonth);
  const totalCells = Math.ceil((firstDay + daysInMonth) / 7) * 7;

  function handleDayPress(day: number) {
    const mm = String(calMonth + 1).padStart(2, "0");
    const dd = String(day).padStart(2, "0");
    const dateStr = `${calYear}-${mm}-${dd}`;
    onSelect(null, null, "DATE", dateStr);
    onClose();
  }

  function prevMonth() {
    if (calMonth === 0) { setCalMonth(11); setCalYear(y => y - 1); }
    else setCalMonth(m => m - 1);
  }

  function nextMonth() {
    if (calYear === CURRENT_YEAR && calMonth === CURRENT_MONTH) return;
    if (calMonth === 11) { setCalMonth(0); setCalYear(y => y + 1); }
    else setCalMonth(m => m + 1);
  }

  const nextDisabled = calYear === CURRENT_YEAR && calMonth === CURRENT_MONTH;

  return (
    <Modal visible={open} transparent animationType="fade">
      <View style={styles.root}>
        <TouchableOpacity style={styles.backdrop} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.handle} />

          {/* ═══════════════ DATE PICKER ═══════════════ */}
          {mode === "DATE" && (
            <>
              <Text style={styles.title}>Select Date</Text>

              {/* Month/Year navigator */}
              <View style={styles.nav}>
                <TouchableOpacity style={styles.navBtn} onPress={prevMonth}>
                  <Text style={styles.navArrow}>{"‹"}</Text>
                </TouchableOpacity>
                <Text style={styles.navYear}>
                  {MONTHS[calMonth]} {calYear}
                </Text>
                <TouchableOpacity style={styles.navBtn} onPress={nextMonth} disabled={nextDisabled}>
                  <Text style={[styles.navArrow, nextDisabled && styles.navArrowDisabled]}>
                    {"›"}
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Day labels */}
              <View style={styles.dayLabelRow}>
                {DAY_LABELS.map(d => (
                  <Text key={d} style={styles.dayLabel}>{d}</Text>
                ))}
              </View>

              {/* Calendar grid */}
              <View style={styles.calGrid}>
                {Array.from({ length: totalCells }, (_, i) => {
                  const day = i - firstDay + 1;
                  const isValid = day >= 1 && day <= daysInMonth;

                  return (
                    <TouchableOpacity
                      key={i}
                      style={[styles.dayCell, !isValid && styles.dayCellEmpty]}
                      onPress={() => isValid && handleDayPress(day)}
                      disabled={!isValid}
                    >
                      <Text style={[styles.dayText, !isValid && styles.dayTextHidden]}>
                        {isValid ? day : ""}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </>
          )}

          {/* ═══════════════ MONTH PICKER ═══════════════ */}
          {mode === "MONTH" && (
            <>
              <Text style={styles.title}>Select Month</Text>
              <View style={styles.nav}>
                <TouchableOpacity style={styles.navBtn} onPress={() => setMonthPickerYear(y => y - 1)}>
                  <Text style={styles.navArrow}>{"‹"}</Text>
                </TouchableOpacity>
                <Text style={styles.navYear}>{monthPickerYear}</Text>
                <TouchableOpacity
                  style={styles.navBtn}
                  onPress={() => setMonthPickerYear(y => y + 1)}
                  disabled={monthPickerYear >= CURRENT_YEAR}
                >
                  <Text style={[styles.navArrow, monthPickerYear >= CURRENT_YEAR && styles.navArrowDisabled]}>
                    {"›"}
                  </Text>
                </TouchableOpacity>
              </View>
              <View style={styles.grid}>
                {MONTHS.map((m, i) => (
                  <TouchableOpacity
                    key={m}
                    style={styles.card}
                    onPress={() => { onSelect(i + 1, monthPickerYear, "MONTH"); onClose(); }}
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
              <View style={styles.nav}>
                <TouchableOpacity style={styles.navBtn} onPress={() => setYearBase(y => y - 9)}>
                  <Text style={styles.navArrow}>{"‹"}</Text>
                </TouchableOpacity>
                <Text style={styles.navYear}>
                  {getYears(yearBase)[0]} – {getYears(yearBase)[8]}
                </Text>
                <TouchableOpacity
                  style={styles.navBtn}
                  onPress={() => setYearBase(y => y + 9)}
                  disabled={getYears(yearBase)[8] >= CURRENT_YEAR}
                >
                  <Text style={[styles.navArrow, getYears(yearBase)[8] >= CURRENT_YEAR && styles.navArrowDisabled]}>
                    {"›"}
                  </Text>
                </TouchableOpacity>
              </View>
              <View style={styles.grid}>
                {getYears(yearBase).map((y) => (
                  <TouchableOpacity
                    key={y}
                    style={styles.card}
                    onPress={() => { onSelect(null, y, "YEAR"); onClose(); }}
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

const makeStyles = (colors: ColorScheme, insets: any) => StyleSheet.create({
  // ... all your existing styles, plus:
  root: { flex: 1, justifyContent: "flex-end" },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.5)" },
  sheet: {
    backgroundColor: colors.surface,
    padding: 16,
    paddingBottom: 16 + insets.bottom,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  handle: {
    width: 40, height: 5,
    backgroundColor: colors.border,
    alignSelf: "center",
    borderRadius: 10,
    marginBottom: 12,
  },
  title: { fontSize: 16, fontWeight: "700", marginBottom: 12, color: colors.textPrimary },
  nav: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    marginBottom: 12, backgroundColor: colors.backgroundSecondary,
    borderRadius: 12, paddingVertical: 6, paddingHorizontal: 4,
  },
  navBtn: { paddingHorizontal: 16, paddingVertical: 4 },
  navArrow: { fontSize: 22, color: colors.textPrimary, fontWeight: "600" },
  navArrowDisabled: { color: colors.textMuted },
  navYear: { fontSize: 15, fontWeight: "700", color: colors.textPrimary },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  card: {
    width: "30%", padding: 14, marginVertical: 6,
    backgroundColor: colors.backgroundSecondary,
    borderRadius: 10, alignItems: "center",
  },
  cardText: { fontWeight: "600", color: colors.textPrimary },

  // Date picker specific
  dayLabelRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 4,
  },
  dayLabel: {
    width: "14.28%",
    textAlign: "center",
    fontSize: 12,
    fontWeight: "600",
    color: colors.textSecondary,
  },
  calGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  dayCell: {
    width: "14.28%",
    aspectRatio: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  dayCellEmpty: {
    opacity: 0.3,
  },
  dayText: {
    fontSize: 14,
    fontWeight: "500",
    color: colors.textPrimary,
  },
  dayTextHidden: {
    color: "transparent",
  },
  dayTextMuted: {
    color: colors.textMuted,
  },
});
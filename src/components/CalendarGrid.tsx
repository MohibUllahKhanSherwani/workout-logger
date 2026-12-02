import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { DailyWorkout } from '@/types/workout';
import {
  getMonthCalendarWeeks,
  getMonthYearLabel,
  getTodayDateString,
} from '@/utils/date-helpers';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

interface Props {
  selectedDate: string;
  onSelectDate: (dateStr: string) => void;
  workouts: DailyWorkout[];
}

export const CalendarGrid: React.FC<Props> = ({
  selectedDate,
  onSelectDate,
  workouts,
}) => {
  const initialParts = selectedDate.split('-').map(Number);
  const [viewYear, setViewYear] = useState<number>(
    initialParts[0] || new Date().getFullYear()
  );
  const [viewMonth, setViewMonth] = useState<number>(
    (initialParts[1] ? initialParts[1] - 1 : new Date().getMonth())
  );

  const todayStr = getTodayDateString();

  // Map dateStr -> workout summary for O(1) lookup per cell
  const workoutByDate = useMemo(() => {
    const map: Record<
      string,
      { hasStrength: boolean; hasRun: boolean; hasTitle: boolean; title?: string }
    > = {};
    for (const w of workouts) {
      const hasStrength = Boolean(w.exercises && w.exercises.length > 0);
      const hasRun = Boolean(w.runs && w.runs.length > 0);
      const hasTitle = Boolean(w.title && w.title.trim().length > 0);
      if (hasStrength || hasRun || hasTitle) {
        map[w.date] = { hasStrength, hasRun, hasTitle, title: w.title };
      }
    }
    return map;
  }, [workouts]);

  const weeks = useMemo(
    () => getMonthCalendarWeeks(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleJumpToday = () => {
    const [y, m] = todayStr.split('-').map(Number);
    setViewYear(y);
    setViewMonth(m - 1);
    onSelectDate(todayStr);
  };

  return (
    <View style={styles.container}>
      {/* Month Navigation Header */}
      <View style={styles.monthHeader}>
        <TouchableOpacity
          onPress={handlePrevMonth}
          style={styles.navBtn}
          accessibilityLabel="Previous month"
        >
          <Ionicons name="chevron-back" size={20} color="#0284c7" />
        </TouchableOpacity>

        <View style={styles.monthTitleWrap}>
          <Text style={styles.monthTitle}>
            {getMonthYearLabel(viewYear, viewMonth)}
          </Text>
          <TouchableOpacity onPress={handleJumpToday} style={styles.todayBtn}>
            <Text style={styles.todayBtnText}>Today</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          onPress={handleNextMonth}
          style={styles.navBtn}
          accessibilityLabel="Next month"
        >
          <Ionicons name="chevron-forward" size={20} color="#0284c7" />
        </TouchableOpacity>
      </View>

      {/* Weekday Column Labels */}
      <View style={styles.weekdaysRow}>
        {WEEKDAYS.map((day) => (
          <View key={day} style={styles.weekdayCell}>
            <Text style={styles.weekdayText}>{day}</Text>
          </View>
        ))}
      </View>

      {/* Weeks Grid */}
      {weeks.map((week, wIdx) => (
        <View key={`week-${wIdx}`} style={styles.weekRow}>
          {week.map((cell) => {
            const isSelected = cell.dateStr === selectedDate;
            const isToday = cell.dateStr === todayStr;
            const info = workoutByDate[cell.dateStr];

            return (
              <TouchableOpacity
                key={cell.dateStr}
                style={[
                  styles.dayCell,
                  !cell.isCurrentMonth && styles.dayCellOutside,
                  isToday && !isSelected && styles.dayCellToday,
                  isSelected && styles.dayCellSelected,
                ]}
                onPress={() => onSelectDate(cell.dateStr)}
              >
                <Text
                  style={[
                    styles.dayNumber,
                    !cell.isCurrentMonth && styles.dayNumberOutside,
                    isToday && !isSelected && styles.dayNumberToday,
                    isSelected && styles.dayNumberSelected,
                  ]}
                >
                  {cell.dayNumber}
                </Text>

                {/* Activity dots */}
                <View style={styles.dotsRow}>
                  {info?.hasStrength && (
                    <View
                      style={[
                        styles.dot,
                        isSelected ? styles.dotSelected : styles.dotStrength,
                      ]}
                    />
                  )}
                  {info?.hasRun && (
                    <View
                      style={[
                        styles.dot,
                        isSelected ? styles.dotSelected : styles.dotRun,
                      ]}
                    />
                  )}
                  {!info?.hasStrength && !info?.hasRun && info?.hasTitle && (
                    <View
                      style={[
                        styles.dot,
                        isSelected ? styles.dotSelected : styles.dotTitleOnly,
                      ]}
                    />
                  )}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      ))}

      {/* Legend */}
      <View style={styles.legendRow}>
        <View style={styles.legendItem}>
          <View style={[styles.dot, styles.dotStrength]} />
          <Text style={styles.legendText}>Strength</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.dot, styles.dotRun]} />
          <Text style={styles.legendText}>Run</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  navBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f0f9ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthTitleWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 8,
    paddingHorizontal: 6,
  },
  monthTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
    textAlign: 'center',
  },
  todayBtn: {
    backgroundColor: '#e0f2fe',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  todayBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0284c7',
  },
  weekdaysRow: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  weekdayCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 4,
  },
  weekdayText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748b',
    textTransform: 'uppercase',
  },
  weekRow: {
    flexDirection: 'row',
    marginBottom: 4,
    gap: 2,
  },
  dayCell: {
    flex: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    paddingVertical: 4,
  },
  dayCellOutside: {
    opacity: 0.4,
  },
  dayCellToday: {
    borderWidth: 1.5,
    borderColor: '#0284c7',
    backgroundColor: '#f0f9ff',
  },
  dayCellSelected: {
    backgroundColor: '#0284c7',
  },
  dayNumber: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0f172a',
  },
  dayNumberOutside: {
    color: '#94a3b8',
  },
  dayNumberToday: {
    color: '#0284c7',
    fontWeight: '700',
  },
  dayNumberSelected: {
    color: '#ffffff',
    fontWeight: '800',
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 3,
    marginTop: 3,
    minHeight: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  dotStrength: {
    backgroundColor: '#0284c7',
  },
  dotRun: {
    backgroundColor: '#059669',
  },
  dotTitleOnly: {
    backgroundColor: '#94a3b8',
  },
  dotSelected: {
    backgroundColor: '#ffffff',
  },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendText: {
    fontSize: 11,
    color: '#64748b',
    fontWeight: '500',
  },
});

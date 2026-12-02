import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { addDays, formatDisplayDate, getTodayDateString } from '@/utils/date-helpers';
import { useWorkout } from '@/context/WorkoutContext';
import { CalendarModal } from '@/components/CalendarModal';

export const DatePickerBar: React.FC = () => {
  const { activeDate, setActiveDate, currentWorkout } = useWorkout();
  const [calendarOpen, setCalendarOpen] = useState(false);

  const today = getTodayDateString();
  const isToday = activeDate === today;

  const totalExercises =
    (currentWorkout.exercises?.length || 0) + (currentWorkout.runs?.length || 0);

  const handlePrevDay = () => {
    setActiveDate(addDays(activeDate, -1));
  };

  const handleNextDay = () => {
    setActiveDate(addDays(activeDate, 1));
  };

  const handleJumpToday = () => {
    setActiveDate(today);
  };

  return (
    <View style={styles.container}>
      <View style={styles.navRow}>
        <TouchableOpacity
          onPress={handlePrevDay}
          style={styles.navBtn}
          accessibilityLabel="Previous day"
        >
          <Ionicons name="chevron-back" size={20} color="#0284c7" />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setCalendarOpen(true)}
          style={styles.dateInfoContainer}
          accessibilityLabel="Open calendar date picker"
        >
          <View style={styles.dateTitleRow}>
            <Ionicons name="calendar-outline" size={16} color="#0284c7" />
            <Text style={styles.dateTitle}>{formatDisplayDate(activeDate)}</Text>
            <Ionicons name="chevron-down" size={14} color="#64748b" />
          </View>

          <View style={styles.badgeRow}>
            {isToday ? (
              <View style={styles.todayPill}>
                <Text style={styles.todayPillText}>Today</Text>
              </View>
            ) : (
              <TouchableOpacity onPress={handleJumpToday} style={styles.jumpTodayBtn}>
                <Text style={styles.jumpTodayText}>Jump to Today</Text>
              </TouchableOpacity>
            )}

            {totalExercises > 0 ? (
              <View style={styles.activePill}>
                <Text style={styles.activePillText}>
                  {totalExercises} {totalExercises === 1 ? 'activity' : 'activities'}
                </Text>
              </View>
            ) : (
              <Text style={styles.noWorkoutText}>Tap date for calendar</Text>
            )}
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleNextDay}
          style={styles.navBtn}
          accessibilityLabel="Next day"
        >
          <Ionicons name="chevron-forward" size={20} color="#0284c7" />
        </TouchableOpacity>
      </View>

      <CalendarModal
        visible={calendarOpen}
        onClose={() => setCalendarOpen(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  navBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f0f9ff',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  dateInfoContainer: {
    alignItems: 'center',
    flex: 1,
    paddingHorizontal: 4,
  },
  dateTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 4,
  },
  dateTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0f172a',
    textAlign: 'center',
    flexShrink: 1,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 6,
  },
  todayPill: {
    backgroundColor: '#0284c7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  todayPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#ffffff',
  },
  jumpTodayBtn: {
    backgroundColor: '#e0f2fe',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  jumpTodayText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#0284c7',
  },
  activePill: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  activePillText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#166534',
  },
  noWorkoutText: {
    fontSize: 11,
    color: '#94a3b8',
  },
});

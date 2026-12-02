import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useWorkout } from '@/context/WorkoutContext';
import { TimeFilter, DailyWorkout } from '@/types/workout';
import { filterWorkouts, computeStats } from '@/utils/report-generator';
import {
  formatDisplayDate,
  getDateFilterRangeLabel,
  getTodayDateString,
} from '@/utils/date-helpers';
import { CalendarGrid } from '@/components/CalendarGrid';
import { hasLoggedActivities } from '@/utils/workout-helpers';

const FILTERS: { key: TimeFilter; label: string }[] = [
  { key: 'thisWeek', label: 'This Week' },
  { key: 'lastWeek', label: 'Last Week' },
  { key: '3days', label: 'Last 3 Days' },
  { key: 'thisMonth', label: 'This Month' },
  { key: 'lastMonth', label: 'Last Month' },
  { key: 'all', label: 'All Time' },
];

type ViewMode = 'calendar' | 'list';

export default function HistoryScreen() {
  const { workouts, setActiveDate, preferredUnit } = useWorkout();
  const [viewMode, setViewMode] = useState<ViewMode>('calendar');
  const [calendarDate, setCalendarDate] = useState<string>(getTodayDateString());
  const [filter, setFilter] = useState<TimeFilter>('1month');
  const [expandedDates, setExpandedDates] = useState<Record<string, boolean>>({});

  const filteredWorkouts = useMemo(() => {
    return filterWorkouts(workouts, filter);
  }, [workouts, filter]);

  const stats = useMemo(
    () => computeStats(filteredWorkouts, preferredUnit),
    [filteredWorkouts, preferredUnit]
  );

  const selectedDayWorkout = useMemo(
    () => workouts.find((w) => w.date === calendarDate) || null,
    [workouts, calendarDate]
  );

  const toggleExpand = (date: string) => {
    setExpandedDates((prev) => ({ ...prev, [date]: !prev[date] }));
  };

  const jumpToDateInLogger = (dateStr: string) => {
    setActiveDate(dateStr);
    router.navigate('/');
  };

  const renderWorkoutDetails = (workout: DailyWorkout) => (
    <View>
      {workout.exercises?.map((ex) => (
        <View key={ex.id} style={styles.detailEx}>
          <Text style={styles.detailExName}>{ex.categoryName}</Text>
          <View style={styles.setsList}>
            {ex.sets.map((s) => (
              <View key={s.id} style={styles.setChip}>
                <Text style={styles.setChipText}>
                  #{s.setNumber}: {s.weight}
                  {ex.weightUnit} × {s.reps}
                </Text>
              </View>
            ))}
          </View>
        </View>
      ))}

      {workout.runs?.map((r) => (
        <View key={r.id} style={styles.detailRun}>
          <Text style={styles.detailRunTitle}>🏃 {r.categoryName}</Text>
          <Text style={styles.detailRunStats}>
            {r.distance} {r.distanceUnit} in {r.durationMinutes}m{' '}
            {r.durationSeconds}s ({r.pace})
          </Text>
        </View>
      ))}
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.headerTitle}>Past Workouts</Text>
          <Text style={styles.headerSubtitle}>
            {viewMode === 'calendar'
              ? 'Tap any day to view exercises'
              : getDateFilterRangeLabel(filter)}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.shareReportBtn}
          onPress={() => router.navigate('/report')}
        >
          <Ionicons name="share-outline" size={16} color="#ffffff" />
          <Text style={styles.shareReportText}>Report</Text>
        </TouchableOpacity>
      </View>

      {/* View Mode Switcher: Calendar | List */}
      <View style={styles.modeSwitchContainer}>
        <TouchableOpacity
          style={[styles.modeTab, viewMode === 'calendar' && styles.modeTabActive]}
          onPress={() => setViewMode('calendar')}
        >
          <Ionicons
            name="calendar-outline"
            size={15}
            color={viewMode === 'calendar' ? '#0284c7' : '#64748b'}
          />
          <Text
            style={[
              styles.modeTabText,
              viewMode === 'calendar' && styles.modeTabTextActive,
            ]}
          >
            Calendar View
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.modeTab, viewMode === 'list' && styles.modeTabActive]}
          onPress={() => setViewMode('list')}
        >
          <Ionicons
            name="list-outline"
            size={15}
            color={viewMode === 'list' ? '#0284c7' : '#64748b'}
          />
          <Text
            style={[
              styles.modeTabText,
              viewMode === 'list' && styles.modeTabTextActive,
            ]}
          >
            List & Filters
          </Text>
        </TouchableOpacity>
      </View>

      {viewMode === 'calendar' ? (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
        >
          <CalendarGrid
            selectedDate={calendarDate}
            onSelectDate={setCalendarDate}
            workouts={workouts}
          />

          {/* Selected Day Preview */}
          <View style={styles.selectedDayCard}>
            <View style={styles.selectedDayHeader}>
              <View style={styles.selectedDayTitleWrap}>
                <Text style={styles.selectedDayDate}>
                  {formatDisplayDate(calendarDate)}
                </Text>
                {selectedDayWorkout?.title ? (
                  <View style={styles.workoutNameBadge}>
                    <Text style={styles.workoutNameBadgeText}>
                      {selectedDayWorkout.title}
                    </Text>
                  </View>
                ) : null}
              </View>

              <TouchableOpacity
                style={styles.editDayBtn}
                onPress={() => jumpToDateInLogger(calendarDate)}
              >
                <Ionicons name="create-outline" size={15} color="#0284c7" />
                <Text style={styles.editDayBtnText}>
                  {selectedDayWorkout && hasLoggedActivities(selectedDayWorkout)
                    ? 'Edit'
                    : 'Log'}
                </Text>
              </TouchableOpacity>
            </View>

            {selectedDayWorkout && hasLoggedActivities(selectedDayWorkout) ? (
              <View style={styles.selectedDayBody}>
                {renderWorkoutDetails(selectedDayWorkout)}
              </View>
            ) : (
              <View style={styles.emptyDayState}>
                <Text style={styles.emptyDayText}>
                  No exercises or runs logged on this day.
                </Text>
                <TouchableOpacity
                  style={styles.logThisDayBtn}
                  onPress={() => jumpToDateInLogger(calendarDate)}
                >
                  <Ionicons name="add-circle-outline" size={16} color="#ffffff" />
                  <Text style={styles.logThisDayBtnText}>
                    Log Workout on This Day
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </ScrollView>
      ) : (
        <>
          {/* Filter Tabs: Last 3 Days, Last Week, Last Month, All Time */}
          <View style={styles.filtersContainer}>
            {FILTERS.map((f) => (
              <TouchableOpacity
                key={f.key}
                style={[styles.filterTab, filter === f.key && styles.filterTabActive]}
                onPress={() => setFilter(f.key)}
              >
                <Text
                  style={[
                    styles.filterTabText,
                    filter === f.key && styles.filterTabTextActive,
                  ]}
                >
                  {f.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
          >
            {/* Responsive 2x2 Stats Grid */}
            <View style={styles.statsGrid}>
              <View style={styles.statBox}>
                <Text style={styles.statVal}>{stats.totalWorkouts}</Text>
                <Text style={styles.statLabel}>Workouts</Text>
              </View>

              <View style={styles.statBox}>
                <Text style={styles.statVal}>
                  {stats.totalVolumeKg.toLocaleString()} {preferredUnit}
                </Text>
                <Text style={styles.statLabel}>Volume</Text>
              </View>

              <View style={styles.statBox}>
                <Text style={styles.statVal}>{stats.totalSets}</Text>
                <Text style={styles.statLabel}>Total Sets</Text>
              </View>

              <View style={styles.statBox}>
                <Text style={styles.statVal}>{stats.totalRunDistanceKm} km</Text>
                <Text style={styles.statLabel}>Running</Text>
              </View>
            </View>

            {/* Workout Cards */}
            {filteredWorkouts.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="calendar-outline" size={40} color="#cbd5e1" />
                <Text style={styles.emptyTitle}>
                  No workouts in {getDateFilterRangeLabel(filter)}
                </Text>
              </View>
            ) : (
              filteredWorkouts.map((workout) => {
                const isExpanded = !!expandedDates[workout.date];
                const exCount = workout.exercises?.length || 0;
                const runCount = workout.runs?.length || 0;

                return (
                  <View key={workout.id} style={styles.workoutCard}>
                    <TouchableOpacity
                      style={styles.cardHeader}
                      onPress={() => toggleExpand(workout.date)}
                    >
                      <View style={styles.cardHeaderLeft}>
                        <Text style={styles.cardDate}>
                          {formatDisplayDate(workout.date)}
                        </Text>
                        {workout.title ? (
                          <Text style={styles.cardTitle}>{workout.title}</Text>
                        ) : null}

                        <View style={styles.summaryRow}>
                          {exCount > 0 && (
                            <Text style={styles.summaryBadge}>
                              {exCount} {exCount === 1 ? 'exercise' : 'exercises'}
                            </Text>
                          )}
                          {runCount > 0 && (
                            <Text style={[styles.summaryBadge, styles.summaryRun]}>
                              {runCount} {runCount === 1 ? 'run' : 'runs'}
                            </Text>
                          )}
                        </View>
                      </View>

                      <Ionicons
                        name={isExpanded ? 'chevron-up' : 'chevron-down'}
                        size={20}
                        color="#94a3b8"
                      />
                    </TouchableOpacity>

                    {/* Expanded Details */}
                    {isExpanded && (
                      <View style={styles.expandedDetails}>
                        {renderWorkoutDetails(workout)}

                        <TouchableOpacity
                          style={styles.openBtn}
                          onPress={() => jumpToDateInLogger(workout.date)}
                        >
                          <Ionicons name="create-outline" size={14} color="#0284c7" />
                          <Text style={styles.openBtnText}>
                            Open & Edit in Daily Log
                          </Text>
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>
                );
              })
            )}
          </ScrollView>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    gap: 8,
  },
  headerLeft: {
    flex: 1,
    flexShrink: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0f172a',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '500',
  },
  shareReportBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#0284c7',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    flexShrink: 0,
  },
  shareReportText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  modeSwitchContainer: {
    flexDirection: 'row',
    backgroundColor: '#f1f5f9',
    marginHorizontal: 16,
    marginTop: 10,
    marginBottom: 6,
    borderRadius: 8,
    padding: 3,
    gap: 4,
  },
  modeTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: 6,
  },
  modeTabActive: {
    backgroundColor: '#ffffff',
    elevation: 1,
  },
  modeTabText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748b',
  },
  modeTabTextActive: {
    color: '#0284c7',
    fontWeight: '700',
  },
  filtersContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: '#f1f5f9',
    marginHorizontal: 16,
    marginTop: 4,
    marginBottom: 8,
    borderRadius: 8,
    padding: 3,
    gap: 2,
  },
  filterTab: {
    flexGrow: 1,
    minWidth: '22%',
    paddingVertical: 7,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 6,
  },
  filterTabActive: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  filterChipActive: {
    backgroundColor: '#0284c7',
    borderColor: '#0284c7',
    elevation: 1,
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748b',
    textAlign: 'center',
  },
  filterChipTextActive: {
    color: '#ffffff',
    fontWeight: '700',
  },
  scrollView: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  selectedDayCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 14,
    marginTop: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  selectedDayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  selectedDayTitleWrap: {
    flex: 1,
    flexShrink: 1,
    gap: 6,
  },
  selectedDayDate: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0f172a',
  },
  workoutNameBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#e0f2fe',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  workoutNameBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0284c7',
  },
  editDayBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#f0f9ff',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#bae6fd',
    flexShrink: 0,
  },
  editDayBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0284c7',
  },
  selectedDayBody: {
    marginTop: 12,
  },
  emptyDayState: {
    alignItems: 'center',
    paddingVertical: 20,
    gap: 10,
  },
  emptyDayText: {
    fontSize: 13,
    color: '#94a3b8',
    textAlign: 'center',
  },
  logThisDayBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#0284c7',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 8,
  },
  logThisDayBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#ffffff',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  statBox: {
    flexGrow: 1,
    flexBasis: '46%',
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  statVal: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 2,
    textAlign: 'center',
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#64748b',
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 14,
    color: '#94a3b8',
    fontWeight: '500',
    textAlign: 'center',
  },
  workoutCard: {
    backgroundColor: '#ffffff',
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  cardHeaderLeft: {
    flex: 1,
    flexShrink: 1,
  },
  cardDate: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0f172a',
  },
  cardTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0284c7',
    marginTop: 2,
  },
  summaryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  summaryBadge: {
    fontSize: 11,
    color: '#0284c7',
    backgroundColor: '#f0f9ff',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  summaryRun: {
    color: '#059669',
    backgroundColor: '#ecfdf5',
  },
  expandedDetails: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  detailEx: {
    marginBottom: 10,
  },
  detailExName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 4,
  },
  setsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  setChip: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  setChipText: {
    fontSize: 12,
    color: '#334155',
    fontWeight: '600',
  },
  detailRun: {
    backgroundColor: '#f0fdf4',
    padding: 8,
    borderRadius: 6,
    marginBottom: 6,
  },
  detailRunTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#065f46',
  },
  detailRunStats: {
    fontSize: 12,
    color: '#047857',
    marginTop: 2,
  },
  openBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    marginTop: 6,
    paddingVertical: 8,
    backgroundColor: '#f0f9ff',
    borderRadius: 6,
  },
  openBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0284c7',
  },
});

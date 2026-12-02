import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useWorkout } from '@/context/WorkoutContext';
import { WorkoutDayItem } from '@/types/workout';

export const WorkoutDaySelector: React.FC = () => {
  const {
    workoutDays,
    currentWorkout,
    updateTitle,
    createWorkoutDay,
    deleteWorkoutDayById,
  } = useWorkout();

  const [modalVisible, setModalVisible] = useState(false);
  const [newDayName, setNewDayName] = useState('');

  const selectedTitle = currentWorkout.title || '';

  const handleToggleDay = (dayName: string) => {
    if (selectedTitle === dayName) {
      updateTitle('');
    } else {
      updateTitle(dayName);
    }
  };

  const handleCreateDay = async () => {
    const trimmed = newDayName.trim();
    if (!trimmed) return;

    const alreadyExists = workoutDays.find(
      (d) => d.name.toLowerCase() === trimmed.toLowerCase()
    );
    if (alreadyExists) {
      updateTitle(alreadyExists.name);
    } else {
      const created = await createWorkoutDay(trimmed);
      updateTitle(created.name);
    }
    setNewDayName('');
    setModalVisible(false);
  };

  const confirmDeleteDay = (day: WorkoutDayItem) => {
    Alert.alert(
      'Delete Workout Day',
      `Remove "${day.name}" from your workout day list?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteWorkoutDayById(day.id),
        },
      ]
    );
  };

  // If the current workout has a saved title that is not in the workoutDays list, show it as an active pill too
  const hasOrphanTitle =
    selectedTitle.trim().length > 0 &&
    !workoutDays.some(
      (d) => d.name.toLowerCase() === selectedTitle.trim().toLowerCase()
    );

  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <Text style={styles.sectionLabel}>Workout Name</Text>
        <Text style={styles.hintText}>Hold chip to delete</Text>
      </View>

      <View style={styles.chipsWrap}>
        {workoutDays.map((day) => {
          const isSelected =
            selectedTitle.trim().toLowerCase() === day.name.trim().toLowerCase();
          return (
            <TouchableOpacity
              key={day.id}
              style={[styles.chip, isSelected && styles.chipSelected]}
              onPress={() => handleToggleDay(day.name)}
              onLongPress={() => confirmDeleteDay(day)}
            >
              <Text
                style={[styles.chipText, isSelected && styles.chipTextSelected]}
              >
                {day.name}
              </Text>
            </TouchableOpacity>
          );
        })}

        {hasOrphanTitle && (
          <TouchableOpacity
            style={[styles.chip, styles.chipSelected]}
            onPress={() => updateTitle('')}
          >
            <Text style={[styles.chipText, styles.chipTextSelected]}>
              {selectedTitle}
            </Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={styles.addDayBtn}
          onPress={() => setModalVisible(true)}
        >
          <Ionicons name="add" size={16} color="#0284c7" />
          <Text style={styles.addDayText}>Add Day</Text>
        </TouchableOpacity>
      </View>

      {/* Add Workout Day Modal */}
      <Modal visible={modalVisible} animationType="fade" transparent>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Workout Day</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color="#64748b" />
              </TouchableOpacity>
            </View>

            <Text style={styles.fieldLabel}>Day Name</Text>
            <TextInput
              style={styles.textInput}
              placeholder="e.g. Push, Pull, Full Body, Upper C..."
              placeholderTextColor="#94a3b8"
              value={newDayName}
              onChangeText={setNewDayName}
              autoFocus
              returnKeyType="done"
              onSubmitEditing={handleCreateDay}
            />

            <View style={styles.modalBtns}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.saveBtn,
                  !newDayName.trim() && styles.saveBtnDisabled,
                ]}
                disabled={!newDayName.trim()}
                onPress={handleCreateDay}
              >
                <Text style={styles.saveText}>Save & Select</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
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
    marginBottom: 14,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
    textTransform: 'uppercase',
  },
  hintText: {
    fontSize: 11,
    color: '#94a3b8',
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  chipSelected: {
    backgroundColor: '#0284c7',
    borderColor: '#0284c7',
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
  },
  chipTextSelected: {
    color: '#ffffff',
    fontWeight: '700',
  },
  addDayBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#f0f9ff',
    borderWidth: 1,
    borderColor: '#0284c7',
    borderStyle: 'dashed',
  },
  addDayText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0284c7',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    width: '100%',
    maxWidth: 420,
    padding: 16,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0f172a',
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 6,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 44,
    fontSize: 15,
    color: '#0f172a',
    textAlignVertical: 'center',
    ...Platform.select({
      android: {
        includeFontPadding: false,
      },
    }),
  },
  modalBtns: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 16,
  },
  cancelBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  cancelText: {
    color: '#64748b',
    fontWeight: '600',
    fontSize: 13,
  },
  saveBtn: {
    backgroundColor: '#0284c7',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  saveBtnDisabled: {
    backgroundColor: '#94a3b8',
  },
  saveText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 13,
  },
});

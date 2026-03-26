import { Pressable, StyleSheet, Text, View } from 'react-native';
import { TemplateType } from '../types';
import { colors, radius, spacing } from '../constants/theme';

type Option = {
  value: TemplateType;
  label: string;
  emoji: string;
};

const OPTIONS: Option[] = [
  { value: 'Fashion', label: 'Fashion', emoji: '👗' },
  { value: 'Food', label: 'Food', emoji: '🍲' },
  { value: 'Beauty', label: 'Beauty', emoji: '💄' },
];

type Props = {
  value: TemplateType;
  onChange: (next: TemplateType) => void;
};

export function TemplateSelector({ value, onChange }: Props) {
  return (
    <View style={styles.wrapper}>
      {OPTIONS.map((opt) => {
        const active = opt.value === value;
        return (
          <Pressable
            key={opt.value}
            onPress={() => onChange(opt.value)}
            style={({ pressed }) => [
              styles.option,
              active ? styles.active : undefined,
              pressed && !active ? styles.pressed : undefined,
            ]}
          >
            <Text style={styles.emoji}>{opt.emoji}</Text>
            <Text style={[styles.label, active ? styles.labelActive : undefined]}>
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  option: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: spacing.sm,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  active: {
    backgroundColor: '#E6F4FF',
    borderColor: colors.primary,
  },
  pressed: {
    opacity: 0.85,
  },
  emoji: {
    fontSize: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  labelActive: {
    color: colors.primary,
  },
});


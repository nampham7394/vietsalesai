import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '../constants/theme';
import { PrimaryButton } from './PrimaryButton';

type Props = {
  title: string;
  content: string;
  onCopy: () => void;
  copyLabel?: string;
};

export function OutputCard({
  title,
  content,
  onCopy,
  copyLabel = 'Copy',
}: Props) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.caption}>{content}</Text>
      <PrimaryButton title={copyLabel} onPress={onCopy} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.md,
  },
  title: {
    fontSize: 16,
    color: colors.textPrimary,
    fontWeight: '700',
  },
  caption: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.textPrimary,
  },
});

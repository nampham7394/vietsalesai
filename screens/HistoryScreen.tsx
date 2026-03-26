import React, { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { SafeAreaView } from 'react-native-safe-area-context';
import { OutputCard } from '../components/OutputCard';
import { PrimaryButton } from '../components/PrimaryButton';
import { SecondaryButton } from '../components/SecondaryButton';
import { ToastBanner } from '../components/ToastBanner';
import { colors, spacing } from '../constants/theme';
import { useHistory } from '../hooks/useHistory';
import { HistoryItem, TemplateType } from '../types';

function formatTime(ms: number) {
  const d = new Date(ms);
  return d.toLocaleString(undefined, {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function templateEmoji(template: TemplateType) {
  switch (template) {
    case 'Fashion':
      return '👗';
    case 'Food':
      return '🍲';
    case 'Beauty':
      return '💄';
  }
}

export function HistoryScreen() {
  const { history, loading, error, refresh, clear } = useHistory();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const selected = useMemo(() => {
    if (!selectedId) return null;
    return history.find((h) => h.id === selectedId) ?? null;
  }, [history, selectedId]);

  const showToast = (text: string) => {
    setToast(text);
    setTimeout(() => setToast(null), 1500);
  };

  const copyText = async (text: string, label: string) => {
    if (!text) return;
    await Clipboard.setStringAsync(text);
    showToast(label);
  };

  const copyAll = async () => {
    if (!selected) return;
    const combined = [
      `Short: ${selected.output.shortCaption}`,
      '',
      `Long: ${selected.output.longCaption}`,
      '',
      `Script: ${selected.output.tiktokVideoScript}`,
    ].join('\n');
    await copyText(combined, 'Copied all formats.');
  };

  const onClear = () => {
    Alert.alert('Clear history?', 'Bạn có chắc muốn xoá toàn bộ lịch sử?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: () => void clear() },
    ]);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Lịch sử tạo caption</Text>
          <View style={styles.headerButtons}>
            <SecondaryButton
              title="Refresh"
              onPress={() => void refresh()}
              disabled={loading}
            />
            <SecondaryButton title="Clear" onPress={onClear} disabled={loading} />
          </View>
        </View>

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        {loading ? <Text style={styles.infoText}>Loading...</Text> : null}

        {history.length === 0 ? (
          <Text style={styles.emptyText}>
            Chưa có lịch sử. Quay lại tạo caption ở màn hình Home nha!
          </Text>
        ) : (
          <FlatList
            data={history}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            contentContainerStyle={styles.list}
            renderItem={({ item }) => {
              const active = item.id === selectedId;
              return (
                <View style={styles.listItem}>
                  <SecondaryButton
                    title={`${templateEmoji(item.template)} ${item.input.productName}`}
                    onPress={() => setSelectedId(item.id)}
                    disabled={loading}
                  />
                  {active ? <Text style={styles.activeText}>{formatTime(item.createdAt)}</Text> : null}
                </View>
              );
            }}
          />
        )}

        {selected ? (
          <View style={styles.detail}>
            <Text style={styles.detailTitle}>
              {templateEmoji(selected.template)} {selected.input.productName}
            </Text>
            <Text style={styles.detailMeta}>Tạo lúc: {formatTime(selected.createdAt)}</Text>
            <PrimaryButton
              title="Copy All"
              onPress={() => void copyAll()}
              disabled={loading}
            />

            <View style={styles.outputs}>
              <OutputCard
                title="Short caption"
                content={selected.output.shortCaption}
                onCopy={() => void copyText(selected.output.shortCaption, 'Copied short caption.')}
                copyLabel="Copy Short"
              />
              <OutputCard
                title="Long caption"
                content={selected.output.longCaption}
                onCopy={() => void copyText(selected.output.longCaption, 'Copied long caption.')}
                copyLabel="Copy Long"
              />
              <OutputCard
                title="TikTok video script"
                content={selected.output.tiktokVideoScript}
                onCopy={() =>
                  void copyText(
                    selected.output.tiktokVideoScript,
                    'Copied TikTok script.'
                  )
                }
                copyLabel="Copy Script"
              />
            </View>
          </View>
        ) : null}
      </ScrollView>

      {toast ? (
        <View style={styles.toastWrap}>
          <ToastBanner text={toast} />
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.lg },
  header: { gap: spacing.md },
  title: { fontSize: 22, fontWeight: '900', color: colors.textPrimary },
  headerButtons: { flexDirection: 'row', gap: spacing.sm },
  errorText: { color: colors.danger, fontWeight: '700' },
  infoText: { color: colors.textSecondary, fontWeight: '700' },
  emptyText: { color: colors.textSecondary, fontWeight: '700', marginTop: spacing.md },
  list: { gap: spacing.sm },
  listItem: { gap: spacing.xs },
  activeText: { color: colors.primary, fontWeight: '800', marginLeft: spacing.sm },
  detail: { gap: spacing.md },
  detailTitle: { fontSize: 18, fontWeight: '900', color: colors.textPrimary },
  detailMeta: { color: colors.textSecondary, fontWeight: '700' },
  outputs: { gap: spacing.md },
  toastWrap: { position: 'absolute', left: spacing.lg, right: spacing.lg, bottom: spacing.lg },
});


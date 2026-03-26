import { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { SafeAreaView } from 'react-native-safe-area-context';
import { InputField } from '../components/InputField';
import { MultilineField } from '../components/MultilineField';
import { OutputCard } from '../components/OutputCard';
import { PrimaryButton } from '../components/PrimaryButton';
import { SecondaryButton } from '../components/SecondaryButton';
import { TemplateSelector } from '../components/TemplateSelector';
import { ToastBanner } from '../components/ToastBanner';
import { colors, spacing } from '../constants/theme';
import { useSalesGenerator } from '../hooks/useSalesGenerator';
import { addHistoryItem } from '../services/historyRepository';
import type { TemplateType } from '../types';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import type { RootStackParamList } from '../navigation/types';

export function HomeScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList, 'Home'>>();
  const {
    input,
    output,
    loading,
    error,
    isFormValid,
    updateField,
    generate,
  } =
    useSalesGenerator();

  const [toast, setToast] = useState<string | null>(null);

  const templateEmoji = useMemo(() => {
    const t: TemplateType = input.template;
    switch (t) {
      case 'Fashion':
        return '👗';
      case 'Food':
        return '🍲';
      case 'Beauty':
        return '💄';
    }
  }, [input.template]);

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
    if (!output) return;
    const combined = [
      `Short caption: ${output.shortCaption}`,
      '',
      `Long caption: ${output.longCaption}`,
      '',
      `TikTok script: ${output.tiktokVideoScript}`,
    ].join('\n');
    await copyText(combined, 'Copied all formats.');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <Text style={styles.title}>AI Sales Content Generator</Text>
            <Text style={styles.subtitle}>
              Tao caption TikTok Shop bang tieng Viet nhanh va thuyet phuc.
            </Text>
            <SecondaryButton
              title="View History"
              onPress={() => navigation.navigate('History')}
              disabled={loading}
            />
          </View>

          <View style={styles.form}>
            <View style={styles.templateSection}>
              <Text style={styles.sectionLabel}>
                Template {templateEmoji}
              </Text>
              <TemplateSelector
                value={input.template}
                onChange={(next) => updateField('template', next)}
              />
            </View>

            <InputField
              label="Product Name"
              placeholder="VD: Serum duong da Vitamin C"
              value={input.productName}
              onChangeText={(value) => updateField('productName', value)}
            />

            <InputField
              label="Price"
              placeholder="VD: 199.000 VND"
              value={input.price}
              onChangeText={(value) => updateField('price', value)}
            />

            <MultilineField
              label="USP"
              placeholder="VD: Sang da sau 7 ngay, thanh phan lanh tinh..."
              value={input.usp}
              onChangeText={(value) => updateField('usp', value)}
            />

            <PrimaryButton
              title={loading ? 'Generating...' : 'Generate Caption'}
              onPress={async () => {
                const result = await generate();
                if (!result) return;

                const id = `${Date.now()}_${Math.random().toString(16).slice(2)}`;
                await addHistoryItem({
                  id,
                  createdAt: Date.now(),
                  template: input.template,
                  input: {
                    productName: input.productName.trim(),
                    price: input.price.trim(),
                    usp: input.usp.trim(),
                  },
                  output: result,
                });
                showToast('Saved to history.');
              }}
              loading={loading}
              disabled={!isFormValid}
            />
          </View>

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          {output ? (
            <View style={styles.outputs}>
              <View style={styles.copyAllWrap}>
                <PrimaryButton title="Copy All" onPress={() => void copyAll()} />
              </View>

              <OutputCard
                title="Short caption"
                content={output.shortCaption}
                onCopy={() =>
                  void copyText(output.shortCaption, 'Copied short caption.')
                }
                copyLabel="Copy Short"
              />
              <OutputCard
                title="Long caption"
                content={output.longCaption}
                onCopy={() => void copyText(output.longCaption, 'Copied long caption.')}
                copyLabel="Copy Long"
              />
              <OutputCard
                title="TikTok video script"
                content={output.tiktokVideoScript}
                onCopy={() =>
                  void copyText(
                    output.tiktokVideoScript,
                    'Copied TikTok script.'
                  )
                }
                copyLabel="Copy Script"
              />
            </View>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>

      {toast ? (
        <View style={styles.toastWrap}>
          <ToastBanner text={toast} />
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.lg,
  },
  header: {
    gap: spacing.xs,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  form: {
    gap: spacing.md,
  },
  templateSection: { gap: spacing.sm },
  sectionLabel: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '800',
  },
  errorText: {
    color: colors.danger,
    fontSize: 14,
    fontWeight: '600',
  },
  outputs: { gap: spacing.md },
  copyAllWrap: { marginBottom: spacing.sm },
  toastWrap: { position: 'absolute', left: spacing.lg, right: spacing.lg, bottom: spacing.lg },
});

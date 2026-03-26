import AsyncStorage from '@react-native-async-storage/async-storage';
import { HistoryItem } from '../types';

const STORAGE_KEY = 'AI_SALES_GENERATOR_HISTORY_V1';
const MAX_ITEMS = 50;

function safeParseJson<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function getHistory(): Promise<HistoryItem[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  const parsed = safeParseJson<HistoryItem[]>(raw);
  if (!parsed || !Array.isArray(parsed)) return [];
  return parsed;
}

export async function addHistoryItem(item: HistoryItem): Promise<void> {
  const history = await getHistory();
  const next = [item, ...history].slice(0, MAX_ITEMS);
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
}

export async function clearHistory(): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify([]));
}


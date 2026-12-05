import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useReceiptStore } from '@/stores/receiptStore';
import { useTemplateStore } from '@/stores/templateStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { useProductStore } from '@/stores/productStore';
import { Colors } from '@/constants/theme';

export default function RootLayout() {
  const loadReceipts = useReceiptStore((s) => s.loadReceipts);
  const loadTemplates = useTemplateStore((s) => s.loadTemplates);
  const loadSettings = useSettingsStore((s) => s.loadSettings);
  const loadProducts = useProductStore((s) => s.loadProducts);

  useEffect(() => {
    loadSettings();
    loadTemplates();
    loadReceipts();
    loadProducts();
  }, [loadReceipts, loadTemplates, loadSettings, loadProducts]);

  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: Colors.surface },
          headerTintColor: Colors.textPrimary,
          headerShadowVisible: false,
          contentStyle: { backgroundColor: Colors.background },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="builder"
          options={{ title: 'Create Receipt', presentation: 'modal' }}
        />
        <Stack.Screen
          name="preview"
          options={{ title: 'Receipt Preview' }}
        />
      </Stack>
    </>
  );
}

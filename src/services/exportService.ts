import { RefObject } from 'react';
import { View } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import * as MediaLibrary from 'expo-media-library';

export type ExportFormat = 'png' | 'jpg';

export async function captureReceiptImage(
  viewRef: RefObject<any>,
  format: ExportFormat = 'png'
): Promise<string> {
  if (!viewRef.current) {
    throw new Error('Receipt preview is not ready to capture.');
  }

  const uri = await captureRef(viewRef, {
    format,
    quality: 1.0,
    result: 'tmpfile',
  });

  return uri;
}

export async function saveReceiptToGallery(
  viewRef: RefObject<any>,
  format: ExportFormat = 'png'
): Promise<string> {
  const { status } = await MediaLibrary.requestPermissionsAsync(true);
  if (status !== 'granted') {
    throw new Error('Media library permission is required to save the receipt.');
  }

  const uri = await captureReceiptImage(viewRef, format);
  await MediaLibrary.createAssetAsync(uri);
  return uri;
}

export async function shareReceiptImage(
  viewRef: RefObject<any>,
  format: ExportFormat = 'png'
): Promise<void> {
  const isAvailable = await Sharing.isAvailableAsync();
  if (!isAvailable) {
    throw new Error('Sharing is not available on this device.');
  }

  const uri = await captureReceiptImage(viewRef, format);
  await Sharing.shareAsync(uri, {
    mimeType: format === 'png' ? 'image/png' : 'image/jpeg',
    dialogTitle: 'Share Receipt',
  });
}

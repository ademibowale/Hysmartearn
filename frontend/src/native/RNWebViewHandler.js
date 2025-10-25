// RNWebViewHandler.js - React Native WebView helper (placeholder)
import { Platform } from 'react-native';

/*
Usage (React Native):
import { WebView } from 'react-native-webview';
import { onWebViewMessage } from './native/RNWebViewHandler';

<WebView source={{ uri: openUrl }} onMessage={onWebViewMessage} />
*/

export function onWebViewMessage(event) {
  try {
    const data = JSON.parse(event.nativeEvent.data || '{}');
    // Expected message: { hse_task_session, status, proof, sig }
    if (data && data.hse_task_session && data.status === 'completed') {
      // Call backend callback to finalize
      fetch('https://your-backend.example.com/api/tasks/callback?hse_task_session=' + encodeURIComponent(data.hse_task_session) + '&proof=' + encodeURIComponent(JSON.stringify(data.proof || {})) + '&sig=' + encodeURIComponent(data.sig || ''), { method: 'GET' });
    }
  } catch (e) { console.warn('webview msg parse failed', e); }
}

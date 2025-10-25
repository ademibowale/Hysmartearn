/**
 * MuxUploadNative.js - React Native implementation using react-native-fs
 *
 * Requires: npm install react-native-fs
 *
 * Usage:
 *   import MuxUploadNative from '../native/MuxUploadNative';
 *   const result = await MuxUploadNative.uploadFileToMux(localFilePath, task);
 *
 * localFilePath example for Android: 'file:///storage/emulated/0/Download/video.mp4'
 * iOS: the file URI returned by ImagePicker or document picker.
 */

import RNFS from 'react-native-fs';

async function uploadFileToMux(localFilePath, task) {
  // 1) Request upload URL from backend
  const res = await fetch(global.BACKEND_URL ? (global.BACKEND_URL + '/api/video/mux/create') : '/api/video/mux/create', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ taskId: task.id, partner: task.partner || 'unknown', userAddress: task.userAddress || '' })
  });
  const j = await res.json();
  if (!j.success) throw new Error(j.error || 'create failed');
  if (j.demo) {
    return { success:true, demo:true, sessionId:j.sessionId };
  }
  const uploadUrl = j.upload_url || (j.asset && j.asset.url);
  if (!uploadUrl) throw new Error('No upload URL returned by server');

  // 2) Prepare upload - use RNFS.uploadFiles to PUT the file to uploadUrl
  // RNFS.uploadFiles options: [{ name, filename, filepath, filetype }] and options { toUrl, method, headers }
  const uploadBegin = (response) => {
    // console.log('UPLOAD STARTED', response);
  };
  const uploadProgress = (response) => {
    // response.totalBytesSent, response.totalBytesExpectedToSend
    // console.log('UPLOAD PROGRESS', response);
  };

  const filePath = localFilePath.replace('file://', ''); // RNFS prefers without scheme for Android sometimes
  const files = [
    {
      name: 'file',
      filename: filePath.split('/').pop(),
      filepath: filePath,
      filetype: 'video/mp4'
    }
  ];

  const options = {
    toUrl: uploadUrl,
    files,
    method: 'PUT',
    headers: {
      'Content-Type': 'video/mp4'
    },
    begin: uploadBegin,
    progress: uploadProgress
  };

  try {
    const result = await RNFS.uploadFiles(options).promise;
    // result.statusCode, result.headers
    if (result.statusCode >= 200 && result.statusCode < 300) {
      return { success:true, sessionId: j.sessionId, asset: j.asset };
    } else {
      throw new Error('Upload failed with status ' + result.statusCode);
    }
  } catch (err) {
    throw new Error('Upload failed: ' + (err.message || err));
  }
}

export default { uploadFileToMux };

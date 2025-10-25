Simple React frontend that fetches /api/user/dashboard to render the user savings UI.
Run backend and serve frontend with a static server or use react-scripts start.


# React Native Mux Upload Notes

This project includes a native upload helper using `react-native-fs`.
Install dependency in your React Native app:

```bash
npm install react-native-fs
npx pod-install ios
```

Usage example (in RN component):

```js
import MuxUploadNative from './src/native/MuxUploadNative';
const res = await MuxUploadNative.uploadFileToMux(fileUri, task);
```

Ensure you provide `global.BACKEND_URL` or the correct absolute backend URL in RN env.

// src/firebase/config.ts

// This file exports the raw Firebase config object.
// It should NOT be used to directly initialize Firebase services.
// Instead, use the `initializeFirebase` function from `@/firebase`
// which handles singleton initialization and service getters.

import firebaseAppletConfig from '../../firebase-applet-config.json';

export const firebaseConfig = firebaseAppletConfig;

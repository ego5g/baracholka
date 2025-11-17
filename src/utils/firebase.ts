import { initializeApp, getApps, getApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';
import { getStorage } from 'firebase/storage';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyB-QCCiDFIV_dStVmbeBI3421U1laVLD_k",
  authDomain: "baracholka-58779589-bdd25.firebaseapp.com",
  projectId: "baracholka-58779589-bdd25",
  storageBucket: "baracholka-58779589-bdd25.appspot.com",
  messagingSenderId: "751805215450",
  appId: "1:751805215450:web:455a68286a343c2f63ebe3",
  databaseURL: "https://baracholka-58779589-bdd25-default-rtdb.europe-west1.firebasedatabase.app"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const database = getDatabase(app);
const storage = getStorage(app);
const auth = getAuth(app);

export { app, database, storage, auth };

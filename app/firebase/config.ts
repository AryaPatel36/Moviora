import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
    apiKey: "AIzaSyC6045Ws8_ozsqGvHPMHcZxWCUZn_gOUsI",
    authDomain: "moviora-a591e.firebaseapp.com",
    projectId: "moviora-a591e",
    storageBucket: "moviora-a591e.firebasestorage.app",
    messagingSenderId: "503341416346",
    appId: "1:503341416346:web:c035c850a0e66a7b5a4423",
    measurementId: "G-F72XNYNC9C"
};

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);

export { auth };
export const db = getFirestore(app);
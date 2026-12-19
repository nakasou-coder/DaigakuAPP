import { initializeApp } from 'firebase/app';
import { GoogleAuthProvider, getAuth } from 'firebase/auth';
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from 'firebase/firestore';

// Firebase の Web 設定値（公開前提の値です。データはセキュリティルールで守ります）
const firebaseConfig = {
  apiKey: 'AIzaSyCLPP79BwogIV-rqtwtsIFSAtqJTiPVbTg',
  authDomain: 'daigaku-a454f.firebaseapp.com',
  projectId: 'daigaku-a454f',
  storageBucket: 'daigaku-a454f.firebasestorage.app',
  messagingSenderId: '280207379610',
  appId: '1:280207379610:web:a29034fc9fc2bd164ee323',
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// オフラインでも使えるよう、端末内にキャッシュを持つ
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
});

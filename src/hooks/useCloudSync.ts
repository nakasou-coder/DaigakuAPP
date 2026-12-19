import { useEffect, useRef, useState } from 'react';
import { User, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { doc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db, googleProvider } from '../firebase';

export type CloudStatus = 'signedOut' | 'syncing' | 'synced' | 'error';

export interface CloudState {
  userEmail: string | null;
  status: CloudStatus;
  error: string | null;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
}

function message(e: unknown): string {
  const code = (e as { code?: string } | null)?.code;
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return '';
  if (code === 'auth/unauthorized-domain') return 'このサイトのドメインが Firebase の承認済みドメインに登録されていません。';
  if (code === 'permission-denied') return 'クラウドへのアクセスが拒否されました（セキュリティルールを確認してください）。';
  return e instanceof Error ? e.message : '同期でエラーが発生しました。';
}

/**
 * ログイン中は、アプリ全体のデータを Firestore の users/{uid} に1件のJSONとして保存し、
 * 他の端末の変更も受け取る（後から保存した内容が優先されます）。
 */
export function useCloudSync<T>(state: T, applyRemote: (remote: unknown) => void): CloudState {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<CloudStatus>('signedOut');
  const [error, setError] = useState<string | null>(null);

  const stateRef = useRef(state);
  stateRef.current = state;
  const applyRef = useRef(applyRemote);
  applyRef.current = applyRemote;
  const lastJson = useRef('');
  const loaded = useRef(false);

  useEffect(() => {
    return onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (!u) setStatus('signedOut');
    });
  }, []);

  // クラウド側の変更を受け取る
  useEffect(() => {
    if (!user) return;
    loaded.current = false;
    lastJson.current = '';
    setStatus('syncing');
    setError(null);
    const ref = doc(db, 'users', user.uid);
    const fail = (e: unknown) => {
      setStatus('error');
      setError(message(e));
    };
    return onSnapshot(
      ref,
      (snap) => {
        if (snap.metadata.hasPendingWrites) return;
        if (!snap.exists()) {
          // 初回ログイン: この端末のデータをクラウドへ保存する
          const json = JSON.stringify(stateRef.current);
          lastJson.current = json;
          loaded.current = true;
          setDoc(ref, { json, updatedAt: serverTimestamp() }).catch(fail);
          setStatus('synced');
          return;
        }
        const json = String(snap.data().json ?? '');
        if (json && json !== lastJson.current) {
          lastJson.current = json;
          try {
            applyRef.current(JSON.parse(json));
          } catch {
            // 壊れたデータは無視する
          }
        }
        loaded.current = true;
        setStatus('synced');
      },
      fail
    );
  }, [user]);

  // この端末での変更をクラウドへ保存する
  useEffect(() => {
    if (!user || !loaded.current) return;
    const json = JSON.stringify(state);
    if (json === lastJson.current) return;
    const timer = window.setTimeout(() => {
      lastJson.current = json;
      setDoc(doc(db, 'users', user.uid), { json, updatedAt: serverTimestamp() }).catch((e) => {
        setStatus('error');
        setError(message(e));
      });
    }, 700);
    return () => window.clearTimeout(timer);
  }, [state, user, status]);

  return {
    userEmail: user?.email ?? null,
    status,
    error,
    signIn: async () => {
      setError(null);
      try {
        await signInWithPopup(auth, googleProvider);
      } catch (e) {
        const m = message(e);
        if (m) setError(m);
      }
    },
    signOut: async () => {
      await signOut(auth);
    },
  };
}

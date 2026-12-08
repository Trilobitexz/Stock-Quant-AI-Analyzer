import { useState, useEffect } from 'react';
import { auth, db, googleProvider } from '../lib/firebase';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { doc, getDoc, setDoc, onSnapshot, serverTimestamp, collection, query, where, updateDoc, deleteDoc } from 'firebase/firestore';

export interface PriceAlert {
  id: string;
  userId: string;
  symbol: string;
  targetPrice: number;
  condition: 'above' | 'below';
  isActive: boolean;
  createdAt: any;
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthLoading(false);
      if (u) {
        const userRef = doc(db, "users", u.uid);
        void getDoc(userRef).then(async (snap) => {
          if (!snap.exists()) await setDoc(userRef, { email: u.email || "" });
        }).catch((error) => console.error("Firebase profile setup failed", error));
      }
    });
    return unsub;
  }, []);

  const login = () => signInWithPopup(auth, googleProvider);
  const logout = () => signOut(auth);

  return { user, authLoading, login, logout };
}

export function useCloudWatchlist(user: User | null, initialTW: string[], initialUS: string[]) {
  const [cloudTW, setCloudTW] = useState<string[]>(initialTW);
  const [cloudUS, setCloudUS] = useState<string[]>(initialUS);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setCloudTW(initialTW);
      setCloudUS(initialUS);
      return;
    }
    
    setSyncError(null);
    const ref = doc(db, 'watchlists', user.uid);
    const unsub = onSnapshot(ref, (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        if (data) {
           if (data.symbolsTW && Array.isArray(data.symbolsTW)) setCloudTW(data.symbolsTW);
           else if (data.symbols && Array.isArray(data.symbols)) setCloudTW(data.symbols); // fallback for schema migration
           if (data.symbolsUS && Array.isArray(data.symbolsUS)) setCloudUS(data.symbolsUS);
        }
      } else {
        setDoc(ref, { 
          userId: user.uid, 
          symbolsTW: initialTW,
          symbolsUS: initialUS,
          symbols: initialTW,
          updatedAt: serverTimestamp() 
        }).catch(err => console.error("Initial watchlist creation failed", err));
      }
    }, (error) => {
      setSyncError("無法讀取雲端自選股；請確認 Firestore Rules 與 Firebase 登入設定。");
      console.error("Firebase watchlist listener failed", error);
    });

    return unsub;
  }, [user]);

  const updateCloudWatchlist = async (tw: string[], us: string[]) => {
    if (!user) return;
    setSyncError(null);
    setIsSyncing(true);
    try {
      const ref = doc(db, 'watchlists', user.uid);
      await setDoc(ref, {
        userId: user.uid,
        symbolsTW: tw,
        symbolsUS: us,
        symbols: tw, // maintain schema compatibility
        updatedAt: serverTimestamp()
      }, { merge: true });
    } catch (error: any) {
      setSyncError("雲端自選股同步失敗；本機清單仍可使用。");
      console.error("Firebase watchlist sync failed", error);
    } finally {
      setIsSyncing(false);
    }
  };

  return { cloudTW, cloudUS, updateCloudWatchlist, isSyncing, syncError };
}

export function usePriceAlerts(user: User | null) {
  const [alerts, setAlerts] = useState<PriceAlert[]>([]);
  
  useEffect(() => {
    if (!user) {
      setAlerts([]);
      return;
    }
    
    const alertsRef = collection(db, 'priceAlerts');
    const q = query(alertsRef, where('userId', '==', user.uid));
    
    const unsub = onSnapshot(q, (snap) => {
      const loadedAlerts: PriceAlert[] = [];
      snap.forEach(docSnap => {
        loadedAlerts.push({ id: docSnap.id, ...docSnap.data() } as PriceAlert);
      });
      setAlerts(loadedAlerts);
    }, (error) => {
      console.error(JSON.stringify({ error: error.message, operationType: "list", path: "priceAlerts", authInfo: { userId: user.uid }}));
    });
    
    return unsub;
  }, [user]);

  const addAlert = async (symbol: string, targetPrice: number, condition: 'above' | 'below') => {
    if (!user) return;
    const newDocRef = doc(collection(db, 'priceAlerts'));
    try {
      await setDoc(newDocRef, {
        userId: user.uid,
        symbol,
        targetPrice,
        condition,
        isActive: true,
        createdAt: serverTimestamp()
      });
    } catch (err: any) {
      console.error(JSON.stringify({ error: err.message, operationType: "create", path: "priceAlerts", authInfo: { userId: user.uid }}));
    }
  };

  const setAlertActive = async (alertId: string, isActive: boolean) => {
    if (!user) return;
    const alertRef = doc(db, 'priceAlerts', alertId);
    try {
      await updateDoc(alertRef, { isActive });
    } catch (err: any) {
      console.error(JSON.stringify({ error: err.message, operationType: "update", path: `priceAlerts/${alertId}`, authInfo: { userId: user.uid }}));
    }
  };
  
  const deleteAlert = async (alertId: string) => {
    if (!user) return;
    const alertRef = doc(db, 'priceAlerts', alertId);
    try {
      await deleteDoc(alertRef);
    } catch (err: any) {
      console.error(JSON.stringify({ error: err.message, operationType: "delete", path: `priceAlerts/${alertId}`, authInfo: { userId: user.uid }}));
    }
  };

  return { alerts, addAlert, setAlertActive, deleteAlert };
}





export {initializeApp} from 'firebase/app';
export {initializeAuth,indexedDBLocalPersistence,browserLocalPersistence,browserSessionPersistence,inMemoryPersistence,setPersistence,signInWithEmailAndPassword,createUserWithEmailAndPassword,signOut,connectAuthEmulator,sendPasswordResetEmail} from 'firebase/auth';
export {getFirestore,doc,getDoc,getDocs,setDoc,deleteDoc,collection,query,where,writeBatch,runTransaction,updateDoc,deleteField,Bytes,serverTimestamp,Timestamp,connectFirestoreEmulator} from 'firebase/firestore/lite';

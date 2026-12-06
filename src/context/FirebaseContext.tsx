import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  OperationType,
  auth,
  db,
  emailToInviteId,
  googleProvider,
  handleFirestoreError,
  testConnection,
} from '@/src/lib/firebase';
import {
  ROLE_PERMISSION_MAP,
  SUPER_ADMIN_EMAIL,
  StaffInvite,
  StaffRole,
  StaffUser,
} from '@/src/types/domain';

interface FirebaseContextValue {
  firebaseUser: User | null;
  staffProfile: StaffUser | null;
  authReady: boolean;
  isAuthorizedStaff: boolean;
  connectionOk: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  hasRole: (roles: StaffRole[]) => boolean;
  hasPermission: (perm: string) => boolean;
}

const FirebaseContext = createContext<FirebaseContextValue | undefined>(undefined);

export const FirebaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [staffProfile, setStaffProfile] = useState<StaffUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [connectionOk, setConnectionOk] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    testConnection().then(setConnectionOk);

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      setAuthError(null);

      if (!user) {
        setStaffProfile(null);
        setAuthReady(true);
        return;
      }

      if (!user.email || !user.emailVerified) {
        setStaffProfile(null);
        setAuthError('A verified Google account email is required for internal team access.');
        setAuthReady(true);
        return;
      }

      const userPath = `users/${user.uid}`;
      try {
        const userRef = doc(db, 'users', user.uid);
        const userSnap = await getDoc(userRef);

        if (userSnap.exists()) {
          const existing = userSnap.data() as StaffUser;
          if (existing.status !== 'Active') {
            setStaffProfile(null);
            setAuthError('Your internal team account is currently suspended. Contact the Super Admin.');
            setAuthReady(true);
            return;
          }
          await updateDoc(userRef, {
            lastLogin: serverTimestamp(),
            name: (user.displayName || existing.name || 'Team Member').slice(0, 120),
          });
          setStaffProfile(existing);
          setAuthReady(true);
          return;
        }

        // Check if bootstrapped Super Admin
        if (user.email.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase()) {
          const newProfile: StaffUser = {
            uid: user.uid,
            name: (user.displayName || 'Super Admin').slice(0, 120),
            email: user.email.slice(0, 160),
            role: 'Super Admin',
            permissions: ROLE_PERMISSION_MAP['Super Admin'],
            status: 'Active',
            createdAt: serverTimestamp(),
            lastLogin: serverTimestamp(),
          };
          await setDoc(userRef, newProfile);
          setStaffProfile(newProfile);
          setAuthReady(true);
          return;
        }

        // Check if pre-invited by Admin
        const inviteId = emailToInviteId(user.email);
        const inviteRef = doc(db, 'staff_invites', inviteId);
        const inviteSnap = await getDoc(inviteRef);
        if (inviteSnap.exists()) {
          const invite = inviteSnap.data() as StaffInvite;
          const invitedProfile: StaffUser = {
            uid: user.uid,
            name: (user.displayName || invite.name || 'Team Member').slice(0, 120),
            email: user.email.slice(0, 160),
            role: invite.role,
            permissions:
              invite.permissions?.length > 0
                ? invite.permissions.slice(0, 16)
                : ROLE_PERMISSION_MAP[invite.role],
            status: 'Active',
            createdAt: serverTimestamp(),
            lastLogin: serverTimestamp(),
          };
          await setDoc(userRef, invitedProfile);
          setStaffProfile(invitedProfile);
          setAuthReady(true);
          return;
        }

        // Signed-in Google user is not an authorized internal team member
        setStaffProfile(null);
        setAuthError(
          'Access restricted: Only authorized One Bridge Solution team members can access the internal portal.'
        );
      } catch (err) {
        console.error('Staff authorization check error:', err);
        setStaffProfile(null);
        if (err instanceof Error && err.message.includes('Missing or insufficient permissions')) {
          setAuthError(
            'Your account is not yet authorized in the One Bridge Solution team directory. Ask your Super Admin to invite your Google email.'
          );
        } else {
          handleFirestoreError(err, OperationType.GET, userPath);
        }
      } finally {
        setAuthReady(true);
      }
    });

    return () => unsubscribe();
  }, []);

  const signInWithGoogle = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google sign-in was cancelled or failed.');
    }
  };

  const logout = async () => {
    setAuthError(null);
    await signOut(auth);
    setStaffProfile(null);
  };

  const value = useMemo<FirebaseContextValue>(() => {
    const isAuthorizedStaff = Boolean(staffProfile && staffProfile.status === 'Active');

    const hasRole = (roles: StaffRole[]) =>
      Boolean(staffProfile && staffProfile.status === 'Active' && roles.includes(staffProfile.role));

    const hasPermission = (perm: string) =>
      Boolean(
        staffProfile &&
          staffProfile.status === 'Active' &&
          (staffProfile.role === 'Super Admin' || staffProfile.permissions.includes(perm))
      );

    return {
      firebaseUser,
      staffProfile,
      authReady,
      isAuthorizedStaff,
      connectionOk,
      authError,
      signInWithGoogle,
      logout,
      hasRole,
      hasPermission,
    };
  }, [firebaseUser, staffProfile, authReady, connectionOk, authError]);

  return <FirebaseContext.Provider value={value}>{children}</FirebaseContext.Provider>;
};

export function useFirebase(): FirebaseContextValue {
  const ctx = useContext(FirebaseContext);
  if (!ctx) {
    throw new Error('useFirebase must be used inside FirebaseProvider');
  }
  return ctx;
}

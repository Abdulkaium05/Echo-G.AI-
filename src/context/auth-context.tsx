// src/context/auth-context.tsx
'use client';

import React, { createContext, useState, useEffect, useContext, ReactNode, useCallback } from 'react';
import { 
  onAuthStateChanged, 
  signOut, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  sendEmailVerification,
  sendPasswordResetEmail,
  reload,
  type User 
} from 'firebase/auth';
import { doc, setDoc, serverTimestamp, Timestamp, updateDoc, deleteField } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import type { BadgeType } from '@/app/(app)/layout';
import { getUserProfile, updateUserProfile as updateUserInFirestore, sendWelcomeMessage } from '@/services/firestore';
import { initializeFirebase } from '@/firebase'; // Corrected import
import type { FirebaseApp } from 'firebase/app';
import type { Auth } from 'firebase/auth';
import type { Firestore } from 'firebase/firestore';
import type { FirebaseStorage } from 'firebase/storage';
import type { UserProfile } from '@/types/user';

const { firebaseApp, auth: firebaseAuth, firestore: firebaseFirestore, storage: firebaseStorage } = initializeFirebase();

const USER_PROFILE_CACHE_KEY = 'echo_user_profile_cache';

export interface GiftInfo {
  gifterProfile: UserProfile | null;
  giftedBadge: BadgeType | null;
}

export interface PointsGiftInfo {
  gifterProfile: UserProfile | null;
  giftedPointsAmount: number | null;
}

interface AuthContextProps {
  user: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  isUserProfileLoading: boolean;
  giftInfo: GiftInfo;
  setGiftInfo: React.Dispatch<React.SetStateAction<GiftInfo>>;
  pointsGiftInfo: PointsGiftInfo;
  setPointsGiftInfo: React.Dispatch<React.SetStateAction<PointsGiftInfo>>;
  login: (email: string, pass: string) => Promise<{ success: boolean; message: string }>;
  signup: (email: string, pass: string) => Promise<{ success: boolean; message: string; user: User | null, userProfile: UserProfile | null }>;
  logout: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<{ success: boolean; message: string }>;
  sendVerificationEmail: () => Promise<void>;
  reloadUser: () => Promise<User | null>;
  updateUserProfile: (data: Partial<UserProfile>) => Promise<void>;
  auth: Auth;
  firestore: Firestore;
  storage: FirebaseStorage;
}

export const AuthContext = createContext<AuthContextProps | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isUserProfileLoading, setIsUserProfileLoading] = useState(true);
  const [giftInfo, setGiftInfo] = useState<GiftInfo>({ gifterProfile: null, giftedBadge: null });
  const [pointsGiftInfo, setPointsGiftInfo] = useState<PointsGiftInfo>({ gifterProfile: null, giftedPointsAmount: null });

  const { toast } = useToast();
  
  const readCachedProfile = useCallback((): UserProfile | null => {
    try {
      const cachedProfile = localStorage.getItem(USER_PROFILE_CACHE_KEY);
      if (cachedProfile) {
        return JSON.parse(cachedProfile) as UserProfile;
      }
    } catch (e) {
      console.error("Failed to load user profile from cache", e);
    }
    return null;
  }, []);

  const writeCachedProfile = useCallback((profile: UserProfile | null) => {
    try {
      if (!profile) {
        localStorage.removeItem(USER_PROFILE_CACHE_KEY);
        return;
      }
      const serializableProfile = JSON.parse(JSON.stringify({
        ...profile,
        lastSeen: profile.lastSeen?.seconds,
        createdAt: profile.createdAt?.seconds,
      }));
      localStorage.setItem(USER_PROFILE_CACHE_KEY, JSON.stringify(serializableProfile));
    } catch (e) {
      console.error("Failed to cache user profile", e);
    }
  }, []);

  // Hydrate cached user profile immediately on mount for instant UI rendering
  useEffect(() => {
    const cached = readCachedProfile();
    if (cached) {
      setUserProfile(cached);
    }
  }, [readCachedProfile]);

  const updateUserProfile = useCallback(
    async (data: Partial<UserProfile>) => {
      const currentUser = firebaseAuth.currentUser;
      if (!currentUser?.uid) {
        throw new Error("User not authenticated.");
      }
      await updateUserInFirestore(currentUser.uid, data);

      setUserProfile((prev) => {
        if (!prev) return null;
        const updated = { ...prev, ...data };
        writeCachedProfile(updated);
        return updated;
      });
    },
    [writeCachedProfile]
  );

  const processLogin = useCallback(async (firebaseUser: User) => {
    try {
        const profile = await getUserProfile(firebaseUser.uid);
        if (!profile) {
            console.error('User profile missing for UID:', firebaseUser.uid);
            setUserProfile(null);
            writeCachedProfile(null);
            return;
        }

        let updatedProfileData: Partial<UserProfile> = {};
        let needsServerUpdate = false;

        let localProfile = { ...profile };

        // VIP Expiry check
        if (localProfile.isVIP && localProfile.vipExpiryTimestamp && localProfile.vipExpiryTimestamp < Date.now()) {
            updatedProfileData = {
                ...updatedProfileData,
                isVIP: false,
                vipPack: deleteField() as any,
                vipExpiryTimestamp: deleteField() as any,
            };
            needsServerUpdate = true;
        }

        // Fetch gift sender profiles in parallel instead of sequentially
        const needsBadgeGifter = Boolean(localProfile.hasNewGift && localProfile.giftedByUid && localProfile.lastGiftedBadge);
        const needsPointsGifter = Boolean(localProfile.hasNewPointsGift && localProfile.pointsGifterUid && localProfile.lastGiftedPointsAmount);

        const [badgeGifterProfile, pointsGifterProfile] = await Promise.all([
          needsBadgeGifter ? getUserProfile(localProfile.giftedByUid!) : Promise.resolve(null),
          needsPointsGifter ? getUserProfile(localProfile.pointsGifterUid!) : Promise.resolve(null),
        ]);

        if (needsBadgeGifter) {
          if (badgeGifterProfile) {
            setGiftInfo({ gifterProfile: badgeGifterProfile, giftedBadge: localProfile.lastGiftedBadge! });
          }
          updatedProfileData = {
              ...updatedProfileData,
              hasNewGift: false,
              giftedByUid: deleteField() as any,
              lastGiftedBadge: deleteField() as any
          };
          needsServerUpdate = true;
        }

        if (needsPointsGifter) {
            if (pointsGifterProfile) {
              setPointsGiftInfo({ gifterProfile: pointsGifterProfile, giftedPointsAmount: localProfile.lastGiftedPointsAmount! });
            }
            updatedProfileData = {
                ...updatedProfileData,
                hasNewPointsGift: false,
                pointsGifterUid: deleteField() as any,
                lastGiftedPointsAmount: deleteField() as any
            };
            needsServerUpdate = true;
        }

        // Badge expiry
        if (localProfile.badgeExpiry) {
            const now = Date.now();
            const expiryMap = { ...localProfile.badgeExpiry };
            let expiryChanged = false;
            for (const key in expiryMap) {
                const type = key as BadgeType;
                const expiry = expiryMap[type];
                if (expiry && expiry < now) { // Only check if expiry is a number
                    delete expiryMap[type];
                    const stateKey = 'is' + type.replace(/_([a-z])/g, (_, g) => g.toUpperCase()).replace(/^\w/, c => c.toUpperCase());
                    (updatedProfileData as Record<string, any>)[stateKey] = false;
                    expiryChanged = true;
                }
            }
            if (expiryChanged) {
              updatedProfileData.badgeExpiry = expiryMap;
              needsServerUpdate = true;
            }
        }

        localProfile = { ...localProfile, ...updatedProfileData, lastSeen: Timestamp.now() };
        setUserProfile(localProfile);
        writeCachedProfile(localProfile);

        // Fire-and-forget server cleanup so UI isn't blocked on writes
        if (needsServerUpdate) {
            updateUserInFirestore(firebaseUser.uid, updatedProfileData).catch((err) => {
                console.error("Failed to sync post-login profile updates:", err);
            });
        }

    } catch (error) {
        console.error("Error during login processing:", error);
        // Only clear profile if we have no cached fallback matching this user
        setUserProfile((prev) => {
          if (prev && prev.uid === firebaseUser.uid) {
            return prev;
          }
          writeCachedProfile(null);
          return null;
        });
    }
  }, [readCachedProfile, writeCachedProfile, setGiftInfo, setPointsGiftInfo]);

  useEffect(() => {
    if (!firebaseAuth) {
      console.error("AuthProvider: Firebase is not configured.");
      setLoading(false);
      setIsUserProfileLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(firebaseAuth, (firebaseUser) => {
      setUser(firebaseUser);
      // Auth state is now known — unblock startup immediately
      setLoading(false);

      if (firebaseUser) {
        const cached = readCachedProfile();
        if (cached && cached.uid === firebaseUser.uid) {
          setUserProfile(cached);
          setIsUserProfileLoading(false);
        } else {
          setIsUserProfileLoading(true);
        }
        // Sync latest profile in the background without delaying navigation
        processLogin(firebaseUser).finally(() => {
          setIsUserProfileLoading(false);
        });
      } else {
        setUserProfile(null);
        writeCachedProfile(null);
        setIsUserProfileLoading(false);
      }
    });

    return () => unsubscribe();
  }, [processLogin, readCachedProfile, writeCachedProfile]);

  const login = async (email: string, pass: string): Promise<{ success: boolean; message: string }> => {
    if (!firebaseAuth) return { success: false, message: "Firebase not configured." };
    setLoading(true);
    setIsUserProfileLoading(true);
    try {
      await signInWithEmailAndPassword(firebaseAuth, email, pass);
      // onAuthStateChanged handles the rest
      return { success: true, message: 'Login successful!' };
    } catch (err: any) {
      console.error('AuthProvider login error:', err);
      setLoading(false);
      setIsUserProfileLoading(false);
      return { success: false, message: err.message || 'Login failed' };
    }
  };

  const signup = async (email: string, pass: string): Promise<{ success: boolean; message: string; user: User | null; userProfile: UserProfile | null }> => {
    if (!firebaseAuth) return { success: false, message: "Firebase not configured.", user: null, userProfile: null };
    setLoading(true);
    setIsUserProfileLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(firebaseAuth, email, pass);
      const newUser = userCredential.user;
      
      await sendEmailVerification(newUser);

      const username = email.split('@')[0].replace(/[^a-zA-Z0-9]/g, '').substring(0, 15) || 'newuser';
      
      const profile: UserProfile = {
        uid: newUser.uid,
        displayUid: Math.floor(10000000 + Math.random() * 90000000).toString(),
        name: username,
        email,
        avatarUrl: 'default-avatar',
        points: 0,
        starGems: 0,
        isVIP: false,
        isVerified: false,
        isCreator: false,
        isMemeCreator: false,
        isBetaTester: false,
        createdAt: serverTimestamp() as Timestamp,
        lastSeen: serverTimestamp() as Timestamp,
        blockedUsers: [],
        badgeOrder: [],
        badgeExpiry: {},
        chatColorPreferences: {},
        hasCompletedOnboarding: false,
      };
      
      await setDoc(doc(firebaseFirestore, 'users', newUser.uid), profile);
      await sendWelcomeMessage(newUser.uid);

      setUser(newUser);
      setUserProfile(profile);

      return { success: true, message: 'Signup complete! Check your email for verification.', user: newUser, userProfile: profile };
      
    } catch (err: any) {
      console.error('AuthProvider signup error:', err);
      return { success: false, message: err.message || 'Signup failed', user: null, userProfile: null };
    } finally {
      setIsUserProfileLoading(false);
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    if (user && firebaseAuth) {
      await updateUserInFirestore(user.uid, { lastSeen: serverTimestamp() as Timestamp });
      await signOut(firebaseAuth);
    }
    // onAuthStateChanged will handle setting user/profile to null
  };
  
  const sendPasswordReset = async (email: string): Promise<{ success: boolean; message: string }> => {
    if (!firebaseAuth) return { success: false, message: "Firebase not configured." };
    try {
      await sendPasswordResetEmail(firebaseAuth, email);
      return { success: true, message: `Password reset email sent to ${email}.` };
    } catch (error: any) {
      console.error('AuthProvider password reset error:', error);
      return { success: false, message: error.message || 'Failed to send password reset email.' };
    }
  };

  const sendVerificationEmail = async (): Promise<void> => {
    const currentUser = firebaseAuth.currentUser;
    if (!currentUser) throw new Error("Not logged in.");
    if (currentUser.emailVerified) throw new Error("Email is already verified.");
    await sendEmailVerification(currentUser);
  };

  const reloadUser = async (): Promise<User | null> => {
    const currentUser = firebaseAuth.currentUser;
    if (!currentUser) return null;
    
    await reload(currentUser);
    const refreshedUser = firebaseAuth.currentUser;
    
    if (refreshedUser) {
      setUser(refreshedUser);
    }
    return refreshedUser;
  };

  const value: AuthContextProps = {
    user,
    userProfile,
    loading,
    isUserProfileLoading,
    giftInfo,
    setGiftInfo,
    pointsGiftInfo,
    setPointsGiftInfo,
    login,
    signup,
    logout,
    sendPasswordReset,
    sendVerificationEmail,
    reloadUser,
    updateUserProfile,
    auth: firebaseAuth,
    firestore: firebaseFirestore,
    storage: firebaseStorage,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
};

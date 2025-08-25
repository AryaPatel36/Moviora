'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { auth, db } from '../firebase/config'; 
import { onAuthStateChanged, signOut, User, updatePassword } from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';

interface UserProfile {
  fullName: string;
  quote: string;
}

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  logout: () => Promise<void>;
  updateProfile: (profileData: Partial<UserProfile>) => Promise<void>;
  updateUserPassword: (newPassword: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  userProfile: null,
  loading: true,
  logout: async () => {},
  updateProfile: async () => {},
  updateUserPassword: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchUserProfile = async (uid: string) => {
    try {
      const userDocRef = doc(db, 'users', uid);
      const docSnapshot = await getDoc(userDocRef);

      if (docSnapshot.exists()) {
        setUserProfile(docSnapshot.data() as UserProfile);
      } else {
        const defaultProfile: UserProfile = {
          fullName: 'Movie Enthusiast',
          quote: 'Enjoying every frame of life!',
        };

        await setDoc(userDocRef, defaultProfile);
        setUserProfile(defaultProfile);
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);

      if (currentUser) {
        await fetchUserProfile(currentUser.uid);
      } else {
        setUserProfile(null);
      }

      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const logout = async () => {
    try {
      await signOut(auth);
      setUser(null);
      setUserProfile(null);
    } catch (error) {
      console.error('Error during logout:', error);
      throw error;
    }
  };

  const updateProfile = async (profileData: Partial<UserProfile>) => {
    if (!user) {
      throw new Error('No user is logged in.');
    }
  
    try {
      const userDocRef = doc(db, 'users', user.uid);
  
      const docSnapshot = await getDoc(userDocRef);
      if (!docSnapshot.exists()) {
        await setDoc(userDocRef, { fullName: '', quote: '', ...profileData });
      } else {
        const updateData: { [key: string]: string } = {};
        if (profileData.fullName !== undefined) updateData.fullName = profileData.fullName;
        if (profileData.quote !== undefined) updateData.quote = profileData.quote;
  
        await updateDoc(userDocRef, updateData);
      }
  
      setUserProfile((prevProfile) => ({ ...prevProfile, ...profileData } as UserProfile));
    } catch (error) {
      console.error('Error updating user profile:', error);
      throw new Error('Failed to update profile! Try again later.');
    }
  };
  

  const updateUserPassword = async (newPassword: string) => {
    if (!user) {
      throw new Error('No user is logged in.');
    }

    try {
      await updatePassword(user, newPassword);
    } catch (error) {
      console.error('Error updating password:', error);
      throw error;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        userProfile,
        loading,
        logout,
        updateProfile,
        updateUserPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

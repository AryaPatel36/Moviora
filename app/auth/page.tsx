'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Eye, EyeOff, Facebook } from 'lucide-react';
import Link from 'next/link';
import { auth, db } from '../firebase/config';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  FacebookAuthProvider,
  updateProfile,
} from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      delayChildren: 0.3,
      staggerChildren: 0.2,
    },
  },
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      type: 'spring',
      stiffness: 100,
    },
  },
};

const switchVariants = {
  hidden: { opacity: 0, y: 50 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 30,
    },
  },
  exit: {
    opacity: 0,
    y: -50,
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 30,
    },
  },
};

export default function Auth() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const router = useRouter();

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      if (isSignUp) {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);

        if (name) {
          await updateProfile(userCredential.user, { displayName: name });

          const userDocRef = doc(db, 'users', userCredential.user.uid);
          await setDoc(userDocRef, {
            fullName: name,
            quote: 'Enjoying every frame of life!',
          });
        }

        console.log('User signed up:', userCredential.user);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
        console.log('User signed in');
      }

      router.push('/dashboard'); 
    } catch (error) {
      console.error('Error during authentication:', error);
      setError('Authentication failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }

  async function signInWithGoogle() {
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);

      if (result.user) {
        const userDocRef = doc(db, 'users', result.user.uid);
        await setDoc(userDocRef, {
          fullName: result.user.displayName || 'Google User',
          quote: 'Enjoying every frame of life!',
        }, { merge: true });
      }

      console.log('Google Sign-in successful:', result.user);
      router.push('/dashboard');
    } catch (error) {
      console.error('Google sign-in error:', error);
      setError('Google sign-in failed. Please try again.');
    }
  }

  async function signInWithFacebook() {
    const provider = new FacebookAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);

      if (result.user) {
        const userDocRef = doc(db, 'users', result.user.uid);
        await setDoc(userDocRef, {
          fullName: result.user.displayName || 'Facebook User',
          quote: 'Enjoying every frame of life!',
        }, { merge: true });
      }

      console.log('Facebook Sign-in successful:', result.user);
      router.push('/dashboard');
    } catch (error) {
      console.error('Facebook sign-in error:', error);
      setError('Facebook sign-in failed. Please try again.');
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-900 dark:to-gray-800 text-gray-900 dark:text-white transition-colors duration-300">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="w-full max-w-3xl px-4 sm:px-6 lg:px-8"
      >
        <motion.div
          variants={itemVariants}
          className="bg-white dark:bg-gray-800 bg-opacity-50 dark:bg-opacity-50 p-8 sm:p-12 rounded-xl backdrop-blur-sm shadow-2xl"
        >
          <motion.h1
            variants={itemVariants}
            className="text-5xl font-bold mb-12 text-center text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-pink-500"
          >
            Welcome to Moviora
          </motion.h1>

          <motion.div variants={itemVariants} className="flex justify-center mb-12">
            <div className="inline-flex justify-center bg-gray-700 p-1 rounded-full">
              <Button
                variant="ghost"
                className={`rounded-full px-6 py-2 text-sm transition-all duration-300 hover:scale-105 ${
                  !isSignUp ? 'bg-gradient-to-r from-red-500 to-pink-500 text-white' : 'text-gray-300'
                }`}
                onClick={() => setIsSignUp(false)}
              >
                Sign In
              </Button>
              <Button
                variant="ghost"
                className={`rounded-full px-6 py-2 text-sm transition-all duration-300 hover:scale-105 ${
                  isSignUp ? 'bg-gradient-to-r from-red-500 to-pink-500 text-white' : 'text-gray-300'
                }`}
                onClick={() => setIsSignUp(true)}
              >
                Sign Up
              </Button>
            </div>
          </motion.div>

          <AnimatePresence mode="wait">
            <motion.form
              key={isSignUp ? 'signup' : 'signin'}
              variants={switchVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              onSubmit={onSubmit}
              className="space-y-8"
            >
              <AnimatePresence>
                {isSignUp && (
                  <motion.div
                    variants={itemVariants}
                    initial="hidden"
                    animate="visible"
                    exit="hidden"
                    className="space-y-2"
                  >
                    <Label htmlFor="name" className="text-gray-900 dark:text-white text-lg">
                      Name
                    </Label>
                    <Input
                      id="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="John Doe"
                      required
                      className="bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 text-lg py-3"
                    />
                  </motion.div>
                )}
              </AnimatePresence>
              <motion.div variants={itemVariants} className="space-y-2">
                <Label htmlFor="email" className="text-gray-900 dark:text-white text-lg">
                  Email
                </Label>
                <Input
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  required
                  type="email"
                  className="bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 text-lg py-3"
                />
              </motion.div>
              <motion.div variants={itemVariants} className="space-y-2 relative">
                <Label htmlFor="password" className="text-gray-900 dark:text-white text-lg">
                  Password
                </Label>
                <Input
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  type={passwordVisible ? 'text' : 'password'}
                  className="bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 text-lg py-3"
                />
                <button
                  type="button"
                  onClick={() => setPasswordVisible((prev) => !prev)}
                  className="absolute right-3 top-11 transform -translate-y-1/2 text-gray-500 hover:text-red-500 focus:outline-none"
                >
                  {passwordVisible ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </motion.div>
              <motion.div variants={itemVariants}>
                <Button
                  className="w-full bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white text-lg py-6 rounded-full transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-opacity-50"
                  type="submit"
                  disabled={isLoading}
                >
                  {isLoading ? 'Processing...' : isSignUp ? 'Sign Up' : 'Sign In'}
                </Button>
              </motion.div>

              <motion.div variants={itemVariants} className="mt-8">
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-gray-600" />
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-gray-800 text-gray-400">Or continue with</span>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-4">
                  {/* Google Sign-In Button */}
                  <Button
                    onClick={signInWithGoogle}
                    variant="outline"
                    className="w-full bg-transparent border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700 hover:border-gray-400 dark:hover:border-gray-500 text-lg py-6 rounded-full transition-all duration-300"
                  >
                    <svg className="mr-2 h-5 w-5" viewBox="0 0 24 24">
                      <path
                        fill="currentColor"
                        d="M20.283 10.356h-8.327v3.451h4.792c-.446 2.193-2.313 3.453-4.792 3.453a5.27 5.27 0 0 1-5.279-5.28 5.27 5.27 0 0 1 5.279-5.279c1.259 0 2.397.447 3.29 1.178l2.6-2.599c-1.584-1.381-3.615-2.233-5.89-2.233a8.908 8.908 0 0 0-8.934 8.934 8.907 8.907 0 0 0 8.934 8.934c4.467 0 8.529-3.249 8.529-8.934 0-.528-.081-1.097-.202-1.625z"
                      />
                    </svg>
                    Google
                  </Button>

                  {/* Facebook Sign-In Button */}
                  <Button
                    onClick={signInWithFacebook}
                    variant="outline"
                    className="w-full bg-transparent border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700 hover:border-gray-400 dark:hover:border-gray-500 text-lg py-6 rounded-full transition-all duration-300"
                  >
                    <Facebook className="mr-2 h-5 w-5" />
                    Facebook
                  </Button>
                </div>
              </motion.div>
            </motion.form>
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </main>
  );
}

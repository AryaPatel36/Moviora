'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { User, Film, Edit2, Bookmark, Save, Star } from 'lucide-react';
import { doc, onSnapshot, updateDoc } from 'firebase/firestore';
import { updatePassword } from "firebase/auth";
import { db } from '@/app/firebase/config';
import { useAuth } from '@/app/contexts/AuthContext';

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
      type: "spring",
      stiffness: 100,
    },
  },
};

function StatCard({ icon, title, value }: { icon: React.ReactNode; title: string; value: string }) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
      <div className="flex items-center mb-2">
        <div className="rounded-full p-2 bg-gray-100 dark:bg-gray-700 mr-4">{icon}</div>
        <span className="text-gray-600 dark:text-gray-400">{title}</span>
      </div>
      <span className="text-3xl font-bold text-gray-900 dark:text-white">{value}</span>
    </div>
  );
}

export default function ProfilePage() {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [fullName, setFullName] = useState("");
  const [quote, setQuote] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [watchlistData, setWatchlistData] = useState<any[]>([]);
  const [topGenres, setTopGenres] = useState<{ genre: string; value: number }[]>([]);

  useEffect(() => {
    if (!user) return;

    const userDocRef = doc(db, 'users', user.uid);
    
    const unsubscribe = onSnapshot(userDocRef, (docSnapshot) => {
      if (docSnapshot.exists()) {
        const userData = docSnapshot.data();
        setFullName(userData.fullName || "Movie Maestro");
        setQuote(userData.quote || "Life is a reel adventure. Always rolling, always watching.");
      }
    });

    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    if (!user) return;

    const watchlistDocRef = doc(db, 'watchlists', user.uid);

    const unsubscribe = onSnapshot(watchlistDocRef, (docSnapshot) => {
      if (docSnapshot.exists()) {
        const watchlist = docSnapshot.data().movies || [];
        setWatchlistData(watchlist);
        calculateTopGenres(watchlist);
      } else {
        setWatchlistData([]);
        setTopGenres([]);
      }
    });

    return () => unsubscribe();
  }, [user]);

  const calculateTopGenres = (watchlist: any[]) => {
    const genreCount: { [key: string]: number } = {};

    watchlist.forEach((movie) => {
      movie.genres.forEach((genre: string) => {
        genreCount[genre] = (genreCount[genre] || 0) + 1;
      });
    });

    const totalMovies = watchlist.length;
    const sortedGenres = Object.entries(genreCount)
      .sort(([, a], [, b]) => b - a)
      .map(([genre, count]) => ({
        genre,
        value: Math.round((count / totalMovies) * 100),
      }))
      .slice(0, 3); 

    setTopGenres(sortedGenres);
  };

  const handleSave = async () => {
    if (!user) return;

    try {
      const userDocRef = doc(db, "users", user.uid);

      await updateDoc(userDocRef, {
        fullName,
        quote,
      });

      if (password && password === confirmPassword) {
        await updatePassword(user, password);
        alert("Profile updated successfully!");
      } else if (password && password !== confirmPassword) {
        alert("Passwords do not match!");
        return;
      }

      setIsEditing(false);
      setPassword("");
      setConfirmPassword("");
    } catch (error) {
      console.error("Error updating profile:", error);
      alert("Failed to update profile. Please try again.");
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-900 dark:to-gray-800 text-gray-900 dark:text-white transition-colors duration-300 py-16 px-4 sm:px-6 lg:px-8">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="max-w-7xl mx-auto"
      >
        <motion.div variants={itemVariants} className="mb-12 text-center">
          <h1 className="text-5xl font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-pink-500">
            Your Cinematic Journey
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300">
            Explore your movie-watching adventure and customize your experience
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <motion.div variants={itemVariants} className="lg:col-span-1">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 text-center">
              <Avatar className="w-32 h-32 mx-auto mb-4 border-4 border-red-500">
                <AvatarImage src="/placeholder.svg?height=128&width=128" alt="Movie Maestro" />
                <AvatarFallback>
                  <User className="w-16 h-16 text-gray-400" />
                </AvatarFallback>
              </Avatar>
              <h2 className="text-3xl mb-1">{fullName}</h2>
              <p className="text-lg text-gray-600 dark:text-gray-300">@moviemaestro</p>
              <p className="text-sm text-gray-600 dark:text-gray-400 italic mt-4">{quote}</p>
            </div>
          </motion.div>

          <motion.div variants={itemVariants} className="lg:col-span-2">
            <Tabs defaultValue="stats" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="stats">Stats</TabsTrigger>
                <TabsTrigger value="settings">Settings</TabsTrigger>
              </TabsList>
              <TabsContent value="stats" className="space-y-6 pt-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <StatCard title="Movies Watched" value={watchlistData.length.toString()} icon={<Film className="w-5 h-5 text-blue-500" />} />
                  <StatCard title="Watchlist" value={watchlistData.length.toString()} icon={<Bookmark className="w-5 h-5 text-purple-500" />} />
                  <StatCard title="Top Genre" value={topGenres.length > 0 ? topGenres[0].genre : 'N/A'} icon={<Star className="w-5 h-5 text-yellow-500" />} />
                </div>
                <div className="bg-gray-50 dark:bg-gray-700 p-6 rounded-lg shadow-md">
                  <h3 className="text-lg font-bold mb-4">Top Genres</h3>
                  <div className="space-y-4">
                    {topGenres.map((item) => (
                      <div key={item.genre} className="space-y-1">
                        <div className="flex justify-between">
                          <span className="text-sm">{item.genre}</span>
                          <span className="text-sm font-medium">{item.value}%</span>
                        </div>
                        <Progress value={item.value} className="h-1" />
                      </div>
                    ))}
                  </div>
                </div>
              </TabsContent>
              <TabsContent value="settings" className="space-y-4 pt-4">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="fullName">Full Name</Label>
                    <Input 
                      id="fullName" 
                      value={fullName} 
                      onChange={(e) => setFullName(e.target.value)}
                      disabled={!isEditing}
                    />
                  </div>
                  <div>
                    <Label htmlFor="quote">Your Quote</Label>
                    <Textarea 
                      id="quote" 
                      value={quote} 
                      onChange={(e) => setQuote(e.target.value)}
                      disabled={!isEditing}
                      className="resize-none"
                      rows={3}
                    />
                  </div>
                  {isEditing && (
                    <>
                      <div>
                        <Label htmlFor="newPassword">New Password</Label>
                        <Input 
                          id="newPassword" 
                          type="password" 
                          value={password} 
                          onChange={(e) => setPassword(e.target.value)}
                        />
                      </div>
                      <div>
                        <Label htmlFor="confirmPassword">Confirm New Password</Label>
                        <Input 
                          id="confirmPassword" 
                          type="password" 
                          value={confirmPassword} 
                          onChange={(e) => setConfirmPassword(e.target.value)}
                        />
                      </div>
                    </>
                  )}
                  <Button 
                    onClick={() => isEditing ? handleSave() : setIsEditing(true)}
                    className="w-full"
                  >
                    {isEditing ? (
                      <>
                        <Save className="w-4 h-4 mr-2" />
                        Save Changes
                      </>
                    ) : (
                      <>
                        <Edit2 className="w-4 h-4 mr-2" />
                        Edit Profile
                      </>
                    )}
                  </Button>
                </div>
              </TabsContent>
            </Tabs>
          </motion.div>
        </div>
      </motion.div>
    </main>
  );
}

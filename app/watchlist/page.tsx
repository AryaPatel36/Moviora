'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, Filter, Play, Plus, Star } from 'lucide-react';
import { MovieCard } from '@/components/movie-card';
import { doc, onSnapshot } from 'firebase/firestore';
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
      type: 'spring',
      stiffness: 100,
    },
  },
};



function StatCard({ title, value, icon }: { title: string; value: number | string; icon: React.ReactNode }) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
      <div className="flex items-center mb-2">
        {icon}
        <span className="ml-2 text-gray-600 dark:text-gray-400">{title}</span>
      </div>
      <span className="text-3xl font-bold text-gray-900 dark:text-white">{value}</span>
    </div>
  );
}

export default function Watchlist() {
  const { user } = useAuth();
  const [fullName, setFullName] = useState('Movie Lover'); 
  const [searchTerm, setSearchTerm] = useState('');
  const [watchlistData, setWatchlistData] = useState<any[]>([]);
  const [favoriteGenre, setFavoriteGenre] = useState<string>('N/A');

  useEffect(() => {
    if (!user) return;

    const userDocRef = doc(db, 'watchlists', user.uid);

    const unsubscribe = onSnapshot(userDocRef, (docSnapshot) => {
      if (docSnapshot.exists()) {
        const watchlist = docSnapshot.data().movies || [];
        setWatchlistData(watchlist);
        calculateFavoriteGenre(watchlist); 
      } else {
        setWatchlistData([]);
        setFavoriteGenre('N/A');
      }
    });

    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    if (!user) return;

    const userDocRef = doc(db, 'users', user.uid);

    const unsubscribe = onSnapshot(userDocRef, (docSnapshot) => {
      if (docSnapshot.exists()) {
        const userData = docSnapshot.data();
        setFullName(userData.fullName || 'Movie Lover'); 
      }
    });

    return () => unsubscribe();
  }, [user]);

  const shuffleArray = (array: any[]) => {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  };

  const filteredWatchlist = watchlistData.filter((movie) =>
    movie.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const calculateFavoriteGenre = (watchlist: any[]) => {
    const genreCount: { [key: string]: number } = {};

    watchlist.forEach((movie) => {
      movie.genres.forEach((genre: string) => {
        genreCount[genre] = (genreCount[genre] || 0) + 1;
      });
    });

    let maxGenre = 'N/A';
    let maxCount = 0;

    Object.entries(genreCount).forEach(([genre, count]) => {
      if (count > maxCount) {
        maxGenre = genre;
        maxCount = count;
      }
    });

    setFavoriteGenre(maxGenre);
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-start p-8 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-900 dark:to-gray-800 text-gray-900 dark:text-white transition-colors duration-300">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="w-full max-w-7xl"
      >
        <motion.div variants={itemVariants} className="mb-8">
          <h1 className="text-4xl font-bold mb-2 text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-pink-500">
            Welcome back, {fullName}!
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">
            Here's what's new in your movie world.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <StatCard title="Movies Watched" value={42} icon={<Play className="w-6 h-6" />} />
            <StatCard title="Watchlist" value={watchlistData.length} icon={<Plus className="w-6 h-6" />} />
            <StatCard title="Favorite Genre" value={favoriteGenre} icon={<Star className="w-6 h-6" />} />
          </div>
        </motion.div>

        {/* Search and Filter Section */}
        <motion.div variants={itemVariants} className="mb-8 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-grow">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="Search your watchlist..."
              className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700 rounded-full text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-red-500 focus:border-transparent"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button className="bg-red-500 hover:bg-red-600 text-white rounded-full">
            <Filter className="w-4 h-4 mr-2" />
            Filter
          </Button>
        </motion.div>

        {/* Watchlist Movies Section */}
        <motion.div
          variants={containerVariants}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
        >
          {filteredWatchlist.map((movie) => (
            <motion.div
              key={movie.title}
              variants={itemVariants}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <MovieCard
                {...movie}
                isInWatchlist={true}
                onRemove={(e: React.MouseEvent<HTMLButtonElement>) => e.stopPropagation()}
              />
            </motion.div>
          ))}
        </motion.div>

        {/* No Movies Found Message */}
        {filteredWatchlist.length === 0 && (
          <motion.div variants={itemVariants} className="text-center py-12">
            <p className="text-2xl font-semibold text-gray-600 dark:text-gray-300">
              No movies found in your watchlist.
            </p>
            <p className="text-gray-500 dark:text-gray-400 mt-2">
              Try adjusting your search or add some movies to your watchlist.
            </p>
          </motion.div>
        )}
      </motion.div>
    </main>
  );
}

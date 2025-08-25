'use client'

import { useState, useEffect } from 'react'
import { Star, Plus, Check, Trash2 } from 'lucide-react'
import { motion } from 'framer-motion'
import { Button } from "@/components/ui/button"
import { MovieModal } from './movie-modal'
import { doc, setDoc, updateDoc, arrayUnion, arrayRemove, getDoc } from 'firebase/firestore';
import { useAuth } from '@/app/contexts/AuthContext';
import { db } from '@/app/firebase/config';

interface MovieCardProps {
  title: string
  imageUrl: string
  rating: number
  description: string
  director: string
  releaseDate: string
  duration: string
  genres: string[]
  isInWatchlist?: boolean
  trailerUrl: string | null;
}

interface SimplifiedMovieCardProps {
  title: string;
  imageUrl: string;
  rating: number;
}

export function MovieCardHome({ title, imageUrl, rating }: SimplifiedMovieCardProps) {
  return (
    <>
      <motion.div
        className="bg-white dark:bg-gray-800 rounded-lg overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105 cursor-pointer"
        whileHover={{ y: -10 }}
        style={{ width: '300px', height: '450px' }} 
      >
        <div className="relative w-full h-full">
          <img 
            src={imageUrl} 
            alt={title} 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
            <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
            <div className="flex items-center justify-between">
              <div className="flex items-center bg-black bg-opacity-75 rounded-full px-2 py-1">
                <Star className="w-4 h-4 text-yellow-400 mr-1" />
                <span className="text-white text-sm">{rating.toFixed(1)}</span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </>
  );
}

export function MovieCard({
  title,
  imageUrl,
  rating,
  description,
  director,
  releaseDate,
  duration,
  genres,
  isInWatchlist = false,
  trailerUrl,
}: MovieCardProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [inWatchlist, setInWatchlist] = useState(isInWatchlist);
  const { user } = useAuth();

  useEffect(() => {
    const fetchWatchlistStatus = async () => {
      if (!user) return;

      try {
        const userDocRef = doc(db, 'watchlists', user.uid);
        const userDoc = await getDoc(userDocRef);

        if (userDoc.exists()) {
          const watchlist = userDoc.data().movies || [];
          const isMovieInWatchlist = watchlist.some((movie: MovieCardProps) => movie.title === title);
          setInWatchlist(isMovieInWatchlist);
        }
      } catch (error) {
        console.error('Error fetching watchlist status:', error);
      }
    };

    fetchWatchlistStatus();
  }, [title, user]);

  const handleButtonClick = async (e: React.MouseEvent, action: 'add' | 'remove') => {
    e.stopPropagation();

    if (!user) {
      console.error('User is not authenticated');
      return;
    }

    const userDocRef = doc(db, 'watchlists', user.uid);

    try {
      if (action === 'add') {
        await setDoc(
          userDocRef,
          { movies: arrayUnion({ title, imageUrl, rating, description, director, releaseDate, duration, genres, trailerUrl }) },
          { merge: true } 
        );
        setInWatchlist(true);
      } else if (action === 'remove') {
        await updateDoc(userDocRef, {
          movies: arrayRemove({ title, imageUrl, rating, description, director, releaseDate, duration, genres, trailerUrl }),
        });
        setInWatchlist(false); 
      }
    } catch (error) {
      console.error(`Error updating watchlist (${action}):`, error);
    }
  };

  return (
    <>
      <motion.div
        className="bg-white dark:bg-gray-800 rounded-lg overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105 cursor-pointer"
        whileHover={{ y: -8 }}
        onClick={() => setIsModalOpen(true)}
      >
        {/* Larger Cover Image */}
        <div className="relative w-full h-96">
          <img
            src={imageUrl}
            alt={title}
            className="absolute inset-0 w-full h-full object-cover rounded-t-lg"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
            <h3 className="text-xl font-semibold text-white mb-2">{title}</h3>
            <div className="flex items-center justify-between">
              <div className="flex items-center bg-black bg-opacity-75 rounded-full px-3 py-1">
                <Star className="w-5 h-5 text-yellow-400 mr-2" />
                <span className="text-white text-sm">{rating.toFixed(1)}</span>
              </div>
            </div>
          </div>
        </div>
        {/* Watchlist Actions */}
        <div className="p-6">
          {inWatchlist ? (
            <Button
              variant="outline"
              size="sm"
              className="text-red-500 hover:text-white hover:bg-red-500 transition-colors duration-300"
              onClick={(e) => handleButtonClick(e, 'remove')}
            >
              <Trash2 className="w-4 h-4 mr-2" /> Remove from Watchlist
            </Button>
          ) : (
            <Button
              size="sm"
              variant="secondary"
              className="w-full bg-red-500 hover:bg-red-600 text-white dark:text-white"
              onClick={(e) => handleButtonClick(e, 'add')}
            >
              <Plus className="w-4 h-4 mr-2" /> Add to Watchlist
            </Button>
          )}
        </div>
      </motion.div>

      {/* Movie Modal */}
      <MovieModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        movie={{
          title,
          imageUrl,
          rating,
          description,
          director,
          releaseDate,
          duration,
          genres,
          trailerUrl,
        }}
      />
    </>
  );
}
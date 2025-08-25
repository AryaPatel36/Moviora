'use client'

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      type: "spring",
      stiffness: 100
    }
  },
  hover: {
    scale: 1.05,
    transition: {
      type: "spring",
      stiffness: 400,
      damping: 10
    }
  }
};

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Button } from "@/components/ui/button"
import { Film, Star, Tv } from 'lucide-react'
import SplashScreen from '../components/splash-screen'
import { MovieCardHome } from '../components/movie-card'

const apiKey = process.env.NEXT_PUBLIC_TMDB_API_KEY;

// interface for a movie object from TMDB API
interface Movie {
  title: string;
  poster_path: string;
  vote_average: number;
  overview: string;
  release_date: string;
  genre_ids: number[];
}

// interface for transformed movie data
interface TransformedMovie {
  title: string;
  imageUrl: string;
  rating: number;
}

export default function Home() {
  const [showContent, setShowContent] = useState(false);
  const [movieData, setMovieData] = useState<TransformedMovie[]>([]);

  useEffect(() => {
    const timer = setTimeout(() => setShowContent(true), 2000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    async function fetchMovies() {
      try {
        const response = await fetch(
          `https://api.themoviedb.org/3/movie/popular?api_key=${process.env.NEXT_PUBLIC_TMDB_API_KEY}&language=en-US&page=1`
        );
        if (!response.ok) throw new Error('Failed to fetch movie data');
        const data = await response.json();

        // Select 4 random movies
        const randomMovies = selectRandomMovies(data.results, 4);

        const transformedMovies = randomMovies.map((movie: Movie) => ({
          title: movie.title,
          imageUrl: `https://image.tmdb.org/t/p/w500${movie.poster_path}`,
          rating: movie.vote_average,
        }));
        setMovieData(transformedMovies);
      } catch (error) {
        console.error('Error fetching movies:', error);
      }
    }

    fetchMovies();
  }, []);

  // Helper function to select N random movies
  function selectRandomMovies(movies: Movie[], count: number) {
    const shuffled = movies.sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
  }



  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        delayChildren: 0.3,
        staggerChildren: 0.2
      }
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-900 dark:to-gray-800 text-gray-900 dark:text-white transition-colors duration-300">
      <SplashScreen />
      {showContent && (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="w-full max-w-7xl px-4 sm:px-6 lg:px-8"
        >
          <motion.h1 
            className="text-5xl font-bold mb-6 text-center text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-pink-500 my-12"
          >
            Welcome to Moviora
          </motion.h1>
          <motion.p 
            className="text-xl mb-16 text-center max-w-2xl mx-auto"
          >
            Discover your next favorite movie with our AI-powered recommendations. 
            Personalized suggestions tailored just for you.
          </motion.p>
          <motion.div 
            variants={containerVariants}
            className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-24"
          >
            <FeatureCard icon={<Film className="w-8 h-8" />} title="Curated Selection">
              Hand-picked movies based on your preferences
            </FeatureCard>
            <FeatureCard icon={<Star className="w-8 h-8" />} title="Personalized Ratings">
              Ratings tailored to your unique taste in films
            </FeatureCard>
            <FeatureCard icon={<Tv className="w-8 h-8" />} title="Multi-Platform">
              Enjoy recommendations on any device, anytime
            </FeatureCard>
          </motion.div>
          
          <motion.section variants={itemVariants} whileHover="hover" className="w-full mb-24">
            <h2 className="text-3xl font-bold mb-6 text-center">Popular Movies</h2>
            <motion.div 
              variants={containerVariants}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8"
            >
              {movieData.map((movie, index) => (
                <motion.div
                  key={index}
                  variants={itemVariants}
                  whileHover="hover"
                >
                <MovieCardHome {...movie} />
                </motion.div>
              ))}
            </motion.div>
          </motion.section>

          <motion.div variants={itemVariants} whileHover="hover" className="flex flex-col items-center">
            <motion.h2
              className="text-3xl font-bold mb-6 text-center text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-pink-500"
            >
              Your Perfect Movie Awaits
            </motion.h2>
            <Button asChild size="lg" className="bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white text-lg px-8 py-6 rounded-full transition-all duration-300 ease-in-out transform hover:scale-105 mb-4">
              <Link href="/auth">Get Started</Link>
            </Button>
          </motion.div>
        </motion.div>
      )}
    </main>
  )
}

function FeatureCard({ icon, title, children }: { icon: React.ReactNode, title: string, children: React.ReactNode }) {
  return (
    <motion.div 
      variants={itemVariants}
      whileHover={{ scale: 1.05 }}
      className="bg-gray-200 dark:bg-gray-800 bg-opacity-50 dark:bg-opacity-50 p-8 rounded-xl text-center transition-all duration-300 ease-in-out hover:bg-opacity-70 dark:hover:bg-opacity-70 backdrop-blur-sm"
    >
      <div className="text-red-500 mb-6 flex justify-center">{icon}</div>
      <h2 className="text-2xl font-semibold mb-4">{title}</h2>
      <p className="text-gray-700 dark:text-gray-300">{children}</p>
    </motion.div>
  )
}


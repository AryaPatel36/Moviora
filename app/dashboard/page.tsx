'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Star, TrendingUp, Clock, Search, Play, Plus, Info } from 'lucide-react'
import { MovieCard } from '@/components/movie-card'
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card"
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '@/app/firebase/config';
import { useAuth } from '@/app/contexts/AuthContext';


interface Movie {
  id: number;
  title: string;
  poster_path: string;
  vote_average: number;
  overview: string;
  release_date: string;
  genre_ids: number[];
}

interface Genre {
  id: number;
  name: string;
}

interface TransformedMovie {
  id: number;
  title: string;
  imageUrl: string;
  rating: number;
  description: string;
  director: string;
  releaseDate: string;
  duration: string;
  genres: string[];
  trailerUrl: string | null; 
}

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
    y: 0, opacity: 1, transition: { type: 'spring', stiffness: 100 },
  },
};


const transformMovies = async (movies: Movie[], genreMapping: Record<number, string>) => {
  return await Promise.all(
    movies.map(async (movie: Movie) => {
      const detailsResponse = await fetch(
        `https://api.themoviedb.org/3/movie/${movie.id}?api_key=${process.env.NEXT_PUBLIC_TMDB_API_KEY}&language=en-US`
      );
      const details = await detailsResponse.json();

      const creditsResponse = await fetch(
        `https://api.themoviedb.org/3/movie/${movie.id}/credits?api_key=${process.env.NEXT_PUBLIC_TMDB_API_KEY}&language=en-US`
      );
      const credits = await creditsResponse.json();

      const videosResponse = await fetch(
        `https://api.themoviedb.org/3/movie/${movie.id}/videos?api_key=${process.env.NEXT_PUBLIC_TMDB_API_KEY}&language=en-US`
      );
      const videos = await videosResponse.json();

      console.log(`Videos for ${movie.title}:`, videos.results);

      const director = credits.crew.find((person: any) => person.job === "Director")?.name || "Unknown";

      const trailer = videos.results.find(
        (video: any) => video.type === "Trailer" && video.site === "YouTube"
      );

      return {
        id: movie.id,
        title: movie.title,
        imageUrl: `https://image.tmdb.org/t/p/w500${movie.poster_path}`,
        rating: movie.vote_average,
        description: movie.overview || "No description available.",
        director,
        releaseDate: details.release_date || "Unknown",
        duration: details.runtime ? `${details.runtime} min` : "N/A",
        genres: movie.genre_ids.map((id: number) => genreMapping[id] || "Unknown Genre"),
        trailerUrl: trailer ? `https://www.youtube.com/embed/${trailer.key}` : null,
      };
    })
  );
};



export default function Dashboard() {
  const { user } = useAuth();
  const [fullName, setFullName] = useState('Movie Lover'); 
  const [activeTab, setActiveTab] = useState<'recommended' | 'trending' | 'watchlist' | 'search'>('recommended');
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<TransformedMovie[]>([]);
  const [movieData, setMovieData] = useState<{
    recommended: TransformedMovie[];
    trending: TransformedMovie[];
    watchlist: TransformedMovie[];
  }>({
    recommended: [],
    trending: [],
    watchlist: [],
  });
  
  const [selectedMovie, setSelectedMovie] = useState<TransformedMovie | null>(null);

  const handleMovieClick = (movie: TransformedMovie) => {
    setSelectedMovie(movie);
  };

  const [isLoading, setIsLoading] = useState(true);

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

  useEffect(() => {
    async function fetchMoviesAndGenres() {
      try {
        const genreResponse = await fetch(
          `https://api.themoviedb.org/3/genre/movie/list?api_key=${process.env.NEXT_PUBLIC_TMDB_API_KEY}&language=en-US`
        );
        const genreData = await genreResponse.json();
        const genreMapping = genreData.genres.reduce(
          (acc: Record<number, string>, genre: Genre) => {
            acc[genre.id] = genre.name;
            return acc;
          },
          {}
        );

        const recommendedResponse = await fetch(
          `https://api.themoviedb.org/3/movie/top_rated?api_key=${process.env.NEXT_PUBLIC_TMDB_API_KEY}&language=en-US&page=1`
        );
        const recommendedData = await recommendedResponse.json();

        const trendingResponse = await fetch(
          `https://api.themoviedb.org/3/movie/popular?api_key=${process.env.NEXT_PUBLIC_TMDB_API_KEY}&language=en-US&page=1`
        );
        const trendingData = await trendingResponse.json();

        const [recommendedMovies, trendingMovies] = await Promise.all([
          transformMovies(recommendedData.results, genreMapping),
          transformMovies(trendingData.results, genreMapping),
        ]);

        setMovieData({
          recommended: shuffleArray(recommendedMovies),
          trending: shuffleArray(trendingMovies),
          watchlist: [], 
        });

        setIsLoading(false);
      } catch (error) {
        console.error('Error fetching movies or genres:', error);
        setIsLoading(false);
      }
    }

    fetchMoviesAndGenres();
  }, []);

  const handleSearch = async () => {
    if (!searchTerm.trim()) return;
    setIsLoading(true);

    try {
      const searchResponse = await fetch(
        `https://api.themoviedb.org/3/search/movie?api_key=${process.env.NEXT_PUBLIC_TMDB_API_KEY}&language=en-US&query=${encodeURIComponent(
          searchTerm
        )}&page=1&include_adult=false`
      );
      const searchData = await searchResponse.json();

      const genreResponse = await fetch(
        `https://api.themoviedb.org/3/genre/movie/list?api_key=${process.env.NEXT_PUBLIC_TMDB_API_KEY}&language=en-US`
      );
      const genreData = await genreResponse.json();
      const genreMapping = genreData.genres.reduce(
        (acc: Record<number, string>, genre: Genre) => {
          acc[genre.id] = genre.name;
          return acc;
        },
        {}
      );

      const transformedSearchResults = await transformMovies(searchData.results, genreMapping);

      setSearchResults(transformedSearchResults);
      setActiveTab('search');
      setIsLoading(false);
    } catch (error) {
      console.error('Error fetching search results:', error);
      setIsLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-start p-8 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-900 dark:to-gray-800 text-gray-900 dark:text-white transition-colors duration-300">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="w-full max-w-7xl"
      >
        <motion.div variants={itemVariants} className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold mb-2 text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-pink-500">
              Welcome back, {fullName}!
            </h1>
            <p className="text-xl text-gray-300">
              Here's what's new in your movie world.
            </p>
          </div>
          <UserProfile />
        </motion.div>
        
        {/* Search Bar */}
        <motion.div variants={itemVariants} className="mb-8">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="Search for movies..."
              className="w-full pl-10 pr-4 py-3 bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-700 rounded-full text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-red-500 focus:border-transparent"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Button onClick={handleSearch} className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-red-500 hover:bg-red-600 text-white px-4 py-2">
              Search
            </Button>
          </div>
        </motion.div>

        <motion.div variants={itemVariants} className="mb-8">
          <div className="flex space-x-4 overflow-x-auto pb-2">
            <TabButton icon={<Star className="w-4 h-4" />} label="Recommended" isActive={activeTab === 'recommended'} onClick={() => setActiveTab('recommended')} />
            <TabButton icon={<TrendingUp className="w-4 h-4" />} label="Trending" isActive={activeTab === 'trending'} onClick={() => setActiveTab('trending')} />
          </div>
        </motion.div>

        {/* Movie Cards */}
        <motion.div variants={containerVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <AnimatePresence mode="wait">
            {isLoading ? (
              <p className="text-center text-lg">Loading movies...</p>
            ) : activeTab === "search" ? (
              searchResults.length > 0 ? (
                searchResults.map((movie, index) => (
                  <motion.div
                    key={movie.title}
                    variants={itemVariants}
                    initial="hidden"
                    animate="visible"
                    exit="hidden"
                    transition={{ delay: index * 0.1 }}
                  >
                    <MovieCard {...movie} />
                  </motion.div>
                ))
              ) : (
                <p className="text-center text-lg">No results found for "{searchTerm}".</p>
              )
            ) : (
              movieData[activeTab].map((movie, index) => (
                <motion.div
                  key={movie.title}
                  variants={itemVariants}
                  initial="hidden"
                  animate="visible"
                  exit="hidden"
                  transition={{ delay: index * 0.1 }}
                >
                  <MovieCard {...movie} />
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </main>
  )
}

function TabButton({ icon, label, isActive, onClick }: { icon: React.ReactNode, label: string, isActive: boolean, onClick: () => void }) {
  return (
    <Button
      variant="ghost"
      className={`flex items-center space-x-2 px-4 py-2 rounded-full transition-all duration-300 ${
        isActive 
          ? 'bg-gradient-to-r from-red-500 to-pink-500 text-white' 
          : 'text-gray-400 hover:text-white hover:bg-gray-800'
      }`}
      onClick={onClick}
    >
      {icon}
      <span>{label}</span>
    </Button>
  )
}

function StatCard({ title, value, icon }: { title: string, value: number | string, icon: React.ReactNode }) {
  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">{title}</h3>
        <div className="p-2 bg-red-500 rounded-full">{icon}</div>
      </div>
      <p className="text-3xl font-bold">{value}</p>
    </div>
  )
}

function UserProfile() {
  return (
    <HoverCard>
      <HoverCardTrigger asChild>
        <Button variant="ghost" className="w-12 h-12 rounded-full p-0">
          <img src="/placeholder.svg?height=100&width=100" alt="User avatar" className="rounded-full" />
        </Button>
      </HoverCardTrigger>
      <HoverCardContent className="w-80">
        <div className="flex justify-between space-x-4">
          <div className="space-y-1">
            <h4 className="text-sm font-semibold">@moviebuff</h4>
            <p className="text-sm">
              Your movie journey awaits. Keep exploring!
            </p>
            <div className="flex items-center pt-2">
              <Info className="mr-2 h-4 w-4 opacity-70" />{" "}
              <span className="text-xs text-muted-foreground">
                Joined December 2021
              </span>
            </div>
          </div>
        </div>
      </HoverCardContent>
    </HoverCard>
  )
}


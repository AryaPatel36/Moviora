'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Star, Clock, Calendar, User, X } from 'lucide-react';

interface MovieModalProps {
  isOpen: boolean;
  onClose: () => void;
  movie: {
    title: string;
    imageUrl: string;
    rating: number;
    description: string;
    director: string;
    releaseDate: string;
    duration: string;
    genres: string[];
    trailerUrl: string | null;
  };
}


export function MovieModal({ isOpen, onClose, movie }: MovieModalProps) {
  if (!movie) return null;

  
  return (
    <AnimatePresence>
      {isOpen && (
        <Dialog open={isOpen} onOpenChange={onClose}>
          <DialogContent className="sm:max-w-[700px] bg-white dark:bg-gray-800 text-gray-900 dark:text-white p-0 overflow-hidden">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3 }}
              className="relative"
            >
              {/* Movie Trailer or Cover Art */}
              <div className="relative w-full aspect-[16/9] overflow-hidden">
                {movie.trailerUrl ? (
                  <iframe
                    src={movie.trailerUrl}
                    title={`${movie.title} Trailer`}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  ></iframe>
                ) : (
                  <>
                    <img
                      src={movie.imageUrl}
                      alt={movie.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />
                  </>
                )}
              </div>
  
              {/* Close Button */}
              <Button
                variant="ghost"
                className="absolute right-4 top-4 rounded-full p-2 bg-black bg-opacity-50 hover:bg-opacity-75 text-white"
                onClick={onClose}
              >
                <X className="h-6 w-6" />
              </Button>
  
              {/* Modal Content */}
              <div className="p-6">
                {/* Title, Rating, and Duration */}
                <div className="mb-4">
                  <h2 className="text-3xl font-bold mb-2">{movie.title}</h2>
                  <div className="flex items-center space-x-4">
                    <Badge variant="secondary" className="text-lg px-3 py-1">
                      <Star className="w-5 h-5 text-yellow-400 mr-1 inline" />
                      {movie.rating.toFixed(1)}
                    </Badge>
                    <span className="text-sm flex items-center">
                      <Clock className="w-4 h-4 mr-1 text-gray-300" />
                      {movie.duration}
                    </span>
                  </div>
                </div>
  
                {/* Movie Description */}
                <p className="text-lg mb-6">{movie.description}</p>
  
                {/* Movie Info Grid */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="flex items-center">
                    <User className="w-5 h-5 mr-2 text-gray-500 dark:text-gray-400" />
                    <span className="text-sm font-medium">Director: {movie.director}</span>
                  </div>
                  <div className="flex items-center">
                    <Calendar className="w-5 h-5 mr-2 text-gray-500 dark:text-gray-400" />
                    <span className="text-sm font-medium">Release Date: {movie.releaseDate}</span>
                  </div>
                </div>
  
                {/* Genres */}
                <div className="flex flex-wrap gap-2 mb-6">
                  {movie.genres.map((genre) => (
                    <Badge key={genre} variant="outline" className="text-sm px-3 py-1">
                      {genre}
                    </Badge>
                  ))}
                </div>
  
                {/* User Rating */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm font-medium">
                    <span>User Rating</span>
                    <span>{movie.rating.toFixed(1)} / 10</span>
                  </div>
                  <Progress value={movie.rating * 10} className="h-2" />
                </div>
              </div>
            </motion.div>
          </DialogContent>
        </Dialog>
      )}
    </AnimatePresence>
  );
}  
'use client'

import { motion } from 'framer-motion'
import { Button } from "@/components/ui/button"
import { Film, Star, Users } from 'lucide-react'
import Link from 'next/link'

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

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      type: "spring",
      stiffness: 100
    }
  }
}

export default function AboutUs() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-900 dark:to-gray-800 text-gray-900 dark:text-white transition-colors duration-300">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="w-full max-w-6xl px-4 sm:px-6 lg:px-8"
      >
        <motion.h1 
          variants={itemVariants}
          className="text-5xl font-bold mb-8 text-center text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-pink-500 my-12"
        >
          About Moviora
        </motion.h1>
        
        <motion.p variants={itemVariants} className="text-xl mb-16 text-center">
          Moviora is your personal gateway to cinematic discovery, powered by cutting-edge AI technology.
        </motion.p>

        <motion.div variants={containerVariants} className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-24">
          <FeatureCard icon={<Film className="w-8 h-8" />} title="Curated Selection">
            Our AI analyzes thousands of films to bring you personalized recommendations that match your unique taste.
          </FeatureCard>
          <FeatureCard icon={<Star className="w-8 h-8" />} title="Smart Ratings">
            We don't just show you popular movies; we show you movies you'll love, based on your viewing history and preferences.
          </FeatureCard>
          <FeatureCard icon={<Users className="w-8 h-8" />} title="Community Driven">
            Join a community of movie enthusiasts, share your thoughts, and discover hidden gems recommended by like-minded viewers.
          </FeatureCard>
        </motion.div>

        <motion.div variants={itemVariants} className="mb-24">
          <h2 className="text-3xl font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-pink-500">Our Mission</h2>
          <p className="text-lg mb-4">
            At Moviora, we believe that every movie lover deserves to find their next favorite film without endless scrolling or disappointing choices. Our mission is to connect you with movies that resonate with your personal taste, broaden your cinematic horizons, and ignite your passion for film.
          </p>
          <p className="text-lg">
            Whether you're a casual viewer or a dedicated cinephile, Moviora is here to enhance your movie-watching experience and help you discover the magic of cinema, one recommendation at a time.
          </p>
        </motion.div>

        <motion.div variants={itemVariants} className="mb-24">
          <h2 className="text-3xl font-bold mb-6 text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-pink-500">Meet Our Founder</h2>
          <div className="bg-gray-800 bg-opacity-50 p-12 rounded-xl backdrop-blur-sm flex flex-col md:flex-row items-center">
            <img 
              src="/placeholder.svg?height=200&width=200" 
              alt="Arya Patel" 
              className="w-48 h-48 rounded-full object-cover mb-6 md:mb-0 md:mr-8"
            />
            <div>
              <h3 className="text-2xl font-semibold mb-2">Arya Patel</h3>
              <p className="text-xl mb-2 text-gray-300">CEO & Founder</p>
              <p className="text-lg text-gray-300">
                Arya Patel, a visionary in AI and a passionate cinephile, founded Moviora with the dream of revolutionizing how people discover and enjoy movies. With a background in computer science and years of experience in the film industry, Arya leads Moviora's mission to connect every viewer with their perfect cinematic match.
              </p>
            </div>
          </div>
        </motion.div>

        <motion.div variants={itemVariants} className="text-center">
          <Button asChild size="lg" className="bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white text-lg px-8 py-6 rounded-full transition-all duration-300 ease-in-out transform hover:scale-105">
            <Link href="/auth">Start Exploring</Link>
          </Button>
        </motion.div>
      </motion.div>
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


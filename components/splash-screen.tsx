'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const logoVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      duration: 2,
      ease: "easeInOut",
    },
  },
}

const pathVariants = {
  hidden: { pathLength: 0 },
  visible: {
    pathLength: 1,
    transition: {
      duration: 2,
      ease: "easeInOut",
    },
  },
}

const textVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 1,
      ease: "easeOut",
      delay: 2,
    },
  },
}

export default function SplashScreen() {
  const [isVisible, setIsVisible] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(false), 3500)
    return () => clearTimeout(timer)
  }, [])

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="fixed inset-0 flex items-center justify-center bg-gradient-to-br from-gray-900 to-gray-800 z-50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex flex-col items-center">
            <div className="w-48 h-48 mb-4">
              <motion.svg
                viewBox="0 0 100 100"
                className="w-full h-full"
                xmlns="http://www.w3.org/2000/svg"
                variants={logoVariants}
                initial="hidden"
                animate="visible"
              >
                <defs>
                  <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#FF0080" />
                    <stop offset="100%" stopColor="#FF4D4D" />
                  </linearGradient>
                </defs>
                <motion.path
                  d="M50 10 A40 40 0 0 1 90 50 A40 40 0 0 1 50 90 A40 40 0 0 1 10 50 A40 40 0 0 1 50 10 Z"
                  fill="none"
                  stroke="url(#gradient)"
                  strokeWidth="4"
                  strokeLinecap="round"
                  variants={pathVariants}
                />
                <motion.path
                  d="M30 30 L70 30 L70 70 L30 70 Z"
                  fill="none"
                  stroke="url(#gradient)"
                  strokeWidth="4"
                  strokeLinecap="round"
                  variants={pathVariants}
                />
                <motion.circle cx="50" cy="50" r="5" fill="url(#gradient)" variants={logoVariants} />
                <motion.rect x="35" y="20" width="5" height="10" fill="url(#gradient)" variants={logoVariants} />
                <motion.rect x="60" y="20" width="5" height="10" fill="url(#gradient)" variants={logoVariants} />
                <motion.rect x="35" y="70" width="5" height="10" fill="url(#gradient)" variants={logoVariants} />
                <motion.rect x="60" y="70" width="5" height="10" fill="url(#gradient)" variants={logoVariants} />
              </motion.svg>
            </div>
            <motion.div
              variants={textVariants}
              initial="hidden"
              animate="visible"
            >
              <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-pink-500">
                Moviora
              </h1>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}


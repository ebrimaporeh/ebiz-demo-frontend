import { Outlet } from '@tanstack/react-router'
import { motion } from 'framer-motion'

export default function PublicLayout() {
  return (
    <div className="min-h-screen bg-bg-base flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-lg"
      >
        <div className="text-center mb-8">
          <h1 className="font-heading text-3xl text-accent">GAMBIH</h1>
          <p className="text-xs text-muted mt-1 tracking-wider uppercase">
            Internal Data Platform
          </p>
        </div>
        <Outlet />
      </motion.div>
    </div>
  )
}

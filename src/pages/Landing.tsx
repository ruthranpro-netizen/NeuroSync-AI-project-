import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Brain, ArrowRight, Zap, Eye, LogIn, UserPlus } from 'lucide-react'
import AuthModal from '../components/AuthModal'

export default function Landing() {
  const navigate = useNavigate()
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false)
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login')

  const features = [
    {
      icon: Eye,
      title: 'Real-time Detection',
      description: 'Monitor your cognitive state instantly through webcam and microphone',
    },
    {
      icon: Zap,
      title: 'Smart Predictions',
      description: 'AI predicts fatigue and focus drops before they happen',
    },
    {
      icon: Brain,
      title: 'Smart Interventions',
      description: 'Get personalized suggestions to maintain optimal performance',
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-900 to-slate-950 text-white overflow-hidden">
      {/* Top Navigation Bar - Always show Login/Register */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="fixed top-0 right-0 z-50 p-6 flex gap-3"
      >
        {/* Login Button */}
        <motion.button
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            setAuthMode('login')
            setIsAuthModalOpen(true)
          }}
          className="flex items-center gap-2 px-6 py-3 rounded-xl border-2 border-blue-400 text-blue-300 hover:text-blue-200 hover:border-blue-300 hover:bg-blue-500/10 transition-all duration-300 font-semibold text-sm backdrop-blur-sm"
        >
          <LogIn className="w-4 h-4" />
          Login
        </motion.button>

        {/* Register Button */}
        <motion.button
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            setAuthMode('register')
            setIsAuthModalOpen(true)
          }}
          className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-purple-500 text-white font-semibold text-sm hover:shadow-2xl hover:shadow-blue-500/50 transition-all duration-300 backdrop-blur-sm border border-transparent hover:border-purple-300"
        >
          <UserPlus className="w-4 h-4" />
          Register
        </motion.button>
      </motion.div>

      {/* Animated background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
          className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500/20 rounded-full blur-3xl"
        />
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
          className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl"
        />
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center space-y-6 mb-12"
        >
          <div className="flex justify-center mb-6">
            <motion.div
              whileHover={{ scale: 1.1 }}
              className="p-4 bg-gradient-to-br from-blue-500 to-purple-500 rounded-2xl animate-glow"
            >
              <Brain className="w-12 h-12 text-white" />
            </motion.div>
          </div>

          <h1 className="text-5xl md:text-7xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            NeuroSync AI
          </h1>

          <p className="text-xl md:text-2xl text-slate-300 max-w-2xl">
            Real-time Cognitive State Detection & Predictive Analytics
          </p>

          <p className="text-slate-400 max-w-xl text-lg">
            Detect, analyze, and predict your cognitive states in real-time. Get smart interventions to maintain peak performance.
          </p>
        </motion.div>

        {/* CTA Button */}
        <motion.button
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate('/dashboard')}
          className="mb-20 px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg font-bold text-lg flex items-center gap-2 hover-lift shadow-lg shadow-blue-500/50"
        >
          Start Monitoring <ArrowRight className="w-5 h-5" />
        </motion.button>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mb-12">
          {features.map((feature, index) => {
            const Icon = feature.icon
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + index * 0.2 }}
                className="glass rounded-xl p-6 backdrop-blur-sm border border-slate-700"
              >
                <motion.div
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  className="p-3 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-lg w-fit mb-4"
                >
                  <Icon className="w-6 h-6 text-blue-400" />
                </motion.div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-slate-400 text-sm">{feature.description}</p>
              </motion.div>
            )
          })}
        </div>
      </div>

      {/* Footer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        className="fixed bottom-6 right-6 text-slate-500 text-sm"
      >
        v1.0 Beta
      </motion.div>

      {/* Auth Modal */}
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} initialMode={authMode} />
    </div>
  )
}

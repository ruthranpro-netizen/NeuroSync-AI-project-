import { useState } from 'react'
import { Menu, Moon, Sun, Bell, User, LogOut } from 'lucide-react'
import { motion } from 'framer-motion'
import AuthModal from './AuthModal'
import { useAuth } from '../context/AuthContext'

interface NavbarProps {
  isDark: boolean
  toggleTheme: () => void
  toggleSidebar: () => void
}

export default function Navbar({ isDark, toggleTheme, toggleSidebar }: NavbarProps) {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false)
  const [showUserMenu, setShowUserMenu] = useState(false)
  const { user, logout } = useAuth()

  return (
    <>
      <nav className="h-16 bg-gradient-to-r from-white to-slate-50 dark:from-slate-900 dark:to-slate-800 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between px-6 sticky top-0 z-40">
      {/* Left */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={toggleSidebar}
        className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors"
      >
        <Menu className="w-5 h-5 text-slate-700 dark:text-slate-300" />
      </motion.button>

      {/* Center */}
      <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">NeuroSync AI</h2>

      {/* Right */}
      <div className="flex items-center gap-4">
        {/* Notifications */}
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors relative"
        >
          <Bell className="w-5 h-5 text-slate-700 dark:text-slate-300" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
        </motion.button>

        {/* Theme Toggle */}
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          onClick={toggleTheme}
          className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors"
        >
          {isDark ? (
            <Sun className="w-5 h-5 text-slate-700 dark:text-slate-300" />
          ) : (
            <Moon className="w-5 h-5 text-slate-700 dark:text-slate-300" />
          )}
        </motion.button>

        {/* User Profile */}
        <div className="relative">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors relative"
          >
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
              <User className="w-4 h-4 text-white" />
            </div>
          </motion.button>

          {/* User Menu Dropdown */}
          {(user || true) && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: showUserMenu ? 1 : 0, y: showUserMenu ? 0 : -10 }}
              transition={{ duration: 0.2 }}
              className={`absolute right-0 mt-2 w-48 bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 overflow-hidden ${
                showUserMenu ? 'pointer-events-auto' : 'pointer-events-none'
              }`}
            >
              {user ? (
                <>
                  <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-700">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{user.name}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-400">{user.email}</p>
                  </div>
                  <button
                    onClick={() => {
                      logout()
                      setShowUserMenu(false)
                    }}
                    className="w-full text-left px-4 py-2 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 flex items-center gap-2 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => {
                      setIsAuthModalOpen(true)
                      setShowUserMenu(false)
                    }}
                    className="w-full text-left px-4 py-2 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-medium transition-colors"
                  >
                    Sign In / Sign Up
                  </button>
                </>
              )}
            </motion.div>
          )}
        </div>
      </div>
    </nav>

      {/* Auth Modal */}
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </>
  )
}

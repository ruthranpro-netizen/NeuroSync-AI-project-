import { Link, useLocation } from 'react-router-dom'
import { BarChart3, Activity, TrendingUp, Bell, Settings, Brain, Camera } from 'lucide-react'
import { motion } from 'framer-motion'

export default function Sidebar() {
  const location = useLocation()

  const menuItems = [
    { path: '/dashboard', icon: BarChart3, label: 'Dashboard' },
    { path: '/monitor', icon: Activity, label: 'Live Monitor' },
    { path: '/collect-dataset', icon: Camera, label: 'Collect Data' },
    { path: '/analytics', icon: TrendingUp, label: 'Analytics' },
    { path: '/alerts', icon: Bell, label: 'Alerts' },
    { path: '/settings', icon: Settings, label: 'Settings' },
  ]

  return (
    <div className="w-64 bg-gradient-to-b from-slate-900 to-slate-950 border-r border-slate-700 flex flex-col p-6 overflow-y-auto">
      {/* Logo */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-3 mb-12"
      >
        <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg animate-glow">
          <Brain className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            NeuroSync
          </h1>
          <p className="text-xs text-slate-400">Cognitive Monitor</p>
        </div>
      </motion.div>

      {/* Navigation */}
      <nav className="space-y-2 flex-1">
        {menuItems.map((item, index) => {
          const Icon = item.icon
          const isActive = location.pathname === item.path
          return (
            <motion.div
              key={item.path}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Link
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300 group ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-500/30 to-purple-500/30 text-blue-300 border border-blue-400/30'
                    : 'text-slate-400 hover:text-slate-300 hover:bg-slate-800/50'
                }`}
              >
                <Icon className="w-5 h-5 transition-transform group-hover:scale-110" />
                <span className="font-medium text-sm">{item.label}</span>
              </Link>
            </motion.div>
          )
        })}
      </nav>

      {/* Footer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="border-t border-slate-700 pt-4 mt-4"
      >
        <p className="text-xs text-slate-500 text-center">
          NeuroSync AI v1.0
        </p>
      </motion.div>
    </div>
  )
}

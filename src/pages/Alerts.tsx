import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AlertCircle, CheckCircle, AlertTriangle, Info, X } from 'lucide-react'

export default function Alerts() {
  const defaultAlerts = [
    {
      id: 1,
      type: 'warning',
      icon: AlertTriangle,
      title: 'Focus Dropping',
      message: 'Your focus level is declining. Consider taking a 5-minute break.',
      timestamp: '2 minutes ago',
      dismissible: true,
    },
    {
      id: 2,
      type: 'alert',
      icon: AlertCircle,
      title: 'High Stress Detected',
      message: 'Stress levels elevated. Try deep breathing exercise (2-4-6 pattern).',
      timestamp: '15 minutes ago',
      dismissible: true,
    },
    {
      id: 3,
      type: 'success',
      icon: CheckCircle,
      title: 'Peak Focus Achieved',
      message: 'You reached 95% focus! Keep up the great work.',
      timestamp: '45 minutes ago',
      dismissible: true,
    },
    {
      id: 4,
      type: 'info',
      icon: Info,
      title: 'Daily Goal Met',
      message: 'Congratulations! You\'ve reached today\'s productivity target.',
      timestamp: '1 hour ago',
      dismissible: true,
    },
    {
      id: 5,
      type: 'warning',
      icon: AlertTriangle,
      title: 'Fatigue Warning',
      message: 'System predicts fatigue in 15 minutes. Suggested: Short walk or hydration.',
      timestamp: '3 hours ago',
      dismissible: true,
    },
  ]

  const [alerts, setAlerts] = useState(defaultAlerts)

  const dismissAlert = (id: number) => {
    setAlerts(alerts.filter((alert) => alert.id !== id))
  }

  const getAlertStyles = (type: string) => {
    switch (type) {
      case 'warning':
        return {
          bgColor: 'bg-yellow-500/10',
          borderColor: 'border-yellow-500/30',
          iconColor: 'text-yellow-400',
          titleColor: 'text-yellow-100',
        }
      case 'alert':
        return {
          bgColor: 'bg-red-500/10',
          borderColor: 'border-red-500/30',
          iconColor: 'text-red-400',
          titleColor: 'text-red-100',
        }
      case 'success':
        return {
          bgColor: 'bg-green-500/10',
          borderColor: 'border-green-500/30',
          iconColor: 'text-green-400',
          titleColor: 'text-green-100',
        }
      case 'info':
        return {
          bgColor: 'bg-blue-500/10',
          borderColor: 'border-blue-500/30',
          iconColor: 'text-blue-400',
          titleColor: 'text-blue-100',
        }
      default:
        return {
          bgColor: 'bg-slate-500/10',
          borderColor: 'border-slate-500/30',
          iconColor: 'text-slate-400',
          titleColor: 'text-slate-100',
        }
    }
  }

  const suggestedActions = [
    {
      title: '🎵 Focus Music',
      description: 'Play ambient focus music to improve concentration',
      action: 'Play',
    },
    {
      title: '🧘 Meditation',
      description: '5-minute guided meditation to reduce stress',
      action: 'Start',
    },
    {
      title: '💧 Hydration Reminder',
      description: 'Drink water to boost energy and focus',
      action: 'Remind Me',
    },
    {
      title: '🚶 Short Walk',
      description: 'Take a 5-minute walk to refresh your mind',
      action: 'Track',
    },
  ]

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-2"
      >
        <h1 className="text-3xl font-bold text-slate-100">Alerts & Suggestions</h1>
        <p className="text-slate-400">Real-time notifications and smart intervention recommendations</p>
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Active Alerts */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-xl font-semibold text-slate-100 mb-4">Active Alerts</h2>
          <AnimatePresence>
            {alerts.length > 0 ? (
              alerts.map((alert, index) => {
                const styles = getAlertStyles(alert.type)
                const Icon = alert.icon
                return (
                  <motion.div
                    key={alert.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ delay: index * 0.1 }}
                    className={`${styles.bgColor} border ${styles.borderColor} rounded-lg p-4 flex items-start justify-between hover-lift`}
                  >
                    <div className="flex gap-4 flex-1">
                      <Icon className={`w-5 h-5 ${styles.iconColor} mt-0.5 flex-shrink-0`} />
                      <div className="flex-1">
                        <h4 className={`font-semibold ${styles.titleColor} mb-1`}>{alert.title}</h4>
                        <p className="text-slate-400 text-sm mb-2">{alert.message}</p>
                        <p className="text-xs text-slate-500">{alert.timestamp}</p>
                      </div>
                    </div>
                    {alert.dismissible && (
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => dismissAlert(alert.id)}
                        className="p-1 hover:bg-slate-700/50 rounded-lg transition-colors flex-shrink-0 ml-4"
                      >
                        <X className="w-4 h-4 text-slate-400" />
                      </motion.button>
                    )}
                  </motion.div>
                )
              })
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="glass-dark rounded-lg p-8 border border-slate-700 text-center"
              >
                <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-slate-100 mb-2">All Clear!</h3>
                <p className="text-slate-400">No active alerts. Keep up the great focus!</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Smart Suggestions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="space-y-4"
        >
          <h2 className="text-xl font-semibold text-slate-100">Smart Suggestions</h2>
          <div className="space-y-3">
            {suggestedActions.map((action, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.4 + index * 0.1 }}
                className="glass-dark rounded-lg p-4 border border-slate-700 hover-lift"
              >
                <p className="font-semibold text-slate-100 text-sm mb-1">{action.title}</p>
                <p className="text-slate-400 text-xs mb-3">{action.description}</p>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="w-full px-3 py-2 bg-blue-500/20 hover:bg-blue-500/30 border border-blue-500/50 rounded text-blue-400 text-xs font-semibold transition-colors"
                >
                  {action.action}
                </motion.button>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Alert Preferences */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="glass-dark rounded-lg p-6 border border-slate-700"
      >
        <h3 className="text-lg font-semibold text-slate-100 mb-4">Alert Preferences</h3>
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h4 className="text-sm font-semibold text-slate-300 mb-3">Alert Types</h4>
            <div className="space-y-2">
              {['Focus Drop Alerts', 'Stress Warnings', 'Fatigue Predictions', 'Achievement Milestones'].map(
                (pref, index) => (
                  <label key={index} className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      defaultChecked={index < 3}
                      className="w-4 h-4 rounded border-slate-600 accent-blue-500"
                    />
                    <span className="text-sm text-slate-400">{pref}</span>
                  </label>
                )
              )}
            </div>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-slate-300 mb-3">Notification Method</h4>
            <div className="space-y-2">
              {['Sound', 'Desktop Notification', 'Email', 'Silent (Dashboard Only)'].map((method, index) => (
                <label key={index} className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="radio"
                    name="notification"
                    defaultChecked={index === 0}
                    className="w-4 h-4 border-slate-600 accent-blue-500"
                  />
                  <span className="text-sm text-slate-400">{method}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Alert History */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="glass-dark rounded-lg p-6 border border-slate-700"
      >
        <h3 className="text-lg font-semibold text-slate-100 mb-4">Alert History (Last 7 Days)</h3>
        <div className="space-y-2 text-sm">
          <div className="grid grid-cols-4 gap-4 text-slate-400 font-semibold">
            <div>Type</div>
            <div>Count</div>
            <div>Avg Response</div>
            <div>Status</div>
          </div>
          {[
            { type: 'Focus Drops', count: 12, response: '3.2 min', status: 'Addressed' },
            { type: 'Stress Alerts', count: 8, response: '4.1 min', status: 'Managed' },
            { type: 'Fatigue Warnings', count: 5, response: '2.8 min', status: 'Improved' },
          ].map((row, index) => (
            <div key={index} className="grid grid-cols-4 gap-4 text-slate-300">
              <div>{row.type}</div>
              <div>{row.count}</div>
              <div>{row.response}</div>
              <div className="text-green-400">{row.status}</div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}

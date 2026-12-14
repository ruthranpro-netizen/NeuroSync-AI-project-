import { useState } from 'react'
import { motion } from 'framer-motion'
import { Settings as SettingsIcon, Bell, Shield, Palette } from 'lucide-react'

export default function Settings() {
  const [settings, setSettings] = useState({
    notifications: true,
    soundEnabled: true,
    darkMode: true,
    autoFocus: true,
    dataCollection: true,
    emailReports: false,
    breakReminders: true,
    sleepTracking: true,
  })

  const toggleSetting = (key: keyof typeof settings) => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  const settingGroups = [
    {
      title: 'Notifications',
      icon: Bell,
      settings: [
        { key: 'notifications' as const, label: 'Enable Notifications', description: 'Get alerts about your cognitive state' },
        { key: 'soundEnabled' as const, label: 'Sound Alerts', description: 'Play sound for important notifications' },
        { key: 'emailReports' as const, label: 'Email Reports', description: 'Receive weekly email summaries' },
      ],
    },
    {
      title: 'Smart Features',
      icon: Palette,
      settings: [
        { key: 'autoFocus' as const, label: 'Auto Focus Mode', description: 'Automatically enter focus mode based on patterns' },
        { key: 'breakReminders' as const, label: 'Break Reminders', description: 'Get reminded to take breaks every 90 minutes' },
        { key: 'darkMode' as const, label: 'Dark Mode (UI Only)', description: 'Use dark theme for the interface' },
      ],
    },
    {
      title: 'Privacy & Data',
      icon: Shield,
      settings: [
        { key: 'dataCollection' as const, label: 'Data Collection', description: 'Allow collection of cognitive data for insights' },
        { key: 'sleepTracking' as const, label: 'Sleep Tracking', description: 'Track sleep patterns to improve predictions' },
      ],
    },
  ]

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-3"
      >
        <SettingsIcon className="w-8 h-8 text-blue-400" />
        <div className="space-y-1">
          <h1 className="text-3xl font-bold text-slate-100">Settings</h1>
          <p className="text-slate-400">Customize your NeuroSync experience</p>
        </div>
      </motion.div>

      {/* Settings Groups */}
      <div className="space-y-6">
        {settingGroups.map((group, groupIndex) => {
          const GroupIcon = group.icon
          return (
            <motion.div
              key={groupIndex}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: groupIndex * 0.1 }}
              className="glass-dark rounded-lg border border-slate-700 overflow-hidden"
            >
              {/* Group Header */}
              <div className="bg-gradient-to-r from-blue-500/20 to-purple-500/20 border-b border-slate-700 p-4 flex items-center gap-3">
                <GroupIcon className="w-5 h-5 text-blue-400" />
                <h2 className="text-lg font-semibold text-slate-100">{group.title}</h2>
              </div>

              {/* Settings */}
              <div className="divide-y divide-slate-700">
                {group.settings.map((setting, settingIndex) => (
                  <motion.div
                    key={settingIndex}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: groupIndex * 0.1 + settingIndex * 0.05 }}
                    className="p-4 flex items-start justify-between hover:bg-slate-700/30 transition-colors"
                  >
                    <div className="flex-1">
                      <h3 className="font-semibold text-slate-100 mb-1">{setting.label}</h3>
                      <p className="text-sm text-slate-400">{setting.description}</p>
                    </div>
                    <motion.button
                      whileTap={{ scale: 0.9 }}
                      onClick={() => toggleSetting(setting.key)}
                      className={`ml-4 relative inline-flex items-center h-6 w-11 rounded-full transition-colors flex-shrink-0 ${
                        settings[setting.key]
                          ? 'bg-green-500/30 border border-green-500/50'
                          : 'bg-slate-700 border border-slate-600'
                      }`}
                    >
                      <motion.div
                        layout
                        className="inline-block w-4 h-4 transform rounded-full bg-white absolute"
                        animate={{
                          x: settings[setting.key] ? 20 : 2,
                        }}
                      />
                    </motion.button>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Danger Zone */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="glass-dark rounded-lg border border-red-500/30 bg-red-500/10 p-6"
      >
        <h3 className="text-lg font-semibold text-red-100 mb-4">Danger Zone</h3>
        <div className="space-y-3">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full px-4 py-3 bg-red-500/20 hover:bg-red-500/30 border border-red-500/50 rounded-lg text-red-400 font-semibold transition-colors"
          >
            Clear Cache & Restart
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full px-4 py-3 bg-red-500/20 hover:bg-red-500/30 border border-red-500/50 rounded-lg text-red-400 font-semibold transition-colors"
          >
            Delete All Data & Reset
          </motion.button>
        </div>
        <p className="text-xs text-red-300 mt-4">⚠️ These actions cannot be undone.</p>
      </motion.div>

      {/* About */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="glass-dark rounded-lg border border-slate-700 p-6 text-center"
      >
        <h3 className="text-lg font-semibold text-slate-100 mb-2">NeuroSync AI</h3>
        <p className="text-slate-400 text-sm mb-4">Cognitive State Detection & Predictive Analytics</p>
        <p className="text-xs text-slate-500">Version 1.0 Beta • © 2024 NeuroSync AI</p>
      </motion.div>
    </div>
  )
}

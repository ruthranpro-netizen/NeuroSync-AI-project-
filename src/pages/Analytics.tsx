import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts'
import { TrendingUp, Calendar, Download } from 'lucide-react'

export default function Analytics() {
  const [mounted, setMounted] = useState(false)

  const weeklyData = [
    { day: 'Mon', focus: 72, productivity: 68, efficiency: 75 },
    { day: 'Tue', focus: 78, productivity: 75, efficiency: 82 },
    { day: 'Wed', focus: 85, productivity: 82, efficiency: 88 },
    { day: 'Thu', focus: 88, productivity: 85, efficiency: 90 },
    { day: 'Fri', focus: 82, productivity: 80, efficiency: 85 },
    { day: 'Sat', focus: 65, productivity: 60, efficiency: 70 },
    { day: 'Sun', focus: 70, productivity: 68, efficiency: 72 },
  ]

  const monthlyTrend = [
    { week: 'Week 1', avg: 72, target: 80 },
    { week: 'Week 2', avg: 76, target: 80 },
    { week: 'Week 3', avg: 81, target: 80 },
    { week: 'Week 4', avg: 85, target: 80 },
  ]

  const cognitivePatterns = [
    { hour: '00', focus: 45, stress: 20, fatigue: 50 },
    { hour: '06', focus: 60, stress: 30, fatigue: 40 },
    { hour: '12', focus: 85, stress: 15, fatigue: 20 },
    { hour: '18', focus: 75, stress: 35, fatigue: 30 },
    { hour: '23', focus: 50, stress: 45, fatigue: 55 },
  ]

  const insights = [
    { title: 'Peak Focus Time', value: '2-5 PM', icon: '⏰' },
    { title: 'Average Daily Focus', value: '78%', icon: '📊' },
    { title: 'Focus Streak', value: '12 days', icon: '🔥' },
    { title: 'Weekly Trend', value: '+8%', icon: '📈' },
  ]

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-slate-100">Analytics & Reports</h1>
          <p className="text-slate-400">Comprehensive cognitive performance insights</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-500/20 border border-blue-500/50 rounded-lg text-blue-400 hover:bg-blue-500/30"
        >
          <Download className="w-4 h-4" /> Export Report
        </motion.button>
      </motion.div>

      {/* Insights Cards */}
      <div className="grid md:grid-cols-4 gap-4">
        {insights.map((insight, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.1 }}
            className="glass-dark rounded-lg p-4 border border-slate-700"
          >
            <p className="text-2xl mb-2">{insight.icon}</p>
            <p className="text-slate-400 text-sm">{insight.title}</p>
            <p className="text-2xl font-bold text-slate-100">{insight.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Main Charts */}
      <div className="grid lg:grid-cols-2 gap-8">
        {/* Weekly Performance */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="glass-dark rounded-lg p-6 border border-slate-700"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slate-100">Weekly Performance</h3>
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <Calendar className="w-4 h-4" />
              This Week
            </div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="day" stroke="#64748B" />
              <YAxis stroke="#64748B" />
              <Tooltip
                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }}
                labelStyle={{ color: '#e2e8f0' }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="focus"
                stroke="#3B82F6"
                dot={{ fill: '#3B82F6', r: 4 }}
                strokeWidth={2}
              />
              <Line
                type="monotone"
                dataKey="productivity"
                stroke="#10B981"
                dot={{ fill: '#10B981', r: 4 }}
                strokeWidth={2}
              />
              <Line
                type="monotone"
                dataKey="efficiency"
                stroke="#F59E0B"
                dot={{ fill: '#F59E0B', r: 4 }}
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Monthly Trend */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="glass-dark rounded-lg p-6 border border-slate-700"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slate-100">Monthly Trend</h3>
            <div className="flex items-center gap-2 text-sm text-green-400">
              <TrendingUp className="w-4 h-4" /> +8% this month
            </div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={monthlyTrend}>
              <defs>
                <linearGradient id="colorAvg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="week" stroke="#64748B" />
              <YAxis stroke="#64748B" />
              <Tooltip
                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }}
                labelStyle={{ color: '#e2e8f0' }}
              />
              <Legend />
              <Area
                type="monotone"
                dataKey="avg"
                stroke="#3B82F6"
                fillOpacity={1}
                fill="url(#colorAvg)"
                name="Average Score"
              />
              <Line
                type="monotone"
                dataKey="target"
                stroke="#10B981"
                strokeDasharray="5 5"
                name="Target"
              />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Cognitive Patterns by Time of Day */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.4 }}
        className="glass-dark rounded-lg p-6 border border-slate-700"
      >
        <h3 className="text-lg font-semibold text-slate-100 mb-4">Cognitive Patterns by Time of Day</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={cognitivePatterns}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="hour" stroke="#64748B" />
            <YAxis stroke="#64748B" />
            <Tooltip
              contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }}
              labelStyle={{ color: '#e2e8f0' }}
            />
            <Legend />
            <Bar dataKey="focus" fill="#3B82F6" radius={[8, 8, 0, 0]} name="Focus" />
            <Bar dataKey="stress" fill="#EF4444" radius={[8, 8, 0, 0]} name="Stress" />
            <Bar dataKey="fatigue" fill="#F59E0B" radius={[8, 8, 0, 0]} name="Fatigue" />
          </BarChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Key Findings */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="grid md:grid-cols-2 gap-6"
      >
        <div className="glass-dark rounded-lg p-6 border border-slate-700 space-y-3">
          <h4 className="text-lg font-semibold text-slate-100">Key Findings</h4>
          <ul className="space-y-2 text-sm text-slate-300">
            <li>✓ Your peak productivity is between 2-5 PM</li>
            <li>✓ Focus quality improved by 8% this month</li>
            <li>✓ Stress levels are lowest on Wednesdays</li>
            <li>✓ Sleep affects next-day focus positively</li>
          </ul>
        </div>

        <div className="glass-dark rounded-lg p-6 border border-slate-700 space-y-3">
          <h4 className="text-lg font-semibold text-slate-100">Recommendations</h4>
          <ul className="space-y-2 text-sm text-slate-300">
            <li>🎯 Schedule important tasks in your peak hours</li>
            <li>🎯 Take regular breaks every 90 minutes</li>
            <li>🎯 Aim for 8 hours of quality sleep nightly</li>
            <li>🎯 Practice 5-min meditation before deep work</li>
          </ul>
        </div>
      </motion.div>
    </div>
  )
}

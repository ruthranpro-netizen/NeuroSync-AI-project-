import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts'
import { Activity, Brain, Zap, TrendingUp } from 'lucide-react'

export default function Dashboard() {
  // Sample data for charts
  const timeSeriesData = [
    { time: '00:00', focus: 75, stress: 30, fatigue: 20 },
    { time: '02:00', focus: 80, stress: 25, fatigue: 18 },
    { time: '04:00', focus: 70, stress: 35, fatigue: 25 },
    { time: '06:00', focus: 85, stress: 20, fatigue: 15 },
    { time: '08:00', focus: 90, stress: 15, fatigue: 10 },
    { time: '10:00', focus: 88, stress: 18, fatigue: 12 },
    { time: '12:00', focus: 75, stress: 40, fatigue: 30 },
  ]

  const stateDistribution = [
    { name: 'Focused', value: 45, color: '#3B82F6' },
    { name: 'Stressed', value: 20, color: '#EF4444' },
    { name: 'Fatigued', value: 15, color: '#F59E0B' },
    { name: 'Calm', value: 20, color: '#10B981' },
  ]

  const statCards = [
    {
      icon: Brain,
      label: 'Current Focus',
      value: '88%',
      trend: '+5%',
      color: 'from-blue-500 to-purple-500',
    },
    {
      icon: Activity,
      label: 'Stress Level',
      value: '22%',
      trend: '-3%',
      color: 'from-red-500 to-pink-500',
    },
    {
      icon: Zap,
      label: 'Energy Level',
      value: '76%',
      trend: '+2%',
      color: 'from-yellow-500 to-orange-500',
    },
    {
      icon: TrendingUp,
      label: 'Productivity',
      value: '85%',
      trend: '+8%',
      color: 'from-green-500 to-emerald-500',
    },
  ]

  const [mounted, setMounted] = useState(false)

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
        className="space-y-2"
      >
        <h1 className="text-3xl font-bold text-slate-100">Dashboard</h1>
        <p className="text-slate-400">Welcome back! Here's your cognitive health overview.</p>
      </motion.div>

      {/* Stat Cards */}
      <div className="grid md:grid-cols-4 gap-4">
        {statCards.map((stat, index) => {
          const Icon = stat.icon
          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`glass-dark rounded-lg p-6 border border-slate-700 hover-lift`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className={`p-3 bg-gradient-to-br ${stat.color} rounded-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <span className="text-green-400 text-sm font-semibold">{stat.trend}</span>
              </div>
              <p className="text-slate-400 text-sm mb-2">{stat.label}</p>
              <p className="text-2xl font-bold text-slate-100">{stat.value}</p>
            </motion.div>
          )
        })}
      </div>

      {/* Charts Grid */}
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Chart */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
          className="lg:col-span-2 glass-dark rounded-lg p-6 border border-slate-700"
        >
          <h3 className="text-lg font-semibold text-slate-100 mb-4">Cognitive State Timeline</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={timeSeriesData}>
              <defs>
                <linearGradient id="colorFocus" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorStress" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#EF4444" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="time" stroke="#64748B" />
              <YAxis stroke="#64748B" />
              <Tooltip
                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }}
                labelStyle={{ color: '#e2e8f0' }}
              />
              <Area
                type="monotone"
                dataKey="focus"
                stroke="#3B82F6"
                fillOpacity={1}
                fill="url(#colorFocus)"
              />
              <Area
                type="monotone"
                dataKey="stress"
                stroke="#EF4444"
                fillOpacity={1}
                fill="url(#colorStress)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* State Distribution */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 }}
          className="glass-dark rounded-lg p-6 border border-slate-700 flex flex-col items-center justify-center"
        >
          <h3 className="text-lg font-semibold text-slate-100 mb-4 w-full">State Distribution</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={stateDistribution}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
              >
                {stateDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }}
                labelStyle={{ color: '#e2e8f0' }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-4 w-full">
            {stateDistribution.map((state, index) => (
              <div key={index} className="flex items-center gap-2 text-sm">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: state.color }}
                />
                <span className="text-slate-400">{state.name}</span>
                <span className="text-slate-300 ml-auto">{state.value}%</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Bottom Chart */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.6 }}
        className="glass-dark rounded-lg p-6 border border-slate-700"
      >
        <h3 className="text-lg font-semibold text-slate-100 mb-4">Fatigue Levels</h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={timeSeriesData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="time" stroke="#64748B" />
            <YAxis stroke="#64748B" />
            <Tooltip
              contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }}
              labelStyle={{ color: '#e2e8f0' }}
            />
            <Bar dataKey="fatigue" fill="#F59E0B" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </motion.div>
    </div>
  )
}

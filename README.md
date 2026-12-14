# NeuroSync AI - Cognitive State Detection System

A full-stack AI-powered web application that detects, analyzes, and predicts user cognitive states in real-time with a modern, responsive, and intuitive UI/UX.

## 🎯 Project Overview

NeuroSync AI is designed to monitor and analyze cognitive states (focus, stress, confusion, fatigue) in real-time and provide predictive analytics for burnout detection and smart interventions.

### Current Phase: Phase 1 - UI/UX Foundation ✅ COMPLETE

## 🏗️ Project Structure

```
neurosync-ai/
├── public/                    # Static assets
├── src/
│   ├── components/           # Reusable UI components
│   │   ├── Sidebar.tsx      # Navigation sidebar
│   │   └── Navbar.tsx       # Top navigation bar
│   ├── pages/               # Page components
│   │   ├── Landing.tsx      # Landing/intro page
│   │   ├── Dashboard.tsx    # Main dashboard with charts
│   │   ├── LiveMonitor.tsx  # Real-time monitoring
│   │   ├── Analytics.tsx    # Analytics & reports
│   │   ├── Alerts.tsx       # Alerts & suggestions
│   │   └── Settings.tsx     # User settings
│   ├── App.tsx              # Main app component with routing
│   ├── main.tsx             # React entry point
│   └── index.css            # Global styles
├── index.html               # HTML entry point
├── vite.config.ts           # Vite configuration
├── tailwind.config.ts       # Tailwind CSS configuration
├── postcss.config.js        # PostCSS configuration
├── tsconfig.json            # TypeScript configuration
└── package.json             # Dependencies
```

## 🎨 Phase 1 - Features Implemented

### ✅ UI/UX Foundation
- **Modern Dashboard Design**: Clean, futuristic interface with gradient backgrounds
- **Dark/Light Mode**: Theme toggle with localStorage persistence
- **Responsive Layout**: Fully responsive on mobile, tablet, and desktop
- **Smooth Animations**: Framer Motion animations throughout the app
- **Glassmorphism Design**: Modern UI with glass effect and neumorphism

### ✅ Pages & Components

#### 1. **Landing Page** (`/`)
- Intro page with feature highlights
- Call-to-action button to start monitoring
- Animated background effects
- Feature cards with icons

#### 2. **Dashboard** (`/dashboard`)
- 4 stat cards (Focus, Stress, Energy, Productivity)
- Area chart for cognitive state timeline
- Pie chart for state distribution
- Bar chart for fatigue levels
- Real-time chart updates with Recharts

#### 3. **Live Monitor** (`/monitor`)
- Camera feed area (placeholder for Phase 2)
- Start/Stop monitoring controls
- Real-time metric display (Focus, Stress, Eye Activity, Typing Speed)
- Face detection overlay visualization
- Live data updates every 2 seconds

#### 4. **Analytics** (`/analytics`)
- Weekly performance line chart
- Monthly trend area chart
- Cognitive patterns bar chart by time of day
- Insight cards with key metrics
- Key findings and recommendations

#### 5. **Alerts & Suggestions** (`/alerts`)
- Active alerts with dismissible notifications
- Color-coded alerts (warning, alert, success, info)
- Smart suggestions panel with actionable items
- Alert preferences (customizable alert types)
- Alert history with response analytics

#### 6. **Settings** (`/settings`)
- Toggle settings for notifications, features, and privacy
- Organized setting groups (Notifications, Features, Privacy)
- Danger zone for data management
- Clean UI with toggle switches

#### 7. **Navigation**
- **Sidebar**: Menu with links to all pages, active state indicator
- **Navbar**: User profile, theme toggle, notification bell, menu button

### ✅ Technical Stack

**Frontend**
- React 18 with TypeScript
- Vite build tool
- Tailwind CSS for styling
- Framer Motion for animations
- Recharts for interactive charts
- React Router for navigation
- Lucide React for icons

**Development Tools**
- ESLint for code quality
- PostCSS + Autoprefixer for CSS
- Modern JavaScript (ES2020+)

## 🚀 Getting Started

### Prerequisites
- Node.js 16+ 
- npm or yarn

### Installation

```bash
cd "c:\Users\ruthr\OneDrive\Desktop\sample 2"
npm install
```

### Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:5173/`

### Build for Production

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## 🎮 How to Use

1. **Landing Page**: Click "Start Monitoring" to access the dashboard
2. **Dashboard**: View real-time cognitive state metrics and historical trends
3. **Live Monitor**: Start monitoring to see real-time data updates
4. **Analytics**: View weekly/monthly trends and cognitive patterns
5. **Alerts**: Check active notifications and suggested interventions
6. **Settings**: Customize preferences for alerts and features
7. **Theme Toggle**: Click sun/moon icon in navbar to switch themes

## 📋 Phase 2 - Real-Time Data Capture (Next)

### Tasks:
- [ ] Set up WebRTC for webcam access
- [ ] Implement face detection (face.js or TensorFlow.js)
- [ ] Add eye tracking (eye-tracker.js or custom solution)
- [ ] Implement microphone access for audio analysis
- [ ] Add keyboard activity tracking
- [ ] Display live video feed with overlays
- [ ] Show real-time metrics (Face detection, Eye movement, Voice analysis)

### Technologies:
- TensorFlow.js / face.js for face detection
- Librosa.js or Web Audio API for audio analysis
- Custom keyboard event tracking

## 🤖 Phase 3 - AI Model Integration (Backend)

### Tasks:
- [ ] Set up FastAPI backend
- [ ] Implement emotion detection model (CNN)
- [ ] Build voice stress classifier
- [ ] Create typing behavior analyzer
- [ ] Build REST API endpoints
- [ ] Implement real-time data processing
- [ ] Return cognitive predictions

### Technologies:
- FastAPI (Python)
- TensorFlow/PyTorch
- OpenCV
- Librosa

## 🔮 Phase 4 - Predictive Analytics

### Tasks:
- [ ] Implement LSTM/Transformer models
- [ ] Predict fatigue in next 10-15 minutes
- [ ] Detect focus drop patterns
- [ ] Build alert system based on predictions
- [ ] Display prediction graphs

## 🎯 Phase 5 - Smart Intervention System

### Tasks:
- [ ] Auto-trigger break suggestions
- [ ] Integrate focus music player
- [ ] Implement UI adaptation based on state
- [ ] Add gamification (streaks, rewards)
- [ ] Build intervention effectiveness tracking

## 🔐 Additional Features (Future Phases)

- [ ] Authentication system (login/register)
- [ ] PostgreSQL database integration
- [ ] User data persistence
- [ ] Privacy-first data handling
- [ ] Multi-user support
- [ ] Data export functionality

## 📱 Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS Safari, Chrome Mobile)

## 🎨 Color Scheme

### Dark Mode (Default)
- Background: `#0f172a` (slate-950)
- Secondary: `#1e293b` (slate-900)
- Accent: Blue (`#3b82f6`), Purple (`#a855f7`)

### Light Mode
- Background: `#ffffff`
- Secondary: `#f1f5f9` (slate-100)
- Accent: Same blue/purple

## 📝 Key Components

### Sidebar Navigation
- Dashboard icon
- Live Monitor icon
- Analytics icon
- Alerts icon
- Settings icon
- Brand logo

### Chart Components
- Area Chart: Real-time cognitive state
- Line Chart: Weekly performance trends
- Bar Chart: Time-of-day patterns
- Pie Chart: State distribution

### Metric Cards
- Focus Score
- Stress Level
- Energy Level
- Productivity
- Eye Activity
- Typing Speed
- And more...

## 🔄 Real-Time Updates

The Live Monitor page simulates real-time data updates:
- Metrics update every 2 seconds
- Smooth transitions between values
- Range-bounded values (0-100)
- Realistic variation patterns

## 🎓 Learning Resources

- [Vite Documentation](https://vitejs.dev/)
- [React Documentation](https://react.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Framer Motion](https://www.framer.com/motion/)
- [Recharts](https://recharts.org/)
- [React Router](https://reactrouter.com/)

## 🤝 Contributing

This is a solo project for now. Future phases will include backend development and ML model integration.

## 📄 License

MIT License - Free to use and modify

## 🎯 Next Steps

1. ✅ **Phase 1 Complete**: UI/UX Foundation
2. Start Phase 2: Real-time data capture (WebRTC, face detection, microphone)
3. Phase 3: AI model integration with backend API
4. Phase 4: Predictive analytics
5. Phase 5: Smart intervention system

## 🐛 Known Issues & TODOs

- [ ] Camera feed is placeholder (Phase 2)
- [ ] Real data comes from ML backend (Phase 3)
- [ ] Alerts are demo data (real data from predictions Phase 4)
- [ ] Settings are UI-only for now (Phase 3)
- [ ] No authentication yet (Phase 5+)
- [ ] No database persistence (Phase 3+)

## 📞 Support

For issues or questions, please refer to the project documentation and future backend API documentation when available.

---

**NeuroSync AI v1.0 Beta** - Created with ❤️ by [Your Name]

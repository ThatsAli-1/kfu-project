# KFU Schedule Builder

A modern, fast, and clean web application for King Faisal University students to build their optimal class schedules.

## 🎯 Features

- **Real-time Data**: Fetches live course data from KFU registration system
- **Smart Scheduling**: Generates all possible conflict-free schedule combinations
- **Personalized Preferences**: Choose how your schedule is optimized (off days, fewer gaps, early finish, late start)
- **Course Code Input**: Simple interface to enter course codes (رقم المقرر)
- **Visual Timetable**: Beautiful weekly schedule display (Sunday-Thursday)
- **Export Options**: Save schedules as images or PDFs
- **Dark Mode**: Modern UI with dark/light theme toggle
- **Mobile Responsive**: Works perfectly on all devices
- **Arabic/English Support**: Bilingual interface with RTL support

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or Atlas)

### Installation

1. **Clone and setup**:
```bash
git clone <repository>
cd kfu-schedule-builder
npm run setup
```

2. **Start the applications**:
```bash
# Terminal 1 - Backend
cd server
npm start

# Terminal 2 - Frontend  
cd client
npm run dev
```

3. **Access the application**:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000/api

## 🛠️ Tech Stack

### Frontend
- React 18 + Vite
- TailwindCSS
- React Icons
- React Router

### Backend
- Node.js + Express
- MongoDB + Mongoose
- Cheerio (HTML parsing)
- Axios (HTTP requests)

## 📱 Usage

1. **Enter Course Codes**: Input your course codes (رقم المقرر) separated by commas
2. **Set Preferences**: Choose how you want your schedule optimized
3. **Generate Schedules**: Click to generate all possible schedules
4. **Browse Options**: Navigate through different schedule combinations
5. **Export**: Save your preferred schedule as image or PDF

### 🎯 Schedule Preferences

- **Prefer Off Days** (جدول فيه أيام راحة): Prioritize schedules with fewer class days
- **Prefer Fewer Gaps** (فترات راحة أقل): Minimize gaps between classes
- **Prefer Early Finish** (ينتهي بدري): Prioritize schedules that end earlier
- **Prefer Late Start** (يبدأ متأخر): Prioritize schedules that start later

## 🎨 UI Features

- **KFU Theme**: Official blue (#004aad) color scheme
- **Dark Mode**: Toggle between light and dark themes
- **Responsive Design**: Mobile-first approach
- **Loading States**: Smooth animations and feedback
- **Error Handling**: Clear error messages and validation

## 🔧 API Endpoints

- `GET /api/health` - Health check
- `GET /api/courses` - List all courses
- `POST /api/schedules/generate` - Generate schedules from course codes with preferences
- `GET /api/schedules/validate` - Validate course codes
- `POST /api/courses/updateData` - Refresh course data from KFU

### 📊 Example API Request

```json
POST /api/schedules/generate
{
  "courseCodes": ["0921-321", "0921-324", "0921-320"],
  "preferences": {
    "offDays": true,
    "fewerGaps": false,
    "earlyFinish": true,
    "lateStart": false
  }
}
```

### 📊 Example API Response

```json
{
  "success": true,
  "message": "Found 5 valid schedule(s)",
  "data": {
    "totalSchedules": 5,
    "preferenceApplied": "offDays + earlyFinish",
    "schedules": [...],
    "bestSchedule": {...}
  }
}
```

## 📁 Project Structure

```
kfu-schedule-builder/
├── client/          # React frontend
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── utils/
│   └── package.json
├── server/          # Node.js backend
│   ├── routes/
│   ├── controllers/
│   ├── models/
│   └── server.js
└── README.md
```

## 🚀 Deployment

- **Frontend**: Deploy to Vercel
- **Backend**: Deploy to Render
- **Database**: MongoDB Atlas

## 📄 License

MIT License

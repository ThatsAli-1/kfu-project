# KFU Schedule Builder - Preferences Guide

## 🎯 New Features Added

### Course Code Input
- **Changed from CRNs to Course Codes**: Users now enter course codes (رقم المقرر) instead of CRNs
- **Example**: `0921-321, 0921-324, 0921-320`
- **Automatic Section Fetching**: System automatically fetches all available sections for each course code

### Schedule Preferences
Users can now choose how their schedules are optimized with four preference options:

#### 1. Prefer Off Days (جدول فيه أيام راحة)
- **What it does**: Prioritizes schedules with fewer total class days
- **Scoring**: Higher score for schedules with more free days
- **Best for**: Students who want more free time during the week

#### 2. Prefer Fewer Gaps (فترات راحة أقل)
- **What it does**: Minimizes gaps between classes
- **Scoring**: Higher score for schedules with classes close together
- **Best for**: Students who want to finish classes quickly without long breaks

#### 3. Prefer Early Finish (ينتهي بدري)
- **What it does**: Prioritizes schedules that end earlier in the day
- **Scoring**: Higher score for schedules ending before 2 PM
- **Best for**: Students who prefer to finish classes early

#### 4. Prefer Late Start (يبدأ متأخر)
- **What it does**: Prioritizes schedules that start later in the day
- **Scoring**: Higher score for schedules starting after 10 AM
- **Best for**: Students who are not morning people

## 🔧 Technical Implementation

### Backend Changes

#### Updated API Endpoint
```javascript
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

#### New Scoring Algorithm
```javascript
function calculateScoreWithPreferences(schedule, preferences) {
  let score = 50; // Base score
  
  if (preferences.offDays) {
    score += (5 - schedule.totalDays) * 15;
  }
  
  if (preferences.fewerGaps) {
    score += Math.max(0, 20 - schedule.totalGaps);
  }
  
  if (preferences.earlyFinish) {
    const endTime = timeToMinutes(schedule.latestEnd);
    const earlyEnd = timeToMinutes('14:00');
    if (endTime <= earlyEnd) {
      score += 25;
    } else {
      score += Math.max(0, 25 - (endTime - earlyEnd) / 30);
    }
  }
  
  if (preferences.lateStart) {
    const startTime = timeToMinutes(schedule.earliestStart);
    const lateStart = timeToMinutes('10:00');
    if (startTime >= lateStart) {
      score += 25;
    } else {
      score += Math.max(0, 25 - (lateStart - startTime) / 30);
    }
  }
  
  return score;
}
```

### Frontend Changes

#### New UI Components
- **Course Code Input**: Updated input field with course code placeholder
- **Schedule Preferences Card**: New section with four preference checkboxes
- **Bilingual Labels**: Arabic translations for all preference options
- **Visual Feedback**: Hover effects and clear labeling

#### State Management
```javascript
const [preferences, setPreferences] = useState({
  offDays: false,
  fewerGaps: false,
  earlyFinish: false,
  lateStart: false
});
```

## 📊 Example Usage

### Step 1: Enter Course Codes
```
0921-321, 0921-324, 0921-320
```

### Step 2: Set Preferences
- ✅ Prefer Off Days
- ❌ Prefer Fewer Gaps
- ✅ Prefer Early Finish
- ❌ Prefer Late Start

### Step 3: Generate Schedules
The system will:
1. Fetch all sections for the three course codes
2. Generate all possible combinations
3. Filter out conflicts
4. Score schedules based on "offDays + earlyFinish" preferences
5. Return ranked results

### Step 4: View Results
- **Best Schedule**: Highest score based on your preferences
- **All Schedules**: Ranked by preference scoring
- **Preference Applied**: Shows which preferences were used

## 🎨 UI Design

### Schedule Preferences Card
```html
<div className="card">
  <div className="card-header">
    <h2 className="text-lg font-semibold text-kfu-primary">
      Schedule Preferences
    </h2>
    <p className="text-sm text-gray-600">
      Choose how you want your schedule optimized
    </p>
  </div>
  
  <div className="card-body">
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <!-- Four preference options with checkboxes -->
    </div>
  </div>
</div>
```

### Visual Features
- **KFU Theme**: Official blue color scheme
- **Hover Effects**: Interactive preference cards
- **Bilingual Support**: Arabic translations
- **Responsive Design**: Works on all devices
- **Dark Mode**: Full dark theme support

## 🚀 Setup Instructions

### 1. Install Dependencies
```bash
cd kfu-schedule-builder
node setup.js
```

### 2. Start Applications
```bash
# Terminal 1 - Backend
cd server
npm start

# Terminal 2 - Frontend
cd client
npm run dev
```

### 3. Access Application
- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:5000

## 📱 Mobile Support

The preferences UI is fully responsive:
- **Mobile**: Single column layout
- **Tablet**: Two column layout
- **Desktop**: Two column layout with hover effects

## 🔄 Backward Compatibility

- **Old CRN Input**: Still supported for existing users
- **Default Scoring**: Used when no preferences are selected
- **API Versioning**: New endpoint maintains compatibility

## 📈 Performance

- **Efficient Scoring**: O(1) preference calculations
- **Cached Results**: Preferences stored in session
- **Optimized Queries**: Database queries optimized for course codes
- **Fast Generation**: Parallel processing of schedule combinations

## 🎯 Future Enhancements

- **Custom Weights**: Allow users to set preference weights
- **Time Constraints**: Add specific time range preferences
- **Day Preferences**: Prefer specific days of the week
- **Instructor Preferences**: Prefer specific instructors
- **Room Preferences**: Prefer specific buildings or rooms

## 📄 API Documentation

### Request Format
```json
{
  "courseCodes": ["string"],
  "preferences": {
    "offDays": boolean,
    "fewerGaps": boolean,
    "earlyFinish": boolean,
    "lateStart": boolean
  }
}
```

### Response Format
```json
{
  "success": true,
  "message": "Found X valid schedule(s)",
  "data": {
    "totalSchedules": number,
    "preferenceApplied": "string",
    "schedules": [...],
    "bestSchedule": {...}
  }
}
```

## 🎉 Summary

The KFU Schedule Builder now offers:
- ✅ **Course Code Input**: More intuitive than CRNs
- ✅ **Personalized Preferences**: Four optimization options
- ✅ **Bilingual Support**: Arabic/English interface
- ✅ **Smart Scoring**: Preference-based ranking
- ✅ **Mobile Responsive**: Works on all devices
- ✅ **Export Options**: Save as image or PDF
- ✅ **Dark Mode**: Modern UI with theme toggle

The application is now more user-friendly, personalized, and powerful than ever before! 🚀

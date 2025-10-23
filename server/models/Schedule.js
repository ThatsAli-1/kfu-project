const mongoose = require('mongoose');

const scheduleSchema = new mongoose.Schema({
  courses: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  }],
  totalCredits: {
    type: Number,
    default: 0
  },
  totalDays: {
    type: Number,
    default: 0
  },
  totalGaps: {
    type: Number,
    default: 0
  },
  earliestStart: {
    type: String,
    default: '08:00'
  },
  latestEnd: {
    type: String,
    default: '17:00'
  },
  score: {
    type: Number,
    default: 0
  },
  semester: {
    type: String,
    required: true
  },
  year: {
    type: Number,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for schedule summary
scheduleSchema.virtual('summary').get(function() {
  return {
    totalCourses: this.courses.length,
    totalCredits: this.totalCredits,
    totalDays: this.totalDays,
    totalGaps: this.totalGaps,
    timeRange: `${this.earliestStart} - ${this.latestEnd}`,
    score: this.score
  };
});

// Method to calculate schedule score (higher is better)
scheduleSchema.methods.calculateScore = function() {
  let score = 0;
  
  // Fewer days is better (more free days)
  score += (5 - this.totalDays) * 10;
  
  // Fewer gaps is better
  score += (10 - this.totalGaps) * 5;
  
  // Earlier finish time is better
  const endTime = this.timeToMinutes(this.latestEnd);
  const idealEnd = this.timeToMinutes('15:00');
  if (endTime <= idealEnd) {
    score += 20;
  } else {
    score += Math.max(0, 20 - (endTime - idealEnd) / 30);
  }
  
  // More credits is better (up to a point)
  if (this.totalCredits >= 12 && this.totalCredits <= 18) {
    score += 15;
  }
  
  this.score = Math.round(score);
  return this.score;
};

// Method to calculate schedule score with preferences
scheduleSchema.methods.calculateScoreWithPreferences = function(preferences = {}) {
  let score = 0;
  
  // Base scoring (always applied)
  score += 50; // Base score for valid schedule
  
  // Preference-based scoring
  if (preferences.offDays) {
    // Prefer schedules with fewer total class days
    const offDaysScore = (5 - this.totalDays) * 15;
    score += Math.max(0, offDaysScore);
  }
  
  if (preferences.fewerGaps) {
    // Prefer schedules with fewer gaps between classes
    const gapScore = Math.max(0, 20 - this.totalGaps);
    score += gapScore;
  }
  
  if (preferences.earlyFinish) {
    // Prefer schedules that end earlier
    const endTime = this.timeToMinutes(this.latestEnd);
    const earlyEndTime = this.timeToMinutes('14:00'); // 2 PM
    if (endTime <= earlyEndTime) {
      score += 25;
    } else {
      score += Math.max(0, 25 - (endTime - earlyEndTime) / 30);
    }
  }
  
  if (preferences.lateStart) {
    // Prefer schedules that start later
    const startTime = this.timeToMinutes(this.earliestStart);
    const lateStartTime = this.timeToMinutes('10:00'); // 10 AM
    if (startTime >= lateStartTime) {
      score += 25;
    } else {
      score += Math.max(0, 25 - (lateStartTime - startTime) / 30);
    }
  }
  
  // If no preferences are selected, use default scoring
  if (!preferences.offDays && !preferences.fewerGaps && !preferences.earlyFinish && !preferences.lateStart) {
    score = this.calculateScore();
  }
  
  this.score = Math.round(score);
  return this.score;
};

// Helper method to convert time to minutes
scheduleSchema.methods.timeToMinutes = function(time) {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

// Helper method to convert minutes to time
scheduleSchema.methods.minutesToTime = function(minutes) {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
};

// Static method to convert minutes to time
scheduleSchema.statics.minutesToTime = function(minutes) {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
};

// Method to get daily schedule
scheduleSchema.methods.getDailySchedule = function(day) {
  const dayMap = {
    'Sunday': 'ح',    // الاحد
    'Monday': 'ن',    // الاثنين
    'Tuesday': 'ث',   // الثلاثاء
    'Wednesday': 'ر', // الاربعاء
    'Thursday': 'خ'   // الخميس
  };
  
  const arabicDay = dayMap[day];
  if (!arabicDay) return [];
  
  return this.courses.filter(course => 
    course.days && course.days.includes(arabicDay)
  ).sort((a, b) => a.time.start.localeCompare(b.time.start));
};

// Static method to generate all possible schedules
scheduleSchema.statics.generateSchedules = async function(crns) {
  const Course = mongoose.model('Course');
  
  // Get all courses for the given CRNs
  const courses = await Course.findByCRNs(crns);
  
  if (courses.length === 0) {
    throw new Error('No courses found for the provided CRNs');
  }
  
  // Group courses by code
  const courseGroups = {};
  courses.forEach(course => {
    if (!courseGroups[course.code]) {
      courseGroups[course.code] = [];
    }
    courseGroups[course.code].push(course);
  });
  
  // Generate all combinations
  const combinations = this.generateCombinations(courseGroups);
  
  // Filter valid combinations (no conflicts)
  const validSchedules = combinations.filter(combination => 
    this.isValidSchedule(combination)
  );
  
  // Calculate scores and sort
  const schedules = validSchedules.map(combination => {
    const schedule = new this({
      courses: combination,
      totalCredits: combination.reduce((sum, course) => sum + course.credits, 0),
      totalDays: this.calculateTotalDays(combination),
      totalGaps: this.calculateTotalGaps(combination),
      earliestStart: this.getEarliestStart(combination),
      latestEnd: this.getLatestEnd(combination),
      semester: combination[0]?.semester || 'Fall',
      year: combination[0]?.year || new Date().getFullYear()
    });
    
    schedule.calculateScore();
    return schedule;
  });
  
  // Sort by score (highest first)
  return schedules.sort((a, b) => b.score - a.score);
};

// Static method to generate schedules with preferences using new algorithm
scheduleSchema.statics.generateSchedulesWithPreferences = async function(courseCodes, preferences = {}) {
  const Course = mongoose.model('Course');
  const { generateSchedules } = require('../utils/generateSchedules');
  
  // Get all courses for the given course codes
  const courses = await Course.find({ 
    code: { $in: courseCodes },
    isActive: true 
  });
  
  if (courses.length === 0) {
    throw new Error('No courses found for the provided course codes');
  }
  
  console.log(`🔄 Using new algorithm for ${courses.length} courses`);
  
  // Use the new generation algorithm
  const result = generateSchedules(courses, preferences, { maxResults: 50 });
  
  // Convert to Schedule model instances
  const schedules = result.validSchedules.map((scheduleData, index) => {
    const schedule = new this({
      courses: scheduleData.combination,
      totalCredits: scheduleData.combination.reduce((sum, course) => sum + course.credits, 0),
      totalDays: scheduleData.totalDays,
      totalGaps: scheduleData.totalGaps,
      earliestStart: this.minutesToTime(scheduleData.earliestStart),
      latestEnd: this.minutesToTime(scheduleData.latestEnd),
      semester: scheduleData.combination[0]?.semester || 'Fall',
      year: scheduleData.combination[0]?.year || new Date().getFullYear(),
      score: scheduleData.score
    });
    
    return schedule;
  });
  
  console.log(`✅ Generated ${schedules.length} schedules using new algorithm`);
  return schedules;
};

// Static method to generate all combinations
scheduleSchema.statics.generateCombinations = function(courseGroups) {
  const codes = Object.keys(courseGroups);
  const combinations = [];
  
  // Recursive function to generate combinations
  function generate(current, index) {
    if (index === codes.length) {
      combinations.push([...current]);
      return;
    }
    
    const code = codes[index];
    const sections = courseGroups[code];
    
    sections.forEach(section => {
      current.push(section);
      generate(current, index + 1);
      current.pop();
    });
  }
  
  generate([], 0);
  return combinations;
};

// Static method to check if schedule is valid
scheduleSchema.statics.isValidSchedule = function(courses) {
  for (let i = 0; i < courses.length; i++) {
    for (let j = i + 1; j < courses.length; j++) {
      if (courses[i].hasConflict(courses[j])) {
        return false;
      }
    }
  }
  return true;
};

// Static method to calculate total days
scheduleSchema.statics.calculateTotalDays = function(courses) {
  const allDays = new Set();
  courses.forEach(course => {
    course.days.forEach(day => allDays.add(day));
  });
  return allDays.size;
};

// Static method to calculate total gaps
scheduleSchema.statics.calculateTotalGaps = function(courses) {
  const dayMap = {
    'ن': 'Sunday',
    'ث': 'Monday',
    'ر': 'Tuesday', 
    'خ': 'Wednesday',
    'ج': 'Thursday'
  };
  
  let totalGaps = 0;
  
  // Group courses by day
  const dailyCourses = {};
  courses.forEach(course => {
    course.days.forEach(day => {
      if (!dailyCourses[day]) {
        dailyCourses[day] = [];
      }
      dailyCourses[day].push(course);
    });
  });
  
  // Calculate gaps for each day
  Object.values(dailyCourses).forEach(dayCourses => {
    if (dayCourses.length <= 1) return;
    
    // Sort by start time
    dayCourses.sort((a, b) => a.time.start.localeCompare(b.time.start));
    
    // Calculate gaps between consecutive classes
    for (let i = 0; i < dayCourses.length - 1; i++) {
      const currentEnd = dayCourses[i].timeToMinutes(dayCourses[i].time.end);
      const nextStart = dayCourses[i + 1].timeToMinutes(dayCourses[i + 1].time.start);
      const gap = nextStart - currentEnd;
      
      if (gap > 0) {
        totalGaps += gap;
      }
    }
  });
  
  return totalGaps;
};

// Static method to get earliest start time
scheduleSchema.statics.getEarliestStart = function(courses) {
  return courses.reduce((earliest, course) => 
    course.time.start < earliest ? course.time.start : earliest, '23:59'
  );
};

// Static method to get latest end time
scheduleSchema.statics.getLatestEnd = function(courses) {
  return courses.reduce((latest, course) => 
    course.time.end > latest ? course.time.end : latest, '00:00'
  );
};

// Indexes
scheduleSchema.index({ score: -1 });
scheduleSchema.index({ totalCredits: 1 });
scheduleSchema.index({ totalDays: 1 });
scheduleSchema.index({ semester: 1, year: 1 });

module.exports = mongoose.model('Schedule', scheduleSchema);

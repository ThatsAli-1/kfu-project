/**
 * KFU Schedule Builder - Reference Number Based Schedule Generation
 * Generates all possible conflict-free schedules from أرقام مرجعية (Reference Numbers)
 */

// Time utility functions
function timeToMinutes(time) {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

function minutesToTime(minutes) {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
}

// Day name normalization (Arabic to English)
const dayMap = {
  'الأحد': 'Sunday',
  'الإثنين': 'Monday', 
  'الثلاثاء': 'Tuesday',
  'الأربعاء': 'Wednesday',
  'الخميس': 'Thursday',
  'ح': 'Sunday',    // الاحد
  'ن': 'Monday',    // الاثنين
  'ث': 'Tuesday',   // الثلاثاء
  'ر': 'Wednesday', // الاربعاء
  'خ': 'Thursday'   // الخميس
};

function normalizeDays(days) {
  return days.map(day => dayMap[day] || day);
}

/**
 * Generate all possible combinations of sections (Cartesian product)
 */
function generateCombinations(courses) {
  if (courses.length === 0) return [[]];
  
  const [first, ...rest] = courses;
  const restCombos = generateCombinations(rest);
  const result = [];
  
  for (const section of first.sections) {
    for (const combo of restCombos) {
      result.push([section, ...combo]);
    }
  }
  
  return result;
}

/**
 * Check if two sections have time conflicts
 */
function hasTimeConflict(section1, section2) {
  // Check if they share any days
  const sharedDays = section1.days.some(day => section2.days.includes(day));
  if (!sharedDays) return false;
  
  // Check for time overlap
  const start1 = timeToMinutes(section1.start);
  const end1 = timeToMinutes(section1.end);
  const start2 = timeToMinutes(section2.start);
  const end2 = timeToMinutes(section2.end);
  
  return start1 < end2 && start2 < end1;
}

/**
 * Check if a schedule has any conflicts
 */
function hasConflict(schedule) {
  for (let i = 0; i < schedule.length; i++) {
    for (let j = i + 1; j < schedule.length; j++) {
      if (hasTimeConflict(schedule[i], schedule[j])) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Calculate schedule metrics
 */
function calculateScheduleMetrics(schedule) {
  const allDays = new Set();
  let earliestStart = 24 * 60; // 24:00 in minutes
  let latestEnd = 0;
  
  schedule.forEach(section => {
    // Add all days
    section.days.forEach(day => allDays.add(day));
    
    // Track time range
    const start = timeToMinutes(section.start);
    const end = timeToMinutes(section.end);
    
    if (start < earliestStart) earliestStart = start;
    if (end > latestEnd) latestEnd = end;
  });
  
  return {
    totalDays: allDays.size,
    earliestStart: minutesToTime(earliestStart),
    latestEnd: minutesToTime(latestEnd),
    timeRange: `${minutesToTime(earliestStart)} - ${minutesToTime(latestEnd)}`
  };
}

/**
 * Generate all valid (conflict-free) schedules from reference numbers
 * @param {Array} courses - Array of courses with sections
 * @param {Object} options - Generation options
 * @returns {Object} Result with valid schedules and metrics
 */
function generateValidSchedules(courses, options = {}) {
  const { maxResults = 50 } = options;
  
  console.log(`🔄 Starting schedule generation for ${courses.length} courses`);
  
  // Generate all possible combinations
  const allCombos = generateCombinations(courses);
  console.log(`🔢 Generated ${allCombos.length} total combinations`);
  
  // Filter out conflicts
  const validSchedules = [];
  let conflictCount = 0;
  
  for (const combo of allCombos) {
    if (!hasConflict(combo)) {
      const metrics = calculateScheduleMetrics(combo);
      validSchedules.push({
        combination: combo,
        ...metrics
      });
      
      // Early termination if we have enough results
      if (validSchedules.length >= maxResults) {
        console.log(`⚡ Early termination: Found ${maxResults} valid schedules`);
        break;
      }
    } else {
      conflictCount++;
    }
  }
  
  console.log(`✅ Schedule generation completed`);
  console.log(`📊 Results: ${validSchedules.length} valid out of ${allCombos.length} total`);
  console.log(`🚫 Conflicts: ${conflictCount}`);
  
  return {
    totalGenerated: allCombos.length,
    totalValid: validSchedules.length,
    validSchedules: validSchedules.slice(0, maxResults),
    conflicts: conflictCount
  };
}

/**
 * Main function to generate schedules from reference numbers
 * @param {Array} referenceNumbers - Array of reference numbers
 * @param {Object} preferences - User preferences (for future use)
 * @param {Object} options - Generation options
 * @returns {Object} Generated schedules result
 */
function generateSchedulesFromReferences(referenceNumbers, preferences = {}, options = {}) {
  console.log(`🎯 Generating schedules for reference numbers: ${referenceNumbers.join(', ')}`);
  console.log(`🎯 Preferences:`, preferences);
  
  // This function expects the courses to be pre-validated and grouped
  // The actual course data should come from the database lookup
  throw new Error('This function requires pre-validated course data. Use generateValidSchedules directly.');
}

module.exports = {
  generateValidSchedules,
  generateSchedulesFromReferences,
  hasConflict,
  calculateScheduleMetrics,
  timeToMinutes,
  minutesToTime,
  normalizeDays
};


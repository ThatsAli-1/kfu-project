/**
 * KFU Schedule Builder - Core Schedule Generation Algorithm
 * 
 * This module implements the core algorithm for generating all possible
 * conflict-free schedule combinations from KFU course sections.
 * 
 * Features:
 * - Cartesian product generation for all possible combinations
 * - Conflict detection based on time and day overlaps
 * - Preference-based scoring system
 * - Performance optimization with early pruning
 * - Detailed logging and statistics
 */

const dayMap = {
  'ح': 'Sunday',    // الاحد
  'ن': 'Monday',    // الاثنين
  'ث': 'Tuesday',   // الثلاثاء
  'ر': 'Wednesday', // الاربعاء
  'خ': 'Thursday'   // الخميس
};

/**
 * Main function to generate all possible valid schedules
 * @param {Array} courses - Array of course objects with sections
 * @param {Object} preferences - User preferences for scoring
 * @param {Object} options - Additional options (maxResults, etc.)
 * @returns {Object} Generated schedules with metadata
 */
function generateSchedules(courses, preferences = {}, options = {}) {
  const startTime = Date.now();
  const maxResults = options.maxResults || 10;
  
  console.log(`🔄 Starting schedule generation for ${courses.length} courses`);
  console.log(`🎯 Preferences:`, preferences);
  
  // Step 1: Create paired sections for 4-credit courses
  const pairedSections = createPairedSections(courses);
  console.log(`📚 Created ${pairedSections.length} paired sections`);
  
  // Step 2: Group sections by course code
  const groupedCourses = groupSectionsByCourse(pairedSections);
  console.log(`📚 Grouped into ${groupedCourses.length} courses`);
  
  // Step 3: Generate all possible combinations using Cartesian product
  const allCombinations = generateCartesianProduct(groupedCourses);
  console.log(`🔢 Generated ${allCombinations.length} total combinations`);
  
  // Step 4: Filter out conflicting combinations
  const validSchedules = [];
  let conflictCount = 0;
  
  for (let i = 0; i < allCombinations.length; i++) {
    const combination = allCombinations[i];
    
    // Early pruning: check for conflicts
    if (!hasTimeConflict(combination)) {
      // Calculate score based on preferences
      const score = calculateScheduleScore(combination, preferences);
      
      validSchedules.push({
        combination: combination,
        score,
        totalDays: countUniqueDays(combination),
        totalGaps: calculateTotalGaps(combination),
        earliestStart: getEarliestStart(combination),
        latestEnd: getLatestEnd(combination)
      });
    } else {
      conflictCount++;
    }
    
    // Early termination if we have enough results
    if (validSchedules.length >= maxResults * 2) {
      console.log(`⚡ Early termination: Found ${validSchedules.length} valid schedules`);
      break;
    }
  }
  
  // Step 4: Sort by score (highest first) and limit results
  const sortedSchedules = validSchedules
    .sort((a, b) => b.score - a.score)
    .slice(0, maxResults);
  
  const endTime = Date.now();
  const duration = endTime - startTime;
  
  console.log(`✅ Schedule generation completed in ${duration}ms`);
  console.log(`📊 Results: ${validSchedules.length} valid out of ${allCombinations.length} total`);
  console.log(`🚫 Conflicts: ${conflictCount}`);
  
  return {
    totalGenerated: allCombinations.length,
    totalValid: validSchedules.length,
    totalConflicts: conflictCount,
    validSchedules: sortedSchedules,
    generationTime: duration,
    preferences: preferences
  };
}

/**
 * Group sections by course code and pair theory with practical classes
 * @param {Array} courses - Array of course objects
 * @returns {Array} Grouped courses with paired sections
 */
function groupSectionsByCourse(courses) {
  const grouped = {};
  
  courses.forEach(course => {
    if (!grouped[course.code]) {
      grouped[course.code] = {
        code: course.code,
        name: course.name,
        sections: []
      };
    }
    
    // Calculate timeRange with error handling
    let timeRange = [0, 0];
    try {
      if (course.time && course.time.start && course.time.end) {
        timeRange = [timeToMinutes(course.time.start), timeToMinutes(course.time.end)];
      } else if (course.time && typeof course.time === 'string' && course.time.includes('-')) {
        // Handle time format like "08:30-10:10"
        const [startTime, endTime] = course.time.split('-').map(t => t.trim());
        timeRange = [timeToMinutes(startTime), timeToMinutes(endTime)];
      }
    } catch (error) {
      console.error('Error calculating timeRange for course:', course.code, error);
    }
    
    grouped[course.code].sections.push({
      crn: course.crn,
      code: course.code,
      name: course.name,
      instructor: course.instructor,
      days: course.days,
      time: course.time,
      timeRange: timeRange,
      credits: course.credits,
      room: course.room,
      building: course.building,
      section: course.section,
      activity: course.activity,
      type: course.type,
      pairedWith: course.pairedWith,
      isPaired: course.isPaired,
      practicalSection: course.practicalSection
    });
  });
  
  // Return grouped courses as-is (pairing is already done in createPairedSections)
  return Object.values(grouped);
}

/**
 * Pair theory and practical classes based on section number relationship
 * نظري section + 40 = عملي section
 * @param {Array} sections - Array of course sections
 * @returns {Array} Paired sections
 */
function pairTheoryAndPractical(sections) {
  const pairedSections = [];
  const processedCRNs = new Set();
  
  // Group sections by section number
  const sectionsByNumber = {};
  sections.forEach(section => {
    const sectionNum = section.section || '0';
    if (!sectionsByNumber[sectionNum]) {
      sectionsByNumber[sectionNum] = { نظري: null, عملي: null };
    }
    
    // Determine if this is theory or practical based on activity or section number
    if (section.activity === 'عملي' || (section.section && parseInt(section.section) > 40)) {
      sectionsByNumber[sectionNum].عملي = section;
    } else {
      sectionsByNumber[sectionNum].نظري = section;
    }
  });
  
  // Create pairs based on section number + 40 rule
  Object.keys(sectionsByNumber).forEach(sectionNum => {
    const section = sectionsByNumber[sectionNum];
    const theorySection = parseInt(sectionNum);
    const practicalSection = theorySection + 40;
    
    // Find the corresponding practical section
    const practicalSectionKey = practicalSection.toString();
    const practicalSectionData = sectionsByNumber[practicalSectionKey];
    
    if (section.نظري && !processedCRNs.has(section.نظري.crn)) {
      const pairedSection = {
        ...section.نظري,
        type: 'theory',
        pairedWith: null,
        isPaired: false,
        practicalSection: null
      };
      
      // Check if there's a corresponding practical section
      if (practicalSectionData && practicalSectionData.عملي) {
        pairedSection.pairedWith = practicalSectionData.عملي.crn;
        pairedSection.isPaired = true;
        pairedSection.practicalSection = {
          crn: practicalSectionData.عملي.crn,
          instructor: practicalSectionData.عملي.instructor,
          days: practicalSectionData.عملي.days,
          time: practicalSectionData.عملي.time,
          timeRange: practicalSectionData.عملي.timeRange,
          room: practicalSectionData.عملي.room,
          building: practicalSectionData.عملي.building
        };
        processedCRNs.add(practicalSectionData.عملي.crn);
      }
      
      pairedSections.push(pairedSection);
      processedCRNs.add(section.نظري.crn);
    }
    
    // Add standalone practical sections if they don't have a theory pair
    if (section.عملي && !processedCRNs.has(section.عملي.crn)) {
      pairedSections.push({
        ...section.عملي,
        type: 'practical',
        pairedWith: null,
        isPaired: false,
        practicalSection: null
      });
      processedCRNs.add(section.عملي.crn);
    }
  });
  
  return pairedSections;
}

/**
 * Expand a combination to include paired practical classes
 * @param {Array} combination - Original combination of theory classes
 * @returns {Array} Expanded combination with paired practical classes
 */
function expandWithPairedClasses(combination) {
  const expanded = [...combination];
  
  combination.forEach(course => {
    // If this course has a paired practical section, add it
    if (course.isPaired && course.practicalSection) {
      // Add the practical section as a separate course entry
      expanded.push({
        ...course.practicalSection,
        type: 'practical',
        pairedWith: course.crn,
        isPaired: true
      });
    }
  });
  
  return expanded;
}

/**
 * Create paired sections for 4-credit courses
 * @param {Array} courses - Array of course objects
 * @returns {Array} Array of paired course objects
 */
function createPairedSections(courses) {
  const pairedSections = [];
  const processedCRNs = new Set();
  
  // Group by course code
  const coursesByCode = {};
  courses.forEach(course => {
    if (!coursesByCode[course.code]) {
      coursesByCode[course.code] = [];
    }
    coursesByCode[course.code].push(course);
  });
  
  // Process each course code
  Object.keys(coursesByCode).forEach(courseCode => {
    const courseSections = coursesByCode[courseCode];
    
    // Check if this is a 4-credit course (has both نظري and عملي)
    // Use section numbers to identify: sections 01-40 are theory, 41+ are practical
    const theorySections = courseSections.filter(c => {
      const sectionNum = parseInt(c.section);
      return !isNaN(sectionNum) && sectionNum <= 40;
    });
    const practicalSections = courseSections.filter(c => {
      const sectionNum = parseInt(c.section);
      return !isNaN(sectionNum) && sectionNum > 40;
    });
    
    if (theorySections.length > 0 && practicalSections.length > 0) {
      // This is a 4-credit course - ONLY add theory sections with their paired practicals
      theorySections.forEach(theorySection => {
        if (processedCRNs.has(theorySection.crn)) return;
        
        // Find corresponding practical section (section + 40)
        const theorySectionNum = parseInt(theorySection.section);
        const practicalSectionNum = theorySectionNum + 40;
        const practicalSection = practicalSections.find(p => 
          parseInt(p.section) === practicalSectionNum
        );
        
        if (practicalSection) {
          // Create paired section - this represents both theory AND practical
          const pairedSection = {
            crn: theorySection.crn,
            code: theorySection.code,
            name: theorySection.name,
            instructor: theorySection.instructor,
            days: theorySection.days,
            time: theorySection.time,
            credits: 4, // Combined credits (theory + practical)
            room: theorySection.room,
            building: theorySection.building,
            section: theorySection.section,
            activity: theorySection.activity,
            type: 'theory',
            pairedWith: practicalSection.crn,
            isPaired: true,
            practicalSection: {
              crn: practicalSection.crn,
              code: practicalSection.code,
              name: practicalSection.name,
              instructor: practicalSection.instructor,
              days: practicalSection.days,
              time: practicalSection.time,
              credits: practicalSection.credits,
              room: practicalSection.room,
              building: practicalSection.building,
              section: practicalSection.section,
              activity: practicalSection.activity
            }
          };
          
          pairedSections.push(pairedSection);
          processedCRNs.add(theorySection.crn);
          processedCRNs.add(practicalSection.crn);
        } else {
          // Theory section without paired practical - add as standalone theory
          const standaloneSection = {
            crn: theorySection.crn,
            code: theorySection.code,
            name: theorySection.name,
            instructor: theorySection.instructor,
            days: theorySection.days,
            time: theorySection.time,
            credits: theorySection.credits,
            room: theorySection.room,
            building: theorySection.building,
            section: theorySection.section,
            activity: theorySection.activity,
            type: 'theory',
            pairedWith: null,
            isPaired: false,
            practicalSection: null
          };
          
          pairedSections.push(standaloneSection);
          processedCRNs.add(theorySection.crn);
        }
      });
      // DO NOT add standalone practical sections - they should only appear as pairs
    } else {
      // This is a 3-credit course, add all sections as-is
      courseSections.forEach(section => {
        if (processedCRNs.has(section.crn)) return;
        
        pairedSections.push({
          crn: section.crn,
          code: section.code,
          name: section.name,
          instructor: section.instructor,
          days: section.days,
          time: section.time,
          credits: section.credits,
          room: section.room,
          building: section.building,
          section: section.section,
          activity: section.activity,
          type: 'regular',
          isPaired: false
        });
        processedCRNs.add(section.crn);
      });
    }
  });
  
  return pairedSections;
}

/**
 * Ensure that 4-credit courses include both نظري and عملي sections
 * @param {Array} combination - Original combination
 * @returns {Array} Combination with paired sections included
 */
function ensurePairedSections(combination) {
  // Handle edge cases
  if (!combination || !Array.isArray(combination)) {
    return [];
  }
  
  const expanded = [...combination];
  
  // Group by course code
  const coursesByCode = {};
  combination.forEach(course => {
    if (!course || !course.courseCode) return;
    
    if (!coursesByCode[course.courseCode]) {
      coursesByCode[course.courseCode] = [];
    }
    coursesByCode[course.courseCode].push(course);
  });
  
  // For each course code, ensure we have both نظري and عملي if it's a 4-credit course
  Object.keys(coursesByCode).forEach(courseCode => {
    const courseSections = coursesByCode[courseCode];
    const hasTheory = courseSections.some(course => course.type === 'theory' || course.activity === 'نظري');
    const hasPractical = courseSections.some(course => course.type === 'practical' || course.activity === 'عملي');
    
    // If this is a 4-credit course and we have theory but no practical, find the paired practical
    if (hasTheory && !hasPractical) {
      const theorySection = courseSections.find(course => course.type === 'theory' || course.activity === 'نظري');
      if (theorySection && theorySection.isPaired && theorySection.practicalSection) {
        // Add the practical section to the combination
        const practicalSection = {
          crn: theorySection.practicalSection.crn,
          courseCode: theorySection.practicalSection.code,
          courseName: theorySection.practicalSection.name,
          instructor: theorySection.practicalSection.instructor,
          days: theorySection.practicalSection.days,
          time: theorySection.practicalSection.time,
          credits: theorySection.practicalSection.credits,
          room: theorySection.practicalSection.room,
          building: theorySection.practicalSection.building,
          section: theorySection.practicalSection.section,
          activity: theorySection.practicalSection.activity,
          type: 'practical',
          pairedWith: theorySection.crn,
          isPaired: true
        };
        
        // Calculate timeRange for the practical section
        let timeRange = [0, 0];
        try {
          if (practicalSection.time && practicalSection.time.start && practicalSection.time.end) {
            timeRange = [timeToMinutes(practicalSection.time.start), timeToMinutes(practicalSection.time.end)];
          } else if (practicalSection.time && typeof practicalSection.time === 'string' && practicalSection.time.includes('-')) {
            const [startTime, endTime] = practicalSection.time.split('-').map(t => t.trim());
            timeRange = [timeToMinutes(startTime), timeToMinutes(endTime)];
          }
        } catch (error) {
          console.error('Error calculating timeRange for practical section:', practicalSection.crn, error);
        }
        
        practicalSection.timeRange = timeRange;
        expanded.push(practicalSection);
      }
    }
    
    // If this is a 4-credit course and we have practical but no theory, find the paired theory
    if (!hasTheory && hasPractical) {
      const practicalSection = courseSections.find(course => course.type === 'practical' || course.activity === 'عملي');
      
      if (practicalSection && practicalSection.isPaired && practicalSection.theorySection) {
        // Add the theory section to the combination
        const theorySectionToAdd = {
          crn: practicalSection.theorySection.crn,
          courseCode: practicalSection.theorySection.code,
          courseName: practicalSection.theorySection.name,
          instructor: practicalSection.theorySection.instructor,
          days: practicalSection.theorySection.days,
          time: practicalSection.theorySection.time,
          credits: practicalSection.theorySection.credits,
          room: practicalSection.theorySection.room,
          building: practicalSection.theorySection.building,
          section: practicalSection.theorySection.section,
          activity: practicalSection.theorySection.activity,
          type: 'theory',
          pairedWith: practicalSection.crn,
          isPaired: true
        };
        
        // Calculate timeRange for the theory section
        let timeRange = [0, 0];
        try {
          if (theorySectionToAdd.time && theorySectionToAdd.time.start && theorySectionToAdd.time.end) {
            timeRange = [timeToMinutes(theorySectionToAdd.time.start), timeToMinutes(theorySectionToAdd.time.end)];
          } else if (theorySectionToAdd.time && typeof theorySectionToAdd.time === 'string' && theorySectionToAdd.time.includes('-')) {
            const [startTime, endTime] = theorySectionToAdd.time.split('-').map(t => t.trim());
            timeRange = [timeToMinutes(startTime), timeToMinutes(endTime)];
          }
        } catch (error) {
          console.error('Error calculating timeRange for theory section:', theorySectionToAdd.crn, error);
        }
        
        theorySectionToAdd.timeRange = timeRange;
        expanded.push(theorySectionToAdd);
      }
    }
  });
  
  return expanded;
}

/**
 * Generate Cartesian product of all course sections
 * @param {Array} courses - Grouped courses
 * @returns {Array} All possible combinations
 */
function generateCartesianProduct(courses) {
  if (courses.length === 0) return [];
  if (courses.length === 1) return courses[0].sections.map(section => [section]);
  
  // Recursive approach for Cartesian product
  function cartesianProduct(courses) {
    if (courses.length === 0) return [[]];
    
    const [first, ...rest] = courses;
    const restCombinations = cartesianProduct(rest);
    
    return first.sections.flatMap(section => 
      restCombinations.map(restCombo => [section, ...restCombo])
    );
  }
  
  return cartesianProduct(courses);
}

/**
 * Check if a schedule combination has time conflicts
 * @param {Array} schedule - Array of course sections
 * @returns {boolean} True if there are conflicts
 */
function hasTimeConflict(schedule) {
  if (!schedule || schedule.length < 2) return false;
  
  // Expand schedule to include practical sections for conflict checking
  const expandedSchedule = [];
  schedule.forEach(section => {
    expandedSchedule.push(section);
    // If this section has a paired practical, add it for conflict checking
    if (section.isPaired && section.practicalSection) {
      const practicalTimeRange = calculateTimeRange(section.practicalSection);
      expandedSchedule.push({
        ...section.practicalSection,
        timeRange: practicalTimeRange
      });
    }
  });
  
  for (let i = 0; i < expandedSchedule.length; i++) {
    for (let j = i + 1; j < expandedSchedule.length; j++) {
      const sectionA = expandedSchedule[i];
      const sectionB = expandedSchedule[j];
      
      // Debug logging
      if (!sectionA || !sectionB) {
        console.error('Missing section data:', { sectionA, sectionB });
        continue;
      }
      
      if (!sectionA.days || !sectionB.days) {
        console.error('Missing days data:', { sectionA: sectionA.days, sectionB: sectionB.days });
        continue;
      }
      
      // Check if they share any days
      const sharedDays = sectionA.days.filter(day => sectionB.days.includes(day));
      if (sharedDays.length === 0) continue;
      
      // Check for time overlap
      if (!sectionA.timeRange || !sectionB.timeRange) {
        console.error('Missing timeRange data:', { 
          sectionA: sectionA.timeRange, 
          sectionB: sectionB.timeRange,
          sectionACRN: sectionA.crn,
          sectionBCRN: sectionB.crn
        });
        continue;
      }
      
      const [aStart, aEnd] = sectionA.timeRange;
      const [bStart, bEnd] = sectionB.timeRange;
      
      if (aStart < bEnd && bStart < aEnd) {
        return true; // Time conflict found
      }
    }
  }
  
  return false; // No conflicts
}

// Helper function to calculate timeRange if not present
function calculateTimeRange(section) {
  try {
    if (section.time && section.time.start && section.time.end) {
      return [timeToMinutes(section.time.start), timeToMinutes(section.time.end)];
    } else if (section.time && typeof section.time === 'string' && section.time.includes('-')) {
      const [startTime, endTime] = section.time.split('-').map(t => t.trim());
      return [timeToMinutes(startTime), timeToMinutes(endTime)];
    }
  } catch (error) {
    console.error('Error calculating timeRange:', error);
  }
  return [0, 0];
}

/**
 * Calculate schedule score based on user preferences
 * @param {Array} schedule - Array of course sections
 * @param {Object} preferences - User preferences
 * @returns {number} Calculated score
 */
function calculateScheduleScore(schedule, preferences) {
  let score = 50; // Base score
  
  const totalDays = countUniqueDays(schedule);
  const totalGaps = calculateTotalGaps(schedule);
  const earliestStart = getEarliestStart(schedule);
  const latestEnd = getLatestEnd(schedule);
  
  // Apply preference-based scoring
  if (preferences.preferOffDays) {
    // Prefer schedules with fewer total class days
    const offDaysScore = (5 - totalDays) * 15;
    score += Math.max(0, offDaysScore);
  }
  
  if (preferences.preferFewerGaps) {
    // Prefer schedules with fewer gaps between classes
    const gapScore = Math.max(0, 20 - totalGaps);
    score += gapScore;
  }
  
  if (preferences.preferEarlyFinish) {
    // Prefer schedules that end earlier
    const earlyEndTime = timeToMinutes('14:00'); // 2 PM
    if (latestEnd <= earlyEndTime) {
      score += 25;
    } else {
      score += Math.max(0, 25 - (latestEnd - earlyEndTime) / 30);
    }
  }
  
  if (preferences.preferLateStart) {
    // Prefer schedules that start later
    const lateStartTime = timeToMinutes('10:00'); // 10 AM
    if (earliestStart >= lateStartTime) {
      score += 25;
    } else {
      score += Math.max(0, 25 - (lateStartTime - earliestStart) / 30);
    }
  }
  
  // If no preferences are selected, use default scoring
  if (!preferences.preferOffDays && !preferences.preferFewerGaps && !preferences.preferEarlyFinish && !preferences.preferLateStart) {
    score = calculateDefaultScore(schedule);
  }
  
  return Math.round(score);
}

/**
 * Calculate default score when no preferences are selected
 * @param {Array} schedule - Array of course sections
 * @returns {number} Default score
 */
function calculateDefaultScore(schedule) {
  let score = 50; // Base score
  
  // Prioritize fewer time gaps (less breaks between classes)
  const totalGaps = calculateTotalGaps(schedule);
  score += Math.max(0, 200 - totalGaps); // Max 200 points for no gaps
  
  // Fewer days is better (more free days)
  const totalDays = countUniqueDays(schedule);
  score += (5 - totalDays) * 10;
  
  // Earlier finish time is better
  const latestEnd = getLatestEnd(schedule);
  const idealEnd = timeToMinutes('15:00');
  if (latestEnd <= idealEnd) {
    score += 20;
  } else {
    score += Math.max(0, 20 - (latestEnd - idealEnd) / 30);
  }
  
  return Math.round(score);
}

/**
 * Count unique days in a schedule
 * @param {Array} schedule - Array of course sections
 * @returns {number} Number of unique days
 */
function countUniqueDays(schedule) {
  const allDays = new Set();
  schedule.forEach(section => {
    if (section.days && Array.isArray(section.days)) {
      section.days.forEach(day => allDays.add(day));
    }
  });
  return allDays.size;
}

/**
 * Calculate total gaps between classes in a schedule
 * @param {Array} schedule - Array of course sections
 * @returns {number} Total gap time in minutes
 */
function calculateTotalGaps(schedule) {
  if (schedule.length <= 1) return 0;
  
  // Group by day and calculate gaps
  const dailySchedules = {};
  schedule.forEach(section => {
    section.days.forEach(day => {
      if (!dailySchedules[day]) {
        dailySchedules[day] = [];
      }
      dailySchedules[day].push({
        start: section.timeRange[0],
        end: section.timeRange[1]
      });
    });
  });
  
  let totalGaps = 0;
  Object.values(dailySchedules).forEach(daySchedule => {
    // Sort by start time
    daySchedule.sort((a, b) => a.start - b.start);
    
    // Calculate gaps between consecutive classes
    for (let i = 0; i < daySchedule.length - 1; i++) {
      const gap = daySchedule[i + 1].start - daySchedule[i].end;
      if (gap > 0) {
        totalGaps += gap;
      }
    }
  });
  
  return totalGaps;
}

/**
 * Get earliest start time in a schedule
 * @param {Array} schedule - Array of course sections
 * @returns {number} Earliest start time in minutes
 */
function getEarliestStart(schedule) {
  return Math.min(...schedule.map(section => section.timeRange[0]));
}

/**
 * Get latest end time in a schedule
 * @param {Array} schedule - Array of course sections
 * @returns {number} Latest end time in minutes
 */
function getLatestEnd(schedule) {
  return Math.max(...schedule.map(section => section.timeRange[1]));
}

/**
 * Convert time string to minutes since midnight
 * @param {string} timeStr - Time string in HH:MM format
 * @returns {number} Minutes since midnight
 */
function timeToMinutes(timeStr) {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
}

/**
 * Convert minutes since midnight to time string
 * @param {number} minutes - Minutes since midnight
 * @returns {string} Time string in HH:MM format
 */
function minutesToTime(minutes) {
  if (minutes === undefined || minutes === null || isNaN(minutes)) {
    return 'N/A';
  }
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
}

/**
 * Format schedule for API response
 * @param {Array} schedule - Array of course sections
 * @returns {Object} Formatted schedule data
 */
function formatScheduleForResponse(schedule) {
  if (!schedule || schedule.length === 0) {
    console.log('⚠️ formatScheduleForResponse: Empty schedule provided');
    return {
      courses: [],
      totalCredits: 0,
      totalDays: 0,
      totalGaps: 0,
      earliestStart: 'N/A',
      latestEnd: 'N/A'
    };
  }
  
  
  const formattedCourses = [];
  
  schedule.forEach((section, index) => {
    // Helper function to format time
    const formatTime = (sec) => {
      // Prefer timeRange (in minutes) which is always set by groupSectionsByCourse
      if (sec.timeRange && sec.timeRange.length >= 2) {
        return `${minutesToTime(sec.timeRange[0])}-${minutesToTime(sec.timeRange[1])}`;
      }
      // Fallback to time object
      if (sec.time && sec.time.start && sec.time.end) {
        return `${sec.time.start}-${sec.time.end}`;
      }
      return 'Time not available';
    };
    
    
    if (section.type === 'theory' && section.isPaired && section.practicalSection) {
      // Theory section with practical - create separate entries
      
      // Add theory section
      formattedCourses.push({
        crn: section.crn,
        code: section.code,
        name: section.name,
        instructor: section.instructor,
        days: section.days,
        time: formatTime(section),
        credits: section.credits,
        room: section.room,
        building: section.building,
        section: section.section,
        activity: section.activity,
        type: 'theory',
        isPaired: true
      });
      
      // Add practical section as separate entry
      formattedCourses.push({
        crn: section.practicalSection.crn,
        code: section.code, // Same course code
        name: section.name, // Same course name
        instructor: section.practicalSection.instructor,
        days: section.practicalSection.days,
        time: formatTime(section.practicalSection),
        credits: section.practicalSection.credits,
        room: section.practicalSection.room,
        building: section.practicalSection.building,
        section: section.practicalSection.section,
        activity: section.practicalSection.activity,
        type: 'practical',
        isPaired: true
      });
    } else {
      // Regular section (unpaired theory or practical)
      
      formattedCourses.push({
        crn: section.crn,
        code: section.code,
        name: section.name,
        instructor: section.instructor,
        days: section.days,
        time: formatTime(section),
        credits: section.credits,
        room: section.room,
        building: section.building,
        section: section.section,
        activity: section.activity,
        type: section.type || 'regular',
        isPaired: section.isPaired || false
      });
    }
  });
  
  return {
    courses: formattedCourses,
    totalCredits: schedule.reduce((sum, section) => sum + section.credits, 0),
    totalDays: countUniqueDays(schedule),
    totalGaps: calculateTotalGaps(schedule),
    earliestStart: minutesToTime(getEarliestStart(schedule)),
    latestEnd: minutesToTime(getLatestEnd(schedule))
  };
}

module.exports = {
  generateSchedules,
  groupSectionsByCourse,
  generateCartesianProduct,
  hasTimeConflict,
  calculateScheduleScore,
  countUniqueDays,
  calculateTotalGaps,
  getEarliestStart,
  getLatestEnd,
  timeToMinutes,
  minutesToTime,
  formatScheduleForResponse
};


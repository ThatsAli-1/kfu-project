const Course = require('../models/Course');

/**
 * Pair theory and practical classes based on section numbers
 * نظري section + 40 = عملي section
 * @param {Array} courses - Array of course objects
 * @returns {Array} Array of paired course objects
 */
function pairTheoryAndPractical(courses) {
  const pairedCourses = [];
  const processedCRNs = new Set();
  
  // Group courses by course code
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
    
    // Group by section number
    const sectionsByNumber = {};
    courseSections.forEach(course => {
      const sectionNum = course.section || '0';
      if (!sectionsByNumber[sectionNum]) {
        sectionsByNumber[sectionNum] = { نظري: null, عملي: null };
      }
      
      // Determine if this is theory or practical based on activity or section number
      if (course.activity === 'عملي' || (course.section && parseInt(course.section) > 40)) {
        sectionsByNumber[sectionNum].عملي = course;
      } else {
        sectionsByNumber[sectionNum].نظري = course;
      }
    });
    
    // Create pairs
    Object.keys(sectionsByNumber).forEach(sectionNum => {
      const section = sectionsByNumber[sectionNum];
      const theorySection = parseInt(sectionNum);
      const practicalSection = theorySection + 40;
      
      // Find the corresponding practical section
      const practicalSectionKey = practicalSection.toString();
      const practicalSectionData = sectionsByNumber[practicalSectionKey];
      
      if (section.نظري && !processedCRNs.has(section.نظري.crn)) {
        const pairedCourse = {
          ...section.نظري,
          pairedWith: null,
          isPaired: false
        };
        
        // Check if there's a corresponding practical section
        if (practicalSectionData && practicalSectionData.عملي) {
          pairedCourse.pairedWith = practicalSectionData.عملي;
          pairedCourse.isPaired = true;
          processedCRNs.add(practicalSectionData.عملي.crn);
        }
        
        pairedCourses.push(pairedCourse);
        processedCRNs.add(section.نظري.crn);
      }
      
      // Add standalone practical sections if they don't have a theory pair
      if (section.عملي && !processedCRNs.has(section.عملي.crn)) {
        pairedCourses.push({
          ...section.عملي,
          pairedWith: null,
          isPaired: false
        });
        processedCRNs.add(section.عملي.crn);
      }
    });
  });
  
  return pairedCourses;
}

/**
 * Get paired sections for a specific course code
 * @param {string} courseCode - Course code
 * @returns {Promise<Object>} Paired sections
 */
async function getPairedSectionsForCourse(courseCode) {
  try {
    const courses = await Course.find({
      code: courseCode,
      isActive: true
    });
    
    if (courses.length === 0) {
      return { نظري: [], عملي: [], paired: [] };
    }
    
    // Group by activity type
    const نظري = courses.filter(course => 
      course.activity === 'نظري' || 
      (course.section && parseInt(course.section) <= 40)
    );
    
    const عملي = courses.filter(course => 
      course.activity === 'عملي' || 
      (course.section && parseInt(course.section) > 40)
    );
    
    // Create pairs
    const paired = [];
    نظري.forEach(theoryCourse => {
      const theorySection = parseInt(theoryCourse.section || '0');
      const practicalSection = theorySection + 40;
      
      const correspondingPractical = عملي.find(practicalCourse => 
        parseInt(practicalCourse.section || '0') === practicalSection
      );
      
      if (correspondingPractical) {
        paired.push({
          نظري: theoryCourse,
          عملي: correspondingPractical,
          sectionNumber: theorySection,
          isComplete: true
        });
      } else {
        paired.push({
          نظري: theoryCourse,
          عملي: null,
          sectionNumber: theorySection,
          isComplete: false
        });
      }
    });
    
    return { نظري, عملي, paired };
  } catch (error) {
    console.error('Error getting paired sections:', error);
    return { نظري: [], عملي: [], paired: [] };
  }
}

/**
 * Validate that a schedule includes both theory and practical for 4-credit courses
 * @param {Array} scheduleCourses - Array of courses in a schedule
 * @returns {Object} Validation result
 */
function validatePairedSchedule(scheduleCourses) {
  const validation = {
    isValid: true,
    missingPairs: [],
    warnings: []
  };
  
  // Group by course code
  const coursesByCode = {};
  scheduleCourses.forEach(course => {
    if (!coursesByCode[course.code]) {
      coursesByCode[course.code] = [];
    }
    coursesByCode[course.code].push(course);
  });
  
  // Check each course code
  Object.keys(coursesByCode).forEach(courseCode => {
    const courseSections = coursesByCode[courseCode];
    const hasTheory = courseSections.some(course => 
      course.activity === 'نظري' || 
      (course.section && parseInt(course.section) <= 40)
    );
    const hasPractical = courseSections.some(course => 
      course.activity === 'عملي' || 
      (course.section && parseInt(course.section) > 40)
    );
    
    // For 4-credit courses, both theory and practical should be present
    const is4Credit = courseSections.some(course => course.credits === 4);
    if (is4Credit) {
      if (!hasTheory) {
        validation.missingPairs.push({
          courseCode,
          missing: 'نظري',
          message: `Missing theory section for ${courseCode}`
        });
        validation.isValid = false;
      }
      if (!hasPractical) {
        validation.missingPairs.push({
          courseCode,
          missing: 'عملي',
          message: `Missing practical section for ${courseCode}`
        });
        validation.isValid = false;
      }
    }
  });
  
  return validation;
}

module.exports = {
  pairTheoryAndPractical,
  getPairedSectionsForCourse,
  validatePairedSchedule
};




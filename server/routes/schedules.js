const express = require('express');
const Schedule = require('../models/Schedule');
const Course = require('../models/Course');
const { generateValidSchedules } = require('../utils/generateSchedulesFromReferences');
const { generateSchedules, formatScheduleForResponse, timeToMinutes } = require('../utils/generateSchedules');

const router = express.Router();

// @route   POST /api/schedules/generate
// @desc    Generate all possible schedules from course codes with preferences
// @access  Public
router.post('/generate', async (req, res) => {
  try {
    const { courseCodes, preferences = {} } = req.body;
    
    if (!courseCodes || !Array.isArray(courseCodes) || courseCodes.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Course codes array is required and must not be empty'
      });
    }

    console.log(`🔄 Generating schedules for course codes: ${courseCodes.join(', ')}`);
    console.log(`🎯 Preferences:`, preferences);
    
    // Validate course codes exist and get all sections
    const existingCourses = await Course.find({ 
      code: { $in: courseCodes },
      isActive: true 
    });
    
    console.log(`📚 Found ${existingCourses.length} courses for codes: ${courseCodes.join(', ')}`);
    
    const foundCodes = [...new Set(existingCourses.map(course => course.code))];
    const missingCodes = courseCodes.filter(code => !foundCodes.includes(code));
    
    if (missingCodes.length > 0) {
      return res.status(400).json({
        success: false,
        message: `The following course codes were not found: ${missingCodes.join(', ')}`,
        data: {
          foundCodes,
          missingCodes,
          totalFound: foundCodes.length,
          totalMissing: missingCodes.length
        }
      });
    }
    
    if (existingCourses.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No courses found. Please update the course data first.',
        data: {
          suggestion: 'Use POST /api/courses/updateData to fetch fresh course data from KFU'
        }
      });
    }
    
    // Get all CRNs for the found course codes
    const allCRNs = existingCourses.map(course => course.crn);
    console.log(`🔢 CRNs to process: ${allCRNs.join(', ')}`);
    
    // Generate all possible schedules with preferences
    let schedules;
    try {
      schedules = await Schedule.generateSchedulesWithPreferences(allCRNs, preferences);
      console.log(`📅 Generated ${schedules.length} valid schedules`);
    } catch (error) {
      console.error('❌ Schedule generation error:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to generate schedules',
        error: error.message
      });
    }
    
    if (schedules.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid schedules found. All course combinations have time conflicts.',
        data: {
          totalCombinations: 0,
          validSchedules: 0,
          courses: existingCourses.map(course => ({
            crn: course.crn,
            code: course.code,
            name: course.name,
            time: course.timeDisplay,
            days: course.dayNames
          }))
        }
      });
    }
    
    // Format response
    const formattedSchedules = schedules.map((schedule, index) => ({
      id: index + 1,
      score: schedule.score,
      totalCredits: schedule.totalCredits,
      totalDays: schedule.totalDays,
      totalGaps: schedule.totalGaps,
      timeRange: `${schedule.earliestStart} - ${schedule.latestEnd}`,
      courses: schedule.courses.map(course => ({
        crn: course.crn,
        code: course.code,
        name: course.name,
        credits: course.credits,
        instructor: course.instructor,
        days: course.dayNames,
        time: course.timeDisplay,
        room: course.room,
        building: course.building
      })),
      dailySchedule: {
        Sunday: schedule.getDailySchedule('Sunday'),
        Monday: schedule.getDailySchedule('Monday'),
        Tuesday: schedule.getDailySchedule('Tuesday'),
        Wednesday: schedule.getDailySchedule('Wednesday'),
        Thursday: schedule.getDailySchedule('Thursday')
      }
    }));
    
    // Determine which preferences were applied
    const appliedPreferences = Object.keys(preferences).filter(key => preferences[key]);
    const preferenceApplied = appliedPreferences.length > 0 
      ? appliedPreferences.join(' + ') 
      : 'default scoring';
    
    console.log(`✅ Generated ${schedules.length} valid schedules with preferences: ${preferenceApplied}`);
    
    res.json({
      success: true,
      message: `Found ${schedules.length} valid schedule(s)`,
      data: {
        totalSchedules: schedules.length,
        schedules: formattedSchedules,
        bestSchedule: formattedSchedules[0], // Highest score
        preferenceApplied,
        courses: existingCourses.map(course => ({
          crn: course.crn,
          code: course.code,
          name: course.name,
          time: course.timeDisplay,
          days: course.dayNames
        }))
      }
    });
  } catch (error) {
    console.error('Schedule generation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate schedules',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @route   GET /api/schedules/validate
// @desc    Validate course codes without generating schedules
// @access  Public
router.get('/validate', async (req, res) => {
  try {
    const { courseCodes } = req.query;
    
    if (!courseCodes) {
      return res.status(400).json({
        success: false,
        message: 'Course codes parameter is required'
      });
    }
    
    const codeList = courseCodes.split(',').map(code => code.trim());
    
    // Check which course codes exist and get all sections
    const existingCourses = await Course.find({ 
      code: { $in: codeList },
      isActive: true 
    });
    
    const foundCodes = [...new Set(existingCourses.map(course => course.code))];
    const missingCodes = codeList.filter(code => !foundCodes.includes(code));
    
    // Group courses by code
    const coursesByCode = {};
    existingCourses.forEach(course => {
      if (!coursesByCode[course.code]) {
        coursesByCode[course.code] = [];
      }
      coursesByCode[course.code].push(course);
    });
    
    res.json({
      success: true,
      data: {
        totalRequested: codeList.length,
        found: foundCodes.length,
        missing: missingCodes.length,
        foundCodes,
        missingCodes,
        coursesByCode: Object.keys(coursesByCode).map(code => ({
          code,
          name: coursesByCode[code][0].name,
          sections: coursesByCode[code].map(course => ({
            crn: course.crn,
            instructor: course.instructor,
            time: course.timeDisplay,
            days: course.dayNames,
            room: course.room,
            building: course.building,
            section: course.section,
            activity: course.activity,
            credits: course.credits,
            code: course.code,
            name: course.name
          }))
        }))
      }
    });
  } catch (error) {
    console.error('Course code validation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to validate course codes',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @route   POST /api/schedules/conflicts
// @desc    Check for conflicts between specific courses
// @access  Public
router.post('/conflicts', async (req, res) => {
  try {
    const { crns } = req.body;
    
    if (!crns || !Array.isArray(crns) || crns.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'At least 2 CRNs are required to check for conflicts'
      });
    }
    
    const courses = await Course.findByCRNs(crns);
    
    if (courses.length !== crns.length) {
      return res.status(400).json({
        success: false,
        message: 'Some CRNs were not found'
      });
    }
    
    const conflicts = [];
    
    // Check for conflicts between all pairs
    for (let i = 0; i < courses.length; i++) {
      for (let j = i + 1; j < courses.length; j++) {
        if (courses[i].hasConflict(courses[j])) {
          conflicts.push({
            course1: {
              crn: courses[i].crn,
              code: courses[i].code,
              name: courses[i].name,
              time: courses[i].timeDisplay,
              days: courses[i].dayNames
            },
            course2: {
              crn: courses[j].crn,
              code: courses[j].code,
              name: courses[j].name,
              time: courses[j].timeDisplay,
              days: courses[j].dayNames
            },
            conflictDays: courses[i].days.filter(day => courses[j].days.includes(day))
          });
        }
      }
    }
    
    res.json({
      success: true,
      data: {
        hasConflicts: conflicts.length > 0,
        totalConflicts: conflicts.length,
        conflicts
      }
    });
  } catch (error) {
    console.error('Conflict check error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to check for conflicts',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @route   GET /api/schedules/suggestions
// @desc    Get course suggestions based on partial CRN or code
// @access  Public
router.get('/suggestions', async (req, res) => {
  try {
    const { query, limit = 10 } = req.query;
    
    if (!query || query.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Query parameter is required and must be at least 2 characters'
      });
    }
    
    const courses = await Course.find({
      isActive: true,
      $or: [
        { crn: { $regex: query, $options: 'i' } },
        { code: { $regex: query, $options: 'i' } },
        { name: { $regex: query, $options: 'i' } }
      ]
    })
    .limit(parseInt(limit))
    .sort({ code: 1, crn: 1 });
    
    const suggestions = courses.map(course => ({
      crn: course.crn,
      code: course.code,
      name: course.name,
      instructor: course.instructor,
      time: course.timeDisplay,
      days: course.dayNames,
      credits: course.credits
    }));
    
    res.json({
      success: true,
      data: {
        query,
        suggestions,
        total: suggestions.length
      }
    });
  } catch (error) {
    console.error('Suggestions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get suggestions',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @route   POST /api/schedules/generateFromReferences
// @desc    Generate all possible schedules from reference numbers (أرقام مرجعية)
// @access  Public
router.post('/generateFromReferences', async (req, res) => {
  try {
    const { referenceNumbers, preferences = {} } = req.body;
    
    if (!referenceNumbers || !Array.isArray(referenceNumbers) || referenceNumbers.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Reference numbers array is required and must not be empty'
      });
    }

    console.log(`🔄 Generating schedules for reference numbers: ${referenceNumbers.join(', ')}`);
    console.log(`🎯 Preferences:`, preferences);
    
    // Get courses by reference numbers (CRNs)
    const existingCourses = await Course.find({ 
      crn: { $in: referenceNumbers },
      isActive: true 
    });
    
    console.log(`📚 Found ${existingCourses.length} courses for reference numbers: ${referenceNumbers.join(', ')}`);
    
    if (existingCourses.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No courses found for the provided reference numbers',
        data: {
          referenceNumbers,
          totalFound: 0
        }
      });
    }

    // Group courses by course code
    const courseGroups = {};
    existingCourses.forEach(course => {
      if (!courseGroups[course.code]) {
        courseGroups[course.code] = {
          code: course.code,
          name: course.name,
          sections: []
        };
      }
      
      // Convert to the format expected by the algorithm
      courseGroups[course.code].sections.push({
        reference: course.crn,
        code: course.code,
        name: course.name,
        days: course.dayNames, // Already normalized to English
        start: course.time.start,
        end: course.time.end,
        instructor: course.instructor,
        room: course.room,
        building: course.building,
        credits: course.credits
      });
    });

    const courses = Object.values(courseGroups);
    console.log(`📚 Grouped into ${courses.length} courses`);
    
    // Generate all valid schedules
    const result = generateValidSchedules(courses, { maxResults: 50 });
    
    if (result.validSchedules.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid schedules found. All course combinations have time conflicts.',
        data: {
          totalGenerated: result.totalGenerated,
          totalValid: result.totalValid,
          conflicts: result.conflicts,
          courses: courses.map(course => ({
            code: course.code,
            name: course.name,
            sections: course.sections.map(section => ({
              reference: section.reference,
              days: section.days,
              time: `${section.start}-${section.end}`,
              instructor: section.instructor
            }))
          }))
        }
      });
    }

    // Format response
    const formattedSchedules = result.validSchedules.map((schedule, index) => ({
      id: index + 1,
      totalDays: schedule.totalDays,
      timeRange: schedule.timeRange,
      earliestStart: schedule.earliestStart,
      latestEnd: schedule.latestEnd,
      courses: schedule.combination.map(section => ({
        reference: section.reference,
        code: section.code,
        name: section.name,
        days: section.days,
        time: `${section.start}-${section.end}`,
        instructor: section.instructor,
        room: section.room,
        building: section.building,
        credits: section.credits
      }))
    }));

    console.log(`✅ Generated ${result.validSchedules.length} valid schedules from ${result.totalGenerated} combinations`);

    res.json({
      success: true,
      message: `Found ${result.validSchedules.length} valid schedule(s)`,
      data: {
        totalGenerated: result.totalGenerated,
        totalValid: result.totalValid,
        conflicts: result.conflicts,
        schedules: formattedSchedules,
        bestSchedule: formattedSchedules[0], // First schedule (no specific scoring yet)
        courses: courses.map(course => ({
          code: course.code,
          name: course.name,
          sections: course.sections.map(section => ({
            reference: section.reference,
            days: section.days,
            time: `${section.start}-${section.end}`,
            instructor: section.instructor
          }))
        }))
      }
    });
  } catch (error) {
    console.error('Schedule generation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate schedules',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @route   GET /api/schedules/validateReferences
// @desc    Validate reference numbers and return course information
// @access  Public
router.get('/validateReferences', async (req, res) => {
  try {
    const { referenceNumbers } = req.query;
    
    if (!referenceNumbers) {
      return res.status(400).json({
        success: false,
        message: 'Reference numbers parameter is required'
      });
    }

    const numbers = referenceNumbers.split(',').map(num => num.trim()).filter(num => num);
    
    if (numbers.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid reference numbers provided'
      });
    }

    console.log(`🔍 Validating reference numbers: ${numbers.join(', ')}`);
    
    // Get courses by reference numbers (CRNs)
    const existingCourses = await Course.find({ 
      crn: { $in: numbers },
      isActive: true 
    });
    
    console.log(`📚 Found ${existingCourses.length} courses for reference numbers: ${numbers.join(', ')}`);
    
    if (existingCourses.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No courses found for the provided reference numbers',
        data: {
          referenceNumbers: numbers,
          totalFound: 0
        }
      });
    }

    // Group courses by course code
    const courseGroups = {};
    existingCourses.forEach(course => {
      if (!courseGroups[course.code]) {
        courseGroups[course.code] = {
          code: course.code,
          name: course.name,
          sections: []
        };
      }
      
      courseGroups[course.code].sections.push({
        reference: course.crn,
        code: course.code,
        name: course.name,
        days: course.dayNames, // Already normalized to English
        time: `${course.time.start}-${course.time.end}`,
        instructor: course.instructor,
        room: course.room,
        building: course.building,
        credits: course.credits
      });
    });

    const courses = Object.values(courseGroups);
    const foundNumbers = [...new Set(existingCourses.map(course => course.crn))];
    const missingNumbers = numbers.filter(num => !foundNumbers.includes(num));
    
    console.log(`✅ Validation complete: ${foundNumbers.length} found, ${missingNumbers.length} missing`);

    res.json({
      success: true,
      message: `Found ${foundNumbers.length} reference numbers`,
      data: {
        totalFound: foundNumbers.length,
        totalMissing: missingNumbers.length,
        foundNumbers,
        missingNumbers,
        courses
      }
    });
  } catch (error) {
    console.error('Validation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to validate reference numbers',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @route   GET /api/schedules/validateCourseCodes
// @desc    Validate course codes and return all available CRNs for each course
// @access  Public
router.get('/validateCourseCodes', async (req, res) => {
  try {
    const { courseCodes } = req.query;
    
    if (!courseCodes) {
      return res.status(400).json({
        success: false,
        message: 'Course codes parameter is required'
      });
    }

    const codeList = courseCodes.split(',').map(code => code.trim()).filter(code => code);
    
    if (codeList.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid course codes provided'
      });
    }

    console.log(`🔍 Validating course codes: ${codeList.join(', ')}`);
    
    // Get all courses for the provided course codes
    const existingCourses = await Course.find({ 
      code: { $in: codeList },
      isActive: true 
    });
    
    console.log(`📚 Found ${existingCourses.length} courses for codes: ${codeList.join(', ')}`);
    
    if (existingCourses.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No courses found for the provided course codes',
        data: {
          courseCodes: codeList,
          totalFound: 0
        }
      });
    }

    // Group courses by course code
    const courseGroups = {};
    existingCourses.forEach(course => {
      if (!courseGroups[course.code]) {
        courseGroups[course.code] = {
          code: course.code,
          name: course.name,
          sections: []
        };
      }
      
      courseGroups[course.code].sections.push({
        crn: course.crn,
        instructor: course.instructor,
        time: `${course.time.start}-${course.time.end}`,
        days: course.dayNames,
        room: course.room,
        building: course.building,
        credits: course.credits,
        section: course.section,
        activity: course.activity
      });
    });

    const foundCodes = Object.keys(courseGroups);
    const missingCodes = codeList.filter(code => !foundCodes.includes(code));
    
    console.log(`✅ Validation complete: ${foundCodes.length} found, ${missingCodes.length} missing`);

    res.json({
      success: true,
      message: `Found ${foundCodes.length} course codes`,
      data: {
        totalFound: foundCodes.length,
        totalMissing: missingCodes.length,
        foundCodes,
        missingCodes,
        courses: Object.values(courseGroups)
      }
    });
  } catch (error) {
    console.error('Course code validation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to validate course codes',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @route   POST /api/schedules/generateFromCourseCodes
// @desc    Generate all possible schedules from course codes
// @access  Public
router.post('/generateFromCourseCodes', async (req, res) => {
  try {
    const { courseCodes, preferences = {} } = req.body;
    
    if (!courseCodes || !Array.isArray(courseCodes) || courseCodes.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Course codes array is required and must not be empty'
      });
    }

    console.log(`🔄 Generating schedules for course codes: ${courseCodes.join(', ')}`);
    console.log(`🎯 Preferences:`, preferences);
    
    // Get all courses for the provided course codes
    const existingCourses = await Course.find({ 
      code: { $in: courseCodes },
      isActive: true 
    });
    
    console.log(`📚 Found ${existingCourses.length} courses for codes: ${courseCodes.join(', ')}`);
    
    if (existingCourses.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No courses found for the provided course codes',
        data: {
          courseCodes,
          totalFound: 0
        }
      });
    }

    // Group courses by course code
    const courseGroups = {};
    existingCourses.forEach(course => {
      if (!courseGroups[course.code]) {
        courseGroups[course.code] = {
          code: course.code,
          name: course.name,
          sections: []
        };
      }
      
      // Convert to the format expected by the algorithm
      courseGroups[course.code].sections.push({
        reference: course.crn,
        code: course.code,
        name: course.name,
        days: course.dayNames,
        start: course.time.start,
        end: course.time.end,
        instructor: course.instructor,
        room: course.room,
        building: course.building,
        credits: course.credits,
        section: course.section,
        activity: course.activity
      });
    });

    const courses = Object.values(courseGroups);
    console.log(`📚 Grouped into ${courses.length} courses`);
    
    // Convert to individual course objects for the new generateSchedules function
    const individualCourses = [];
    courses.forEach(course => {
      course.sections.forEach(section => {
        // Calculate timeRange for conflict detection
        let timeRange = [0, 0];
        try {
          if (section.start && section.end) {
            const startMinutes = timeToMinutes(section.start);
            const endMinutes = timeToMinutes(section.end);
            timeRange = [startMinutes, endMinutes];
          }
        } catch (error) {
          console.error('Error calculating timeRange for section:', section.reference, error);
        }
        
        individualCourses.push({
          crn: section.reference,
          code: section.code,
          name: section.name,
          instructor: section.instructor,
          days: section.days,
          time: {
            start: section.start,
            end: section.end
          },
          timeRange: timeRange, // Add timeRange for conflict detection
          credits: section.credits,
          room: section.room,
          building: section.building,
          section: section.section || '',
          activity: section.activity || ''
        });
      });
    });
    
    // Generate all valid schedules with pairing logic
    const result = generateSchedules(individualCourses, preferences, { maxResults: 50 });
    
    if (result.validSchedules.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid schedules found. All course combinations have time conflicts.',
        data: {
          totalGenerated: result.totalGenerated,
          totalValid: result.totalValid,
          conflicts: result.conflicts,
          courses: courses.map(course => ({
            code: course.code,
            name: course.name,
            sections: course.sections.map(section => ({
              reference: section.reference,
              days: section.days,
              time: `${section.start}-${section.end}`,
              instructor: section.instructor
            }))
          }))
        }
      });
    }

    // Format response using formatScheduleForResponse
    const formattedSchedules = result.validSchedules.map((schedule, index) => {
      const formatted = formatScheduleForResponse(schedule.combination);
      return {
        id: index + 1,
        score: schedule.score,
        totalDays: formatted.totalDays,
        totalCredits: formatted.totalCredits,
        timeRange: formatted.earliestStart + ' - ' + formatted.latestEnd,
        earliestStart: formatted.earliestStart,
        latestEnd: formatted.latestEnd,
        courses: formatted.courses
      };
    });

    console.log(`✅ Generated ${result.validSchedules.length} valid schedules from ${result.totalGenerated} combinations`);

    // Set UTF-8 encoding header
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    
    res.json({
      success: true,
      message: `Found ${result.validSchedules.length} valid schedule(s)`,
      data: {
        totalGenerated: result.totalGenerated,
        totalValid: result.totalValid,
        conflicts: result.conflicts,
        schedules: formattedSchedules,
        bestSchedule: formattedSchedules[0], // First schedule (no specific scoring yet)
        courses: courses.map(course => ({
          code: course.code,
          name: course.name,
          sections: course.sections.map(section => ({
            reference: section.reference,
            days: section.days,
            time: `${section.start}-${section.end}`,
            instructor: section.instructor
          }))
        }))
      }
    });
  } catch (error) {
    console.error('Schedule generation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate schedules',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

module.exports = router;

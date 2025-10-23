const express = require('express');
const Course = require('../models/Course');
const scraper = require('../utils/scraper');

const router = express.Router();

// @route   GET /api/courses
// @desc    Get all courses with optional filters
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { 
      search, 
      department, 
      level, 
      instructor, 
      semester, 
      year,
      page = 1, 
      limit = 50 
    } = req.query;

    // Build query
    const query = { isActive: true };
    
    if (search) {
      query.$or = [
        { code: { $regex: search, $options: 'i' } },
        { name: { $regex: search, $options: 'i' } },
        { crn: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (department) {
      query.department = { $regex: department, $options: 'i' };
    }
    
    if (level) {
      query.level = level;
    }
    
    if (instructor) {
      query.instructor = { $regex: instructor, $options: 'i' };
    }
    
    if (semester) {
      query.semester = semester;
    }
    
    if (year) {
      query.year = parseInt(year);
    }

    // Get courses with pagination
    const courses = await Course.find(query)
      .sort({ code: 1, crn: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    // Get total count
    const total = await Course.countDocuments(query);

    res.json({
      success: true,
      data: {
        courses,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total,
          limit: parseInt(limit)
        }
      }
    });
  } catch (error) {
    console.error('Courses fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch courses',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @route   GET /api/courses/search
// @desc    Search courses by CRN or code
// @access  Public
router.get('/search', async (req, res) => {
  try {
    const { crns, codes } = req.query;
    
    if (!crns && !codes) {
      return res.status(400).json({
        success: false,
        message: 'CRNs or codes parameter is required'
      });
    }

    let query = { isActive: true };
    
    if (crns) {
      const crnList = crns.split(',').map(crn => crn.trim());
      query.crn = { $in: crnList };
    }
    
    if (codes) {
      const codeList = codes.split(',').map(code => code.trim());
      query.code = { $in: codeList };
    }

    const courses = await Course.find(query);

    res.json({
      success: true,
      data: { courses }
    });
  } catch (error) {
    console.error('Course search error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search courses',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @route   GET /api/courses/departments
// @desc    Get all departments
// @access  Public
router.get('/departments', async (req, res) => {
  try {
    const departments = await Course.distinct('department', { 
      isActive: true,
      department: { $exists: true, $ne: null, $ne: '' }
    });
    
    res.json({
      success: true,
      data: { departments: departments.sort() }
    });
  } catch (error) {
    console.error('Departments fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch departments',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @route   GET /api/courses/levels
// @desc    Get all course levels
// @access  Public
router.get('/levels', async (req, res) => {
  try {
    const levels = await Course.distinct('level', { isActive: true });
    
    res.json({
      success: true,
      data: { levels: levels.sort() }
    });
  } catch (error) {
    console.error('Levels fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch course levels',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @route   POST /api/courses/updateData
// @desc    Update course data from KFU website
// @access  Public
router.post('/updateData', async (req, res) => {
  try {
    const { semester = '144720', college = '09', gender = '11' } = req.body;
    
    console.log('🔄 Starting data update...');
    
    // Scrape data from KFU
    const courses = await scraper.scrapeKFUData(semester, college, gender);
    
    if (courses.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No courses found. Please check the parameters.'
      });
    }
    
    // Clear existing data
    await Course.deleteMany({});
    console.log('🗑️ Cleared existing courses');
    
    // Insert new data
    const insertedCourses = await Course.insertMany(courses);
    console.log(`✅ Inserted ${insertedCourses.length} courses`);
    
    res.json({
      success: true,
      message: 'Course data updated successfully',
      data: {
        coursesCount: insertedCourses.length,
        semester,
        college,
        gender,
        lastUpdated: new Date()
      }
    });
  } catch (error) {
    console.error('Data update error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update course data',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @route   GET /api/courses/stats
// @desc    Get course statistics
// @access  Public
router.get('/stats', async (req, res) => {
  try {
    const totalCourses = await Course.countDocuments({ isActive: true });
    const totalDepartments = await Course.distinct('department').then(depts => depts.length);
    const totalInstructors = await Course.distinct('instructor').then(insts => insts.length);
    
    const levelStats = await Course.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$level', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);
    
    const departmentStats = await Course.aggregate([
      { $match: { isActive: true, department: { $exists: true, $ne: null, $ne: '' } } },
      { $group: { _id: '$department', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);
    
    res.json({
      success: true,
      data: {
        totalCourses,
        totalDepartments,
        totalInstructors,
        levelStats,
        departmentStats
      }
    });
  } catch (error) {
    console.error('Stats fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

module.exports = router;

const mongoose = require('mongoose');
const Course = require('../models/Course');

async function checkSections() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/kfu-schedule-builder');
    console.log('✅ Connected to MongoDB');

    // Check courses with sections
    const coursesWithSections = await Course.find({
      section: { $exists: true, $ne: '' }
    }).limit(10);
    
    console.log(`\n📚 Courses with sections (${coursesWithSections.length}):`);
    coursesWithSections.forEach(course => {
      console.log(`- CRN: ${course.crn}, Code: ${course.code}, Section: ${course.section}, Activity: ${course.activity}`);
    });

    // Check 4-credit courses
    const fourCreditCourses = await Course.find({
      credits: 4
    }).limit(10);
    
    console.log(`\n📚 4-credit courses (${fourCreditCourses.length}):`);
    fourCreditCourses.forEach(course => {
      console.log(`- CRN: ${course.crn}, Code: ${course.code}, Section: ${course.section || 'N/A'}, Activity: ${course.activity || 'N/A'}`);
    });

    // Check for نظري/عملي pairs
    const theoryCourses = await Course.find({
      activity: 'نظري'
    }).limit(5);
    
    console.log(`\n📚 Theory courses (${theoryCourses.length}):`);
    theoryCourses.forEach(course => {
      console.log(`- CRN: ${course.crn}, Code: ${course.code}, Section: ${course.section}, Activity: ${course.activity}`);
    });

    const practicalCourses = await Course.find({
      activity: 'عملي'
    }).limit(5);
    
    console.log(`\n📚 Practical courses (${practicalCourses.length}):`);
    practicalCourses.forEach(course => {
      console.log(`- CRN: ${course.crn}, Code: ${course.code}, Section: ${course.section}, Activity: ${course.activity}`);
    });

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

checkSections();




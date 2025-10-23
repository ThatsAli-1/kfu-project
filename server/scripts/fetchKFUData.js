const mongoose = require('mongoose');
const Course = require('../models/Course');
const scraper = require('../utils/scraper');

async function fetchKFUData() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/kfu-schedule-builder');
    console.log('✅ Connected to MongoDB');

    console.log('🔄 Fetching real KFU course data...');
    
    // Scrape data from KFU
    const courses = await scraper.scrapeKFUData('144720', '09', '11');
    
    if (courses.length === 0) {
      console.log('❌ No courses found. Please check the KFU website.');
      process.exit(1);
    }
    
    console.log(`📚 Found ${courses.length} courses from KFU`);
    
    // Clear existing data
    await Course.deleteMany({});
    console.log('🗑️ Cleared existing courses');
    
    // Insert new data with duplicate handling
    let insertedCourses;
    try {
      insertedCourses = await Course.insertMany(courses, { ordered: false });
      console.log(`✅ Inserted ${insertedCourses.length} courses`);
    } catch (error) {
      if (error.code === 11000) {
        // Handle duplicate key errors
        console.log(`⚠️ Some courses had duplicate CRNs, but ${error.result.insertedCount} courses were inserted successfully`);
        insertedCourses = error.result.insertedDocs || [];
      } else {
        throw error;
      }
    }
    
    // Show summary
    const courseCodes = [...new Set(insertedCourses.map(c => c.code))];
    console.log('\n📊 Course Summary:');
    console.log(`- Total courses: ${insertedCourses.length}`);
    console.log(`- Unique course codes: ${courseCodes.length}`);
    console.log(`- Available course codes: ${courseCodes.slice(0, 10).join(', ')}${courseCodes.length > 10 ? '...' : ''}`);
    
    // Show some examples
    console.log('\n📖 Sample courses:');
    insertedCourses.slice(0, 5).forEach(course => {
      console.log(`- ${course.code}: ${course.name} (CRN: ${course.crn}) - ${course.timeDisplay} ${course.dayNames.join(',')}`);
    });
    
    console.log('\n🎯 You can now test with real KFU course codes!');
    console.log('Try course codes like: 0901-204, 0911-221, 0924-420, etc.');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error fetching KFU data:', error);
    process.exit(1);
  }
}

fetchKFUData();

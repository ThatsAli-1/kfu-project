const mongoose = require('mongoose');
const Course = require('../models/Course');

async function testData() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/kfu-schedule-builder');
    console.log('✅ Connected to MongoDB');

    // Check total courses
    const totalCourses = await Course.countDocuments();
    console.log(`📚 Total courses in database: ${totalCourses}`);

    if (totalCourses === 0) {
      console.log('❌ No courses found! Run: npm run seed-sample');
      process.exit(1);
    }

    // Check specific course codes
    const testCodes = ['0921-110', '0921-120', '0921-130'];
    
    for (const code of testCodes) {
      const courses = await Course.find({ code, isActive: true });
      console.log(`📖 ${code}: ${courses.length} sections found`);
      
      if (courses.length > 0) {
        courses.forEach(course => {
          console.log(`   - CRN ${course.crn}: ${course.timeDisplay} ${course.dayNames.join(',')} (${course.instructor})`);
        });
      }
    }

    // Test the findByCRNs method
    const allCourses = await Course.find({ isActive: true });
    const allCRNs = allCourses.map(c => c.crn);
    console.log(`\n🔢 All CRNs: ${allCRNs.join(', ')}`);

    const foundCourses = await Course.findByCRNs(allCRNs.slice(0, 3));
    console.log(`✅ findByCRNs test: Found ${foundCourses.length} courses`);

    console.log('\n🎯 Database is ready for testing!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error testing data:', error);
    process.exit(1);
  }
}

testData();

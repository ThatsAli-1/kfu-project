const mongoose = require('mongoose');
const Course = require('../models/Course');

async function checkCourses() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/kfu-schedule-builder');
    console.log('✅ Connected to MongoDB');

    // Check for the specific course codes
    const requestedCodes = ['0921-324', '0911-221', '0922-322', '0921-320', '0921-323'];
    
    console.log('\n🔍 Checking requested course codes:');
    for (const code of requestedCodes) {
      const courses = await Course.find({ code: code, isActive: true });
      console.log(`\n📚 ${code}:`);
      if (courses.length > 0) {
        console.log(`   ✅ Found ${courses.length} sections`);
        courses.forEach(course => {
          console.log(`   - CRN: ${course.crn}, Instructor: ${course.instructor}, Time: ${course.timeDisplay}`);
        });
      } else {
        console.log(`   ❌ Not found`);
      }
    }

    // Get all available course codes
    console.log('\n📋 All available course codes:');
    const allCourses = await Course.find({ isActive: true }).distinct('code');
    console.log(`Total unique course codes: ${allCourses.length}`);
    
    // Show first 20 course codes
    console.log('\nFirst 20 course codes:');
    allCourses.slice(0, 20).forEach(code => {
      console.log(`- ${code}`);
    });

    // Check for similar codes
    console.log('\n🔍 Looking for similar codes to 0911-221:');
    const similarCodes = allCourses.filter(code => 
      code.includes('0911') || code.includes('221')
    );
    console.log('Similar codes found:', similarCodes);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

checkCourses();


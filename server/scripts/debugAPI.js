const mongoose = require('mongoose');
const Course = require('../models/Course');

async function debugAPI() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/kfu-schedule-builder');
    console.log('✅ Connected to MongoDB');

    const courseCodes = ['0921-323', '0921-324', '0921-320', '0922-322', '0921-321'];
    console.log(`🔍 Testing course codes: ${courseCodes.join(', ')}`);

    // Test the exact query used in the API
    const existingCourses = await Course.find({ 
      code: { $in: courseCodes },
      isActive: true 
    });
    
    console.log(`📚 Found ${existingCourses.length} courses`);
    
    if (existingCourses.length > 0) {
      console.log('✅ Courses found:');
      existingCourses.forEach(course => {
        console.log(`  - ${course.code}: ${course.name} (CRN: ${course.crn})`);
      });
    } else {
      console.log('❌ No courses found');
      
      // Check if courses exist without isActive filter
      const allCourses = await Course.find({ code: { $in: courseCodes } });
      console.log(`📊 Total courses (including inactive): ${allCourses.length}`);
      
      // Check each course code individually
      for (const code of courseCodes) {
        const courses = await Course.find({ code });
        console.log(`  ${code}: ${courses.length} courses`);
      }
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

debugAPI();


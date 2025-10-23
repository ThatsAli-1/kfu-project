const mongoose = require('mongoose');
const Course = require('../models/Course');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/kfu-schedule-builder', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

async function checkCourseNames() {
  try {
    console.log('🔍 Checking course names in database...');
    
    const courses = await Course.find({ 
      code: { $in: ['0921-320', '0921-321', '0921-323', '0921-324', '0922-322'] } 
    }).limit(10);
    
    console.log(`📝 Found ${courses.length} courses`);
    
    courses.forEach((course, index) => {
      console.log(`\n📝 Course ${index + 1}:`);
      console.log(`   Code: ${course.code}`);
      console.log(`   Name: "${course.name}"`);
      console.log(`   CRN: ${course.crn}`);
      console.log(`   Instructor: "${course.instructor}"`);
    });
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    mongoose.connection.close();
  }
}

checkCourseNames();

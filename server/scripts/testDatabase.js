const mongoose = require('mongoose');
const Course = require('../models/Course');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/kfu-schedule-builder', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

async function testDatabase() {
  try {
    console.log('🔍 Testing database connection...');
    
    // Test the exact query that the API uses
    const course = await Course.findOne({ code: '0921-323' });
    
    if (course) {
      console.log(`✅ Found course: ${course.code}`);
      console.log(`📝 Course name: "${course.name}"`);
      console.log(`📝 Course name length: ${course.name.length}`);
      console.log(`📝 Course name bytes: ${Buffer.from(course.name, 'utf8').toString('hex')}`);
      
      // Test if the name contains Arabic characters
      const hasArabic = /[\u0600-\u06FF]/.test(course.name);
      console.log(`📝 Contains Arabic: ${hasArabic}`);
      
      // Test the exact response format
      const response = {
        code: course.code,
        name: course.name,
        instructor: course.instructor,
        time: course.timeDisplay,
        days: course.dayNames,
        room: course.room,
        building: course.building
      };
      
      console.log('\n📋 API Response format:');
      console.log(JSON.stringify(response, null, 2));
      
    } else {
      console.log('❌ Course not found');
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    mongoose.connection.close();
  }
}

testDatabase();


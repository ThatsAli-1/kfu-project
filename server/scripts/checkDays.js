const mongoose = require('mongoose');
const Course = require('../models/Course');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/kfu-schedule-builder', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

async function checkDays() {
  try {
    console.log('🔍 Checking course days in database...');
    
    const course = await Course.findOne({ code: '0921-320' });
    
    if (course) {
      console.log(`📝 Course: ${course.code} - ${course.name}`);
      console.log(`📝 Raw days in database: [${course.days.join(', ')}]`);
      console.log(`📝 Day names (virtual): [${course.dayNames.join(', ')}]`);
      
      // Check each day individually
      course.days.forEach((day, index) => {
        console.log(`📝 Day ${index}: "${day}" -> "${course.dayNames[index]}"`);
      });
      
    } else {
      console.log('❌ Course not found');
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    mongoose.connection.close();
  }
}

checkDays();


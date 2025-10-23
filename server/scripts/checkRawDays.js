const mongoose = require('mongoose');
const Course = require('../models/Course');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/kfu-schedule-builder', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

async function checkRawDays() {
  try {
    console.log('🔍 Checking raw day codes in database...');
    
    const courses = await Course.find({ code: '0921-320' });
    
    console.log(`📝 Found ${courses.length} courses for 0921-320`);
    
    courses.forEach((course, index) => {
      console.log(`\n📝 Course ${index + 1}:`);
      console.log(`   CRN: ${course.crn}`);
      console.log(`   Raw days: [${course.days.join(', ')}]`);
      console.log(`   Day names: [${course.dayNames.join(', ')}]`);
      console.log(`   Time: ${course.timeDisplay}`);
      console.log(`   Instructor: ${course.instructor}`);
      
      // Show what each day code should be
      course.days.forEach((day, dayIndex) => {
        const dayMap = {
          'ح': 'Sunday',
          'ن': 'Monday', 
          'ث': 'Tuesday',
          'ر': 'Wednesday',
          'خ': 'Thursday'
        };
        console.log(`   Day ${dayIndex}: "${day}" -> "${dayMap[day] || 'UNKNOWN'}"`);
      });
    });
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    mongoose.connection.close();
  }
}

checkRawDays();


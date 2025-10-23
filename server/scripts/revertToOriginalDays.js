const mongoose = require('mongoose');
const Course = require('../models/Course');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/kfu-schedule-builder', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

async function revertToOriginalDays() {
  try {
    console.log('🔧 Reverting to original day codes...');
    
    // Fix 0921-320 courses back to original day codes
    const courses = await Course.find({ code: '0921-320' });
    
    console.log(`📝 Found ${courses.length} courses for 0921-320`);
    
    // Revert to original day codes based on your data
    const originalDays = {
      '70446': ['ح', 'ث'], // Sunday, Tuesday
      '70447': ['ح', 'ث'], // Sunday, Tuesday  
      '70448': ['ن', 'ر'], // Monday, Wednesday
      '70451': ['ن', 'ر'], // Monday, Wednesday
      '70454': ['ح', 'خ']  // Sunday, Thursday
    };
    
    for (let i = 0; i < courses.length; i++) {
      const course = courses[i];
      const originalDayCode = originalDays[course.crn];
      
      if (originalDayCode) {
        console.log(`\n📝 Course ${i + 1} (CRN: ${course.crn}):`);
        console.log(`   Current days: [${course.days.join(', ')}]`);
        console.log(`   Original days: [${originalDayCode.join(', ')}]`);
        
        await Course.updateOne(
          { _id: course._id },
          { $set: { days: originalDayCode } }
        );
        console.log(`   ✅ Reverted to: [${originalDayCode.join(', ')}]`);
      }
    }
    
    console.log('\n🎉 Day codes reverted to original!');
    
    // Verify the fix
    console.log('\n🔍 Verifying the fix...');
    const updatedCourses = await Course.find({ code: '0921-320' });
    updatedCourses.forEach((course, index) => {
      console.log(`📝 Course ${index + 1}:`);
      console.log(`   Raw days: [${course.days.join(', ')}]`);
      console.log(`   Day names: [${course.dayNames.join(', ')}]`);
    });
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    mongoose.connection.close();
  }
}

revertToOriginalDays();

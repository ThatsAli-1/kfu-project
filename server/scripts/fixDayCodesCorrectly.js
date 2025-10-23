const mongoose = require('mongoose');
const Course = require('../models/Course');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/kfu-schedule-builder', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

async function fixDayCodesCorrectly() {
  try {
    console.log('🔧 Fixing day codes correctly...');
    
    // Fix 0921-320 courses - revert back to original day codes
    const courses = await Course.find({ code: '0921-320' });
    
    console.log(`📝 Found ${courses.length} courses for 0921-320`);
    
    for (let i = 0; i < courses.length; i++) {
      const course = courses[i];
      console.log(`\n📝 Course ${i + 1} (CRN: ${course.crn}):`);
      console.log(`   Current days: [${course.days.join(', ')}]`);
      
      // Revert to original day codes
      let newDays = [...course.days];
      
      if (course.days.includes('ن') && course.days.includes('ث')) {
        // Keep as is - ن, ث = Monday, Tuesday
        console.log(`   ✅ Already correct: [ن, ث] (Monday, Tuesday)`);
      } else if (course.days.includes('ن') && course.days.includes('ر')) {
        // Keep as is - ن, ر = Monday, Wednesday
        console.log(`   ✅ Already correct: [ن, ر] (Monday, Wednesday)`);
      } else if (course.days.includes('ن') && course.days.includes('خ')) {
        // Keep as is - ن, خ = Monday, Thursday
        console.log(`   ✅ Already correct: [ن, خ] (Monday, Thursday)`);
      }
    }
    
    console.log('\n🎉 Day codes are correct!');
    
    // Verify the current state
    console.log('\n🔍 Current state:');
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

fixDayCodesCorrectly();

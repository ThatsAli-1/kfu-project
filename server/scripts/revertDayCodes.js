const mongoose = require('mongoose');
const Course = require('../models/Course');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/kfu-schedule-builder', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

async function revertDayCodes() {
  try {
    console.log('🔧 Reverting day codes in database...');
    
    // Fix 0921-320 courses back to original day codes
    const courses = await Course.find({ code: '0921-320' });
    
    console.log(`📝 Found ${courses.length} courses for 0921-320`);
    
    for (let i = 0; i < courses.length; i++) {
      const course = courses[i];
      console.log(`\n📝 Course ${i + 1} (CRN: ${course.crn}):`);
      console.log(`   Current days: [${course.days.join(', ')}]`);
      
      // Revert the day codes back to original
      let newDays = [...course.days];
      
      if (course.days.includes('ح') && course.days.includes('ث')) {
        // ح, ث should be ن, ث (Monday, Tuesday)
        newDays = ['ن', 'ث'];
        console.log(`   Reverting: [ح, ث] -> [ن, ث] (Monday, Tuesday)`);
      } else if (course.days.includes('ح') && course.days.includes('ر')) {
        // ح, ر should be ن, ر (Monday, Wednesday)  
        newDays = ['ن', 'ر'];
        console.log(`   Reverting: [ح, ر] -> [ن, ر] (Monday, Wednesday)`);
      } else if (course.days.includes('ح') && course.days.includes('خ')) {
        // ح, خ should be ن, خ (Monday, Thursday)
        newDays = ['ن', 'خ'];
        console.log(`   Reverting: [ح, خ] -> [ن, خ] (Monday, Thursday)`);
      }
      
      if (JSON.stringify(newDays) !== JSON.stringify(course.days)) {
        await Course.updateOne(
          { _id: course._id },
          { $set: { days: newDays } }
        );
        console.log(`   ✅ Reverted to: [${newDays.join(', ')}]`);
      } else {
        console.log(`   ✅ Already correct: [${newDays.join(', ')}]`);
      }
    }
    
    console.log('\n🎉 Day codes reverted!');
    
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

revertDayCodes();


const mongoose = require('mongoose');
const Course = require('../models/Course');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/kfu-schedule-builder', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

async function fixDayCodes() {
  try {
    console.log('🔧 Fixing day codes in database...');
    
    // Fix 0921-320 courses
    const courses = await Course.find({ code: '0921-320' });
    
    console.log(`📝 Found ${courses.length} courses for 0921-320`);
    
    for (let i = 0; i < courses.length; i++) {
      const course = courses[i];
      console.log(`\n📝 Course ${i + 1} (CRN: ${course.crn}):`);
      console.log(`   Current days: [${course.days.join(', ')}]`);
      
      // Fix the day codes based on the correct mapping
      let newDays = [...course.days];
      
      if (course.days.includes('ن') && course.days.includes('ث')) {
        // ن, ث should be ح, ث (Sunday, Tuesday)
        newDays = ['ح', 'ث'];
        console.log(`   Fixing: [ن, ث] -> [ح, ث] (Sunday, Tuesday)`);
      } else if (course.days.includes('ن') && course.days.includes('ر')) {
        // ن, ر should be ح, ر (Sunday, Wednesday)  
        newDays = ['ح', 'ر'];
        console.log(`   Fixing: [ن, ر] -> [ح, ر] (Sunday, Wednesday)`);
      } else if (course.days.includes('ن') && course.days.includes('خ')) {
        // ن, خ should be ح, خ (Sunday, Thursday)
        newDays = ['ح', 'خ'];
        console.log(`   Fixing: [ن, خ] -> [ح, خ] (Sunday, Thursday)`);
      }
      
      if (JSON.stringify(newDays) !== JSON.stringify(course.days)) {
        await Course.updateOne(
          { _id: course._id },
          { $set: { days: newDays } }
        );
        console.log(`   ✅ Updated to: [${newDays.join(', ')}]`);
      } else {
        console.log(`   ✅ Already correct: [${newDays.join(', ')}]`);
      }
    }
    
    console.log('\n🎉 Day codes fix completed!');
    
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

fixDayCodes();


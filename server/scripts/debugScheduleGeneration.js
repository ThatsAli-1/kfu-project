const mongoose = require('mongoose');
const Course = require('../models/Course');
const { generateSchedules } = require('../utils/generateSchedules');

async function debugScheduleGeneration() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/kfu-schedule-builder');
    console.log('✅ Connected to MongoDB');

    // Get courses for 0921-323
    const courses = await Course.find({
      code: '0921-323',
      isActive: true
    });

    console.log(`\n📚 Found ${courses.length} courses for 0921-323:`);
    courses.forEach(course => {
      console.log(`- CRN: ${course.crn}, Section: ${course.section}, Activity: ${course.activity}, Credits: ${course.credits}`);
    });

    // Test the schedule generation
    console.log('\n🔄 Testing schedule generation...');
    const result = generateSchedules(courses, {}, { maxResults: 3 });
    
    console.log(`\n📅 Generated ${result.validSchedules.length} schedules:`);
    result.validSchedules.forEach((schedule, index) => {
      console.log(`\nSchedule ${index + 1}:`);
      console.log(`- Total Credits: ${schedule.totalCredits}`);
      console.log(`- Time Range: ${schedule.earliestStart} - ${schedule.latestEnd}`);
      console.log(`- Courses: ${schedule.combination.length}`);
      
      schedule.combination.forEach(course => {
        console.log(`  - CRN: ${course.crn}, Section: ${course.section}, Activity: ${course.activity}, Type: ${course.type || 'unknown'}, Credits: ${course.credits}`);
        if (course.isPaired && course.practicalSection) {
          console.log(`    ↳ Paired with عملي: CRN ${course.practicalSection.crn}, Section ${course.practicalSection.section}`);
        }
      });
    });

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

debugScheduleGeneration();
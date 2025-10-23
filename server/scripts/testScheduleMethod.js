const mongoose = require('mongoose');
const Course = require('../models/Course');
const Schedule = require('../models/Schedule');

async function testScheduleMethod() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/kfu-schedule-builder');
    console.log('✅ Connected to MongoDB');

    const courseCodes = ['0921-323', '0921-324', '0921-320', '0922-322', '0921-321'];
    const preferences = {
      offDays: true,
      fewerGaps: false,
      earlyFinish: false,
      lateStart: false
    };

    console.log(`🧪 Testing Schedule.generateSchedulesWithPreferences`);
    console.log(`📚 Course codes: ${courseCodes.join(', ')}`);
    console.log(`🎯 Preferences:`, preferences);

    try {
      const schedules = await Schedule.generateSchedulesWithPreferences(courseCodes, preferences);
      console.log(`✅ Success! Generated ${schedules.length} schedules`);
      
      if (schedules.length > 0) {
        console.log('\n🏆 Top 3 schedules:');
        schedules.slice(0, 3).forEach((schedule, index) => {
          console.log(`\n${index + 1}. Score: ${schedule.score}`);
          console.log(`   Days: ${schedule.totalDays}, Gaps: ${schedule.totalGaps}min`);
          console.log(`   Time: ${schedule.earliestStart} - ${schedule.latestEnd}`);
          console.log(`   Courses:`);
          schedule.courses.forEach(course => {
            console.log(`     - ${course.code}: ${course.name}`);
            console.log(`       ${course.days.join(',')} ${course.timeRange[0]}-${course.timeRange[1]} (${course.instructor})`);
          });
        });
      }
    } catch (error) {
      console.error('❌ Schedule generation error:', error.message);
      console.error('Stack trace:', error.stack);
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Test error:', error);
    process.exit(1);
  }
}

testScheduleMethod();


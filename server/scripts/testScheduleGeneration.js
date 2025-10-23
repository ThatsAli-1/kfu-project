const mongoose = require('mongoose');
const Course = require('../models/Course');
const { generateSchedules } = require('../utils/generateSchedules');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/kfu-schedule-builder', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

async function testScheduleGeneration() {
  try {
    console.log('🔍 Testing schedule generation...');
    
    // Get courses like the API does
    const existingCourses = await Course.find({ 
      code: { $in: ['0921-320'] },
      isActive: true 
    });
    
    console.log(`📚 Found ${existingCourses.length} courses`);
    
    // Convert to individual course objects (same logic as API)
    const individualCourses = [];
    existingCourses.forEach(course => {
      individualCourses.push({
        crn: course.crn,
        code: course.code,
        name: course.name,
        instructor: course.instructor,
        days: course.dayNames,
        time: {
          start: course.time.start,
          end: course.time.end
        },
        timeRange: [0, 0], // Simplified for testing
        credits: course.credits,
        room: course.room,
        building: course.building,
        section: course.section,
        activity: course.activity
      });
    });
    
    console.log(`📚 Created ${individualCourses.length} individual courses`);
    
    // Check first course
    const firstCourse = individualCourses[0];
    console.log(`\n📝 First course:`);
    console.log(`   CRN: ${firstCourse.crn}`);
    console.log(`   Code: ${firstCourse.code}`);
    console.log(`   Name: "${firstCourse.name}"`);
    console.log(`   Instructor: ${firstCourse.instructor}`);
    
    // Generate schedules
    console.log('\n🔄 Generating schedules...');
    const result = generateSchedules(individualCourses, {}, { maxResults: 1 });
    
    console.log(`📊 Generated ${result.schedules ? result.schedules.length : 0} schedules`);
    
    if (result && result.schedules && result.schedules.length > 0) {
      const firstSchedule = result.schedules[0];
      console.log(`\n📝 First schedule has ${firstSchedule.courses ? firstSchedule.courses.length : 0} courses:`);
      
      if (firstSchedule.courses && firstSchedule.courses.length > 0) {
        const firstCourse = firstSchedule.courses[0];
        console.log(`   First course in schedule:`);
        console.log(`     CRN: ${firstCourse.crn}`);
        console.log(`     Code: ${firstCourse.code}`);
        console.log(`     Name: "${firstCourse.name}"`);
        console.log(`     Instructor: ${firstCourse.instructor}`);
      }
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    mongoose.connection.close();
  }
}

testScheduleGeneration();
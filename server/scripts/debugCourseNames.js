const mongoose = require('mongoose');
const Course = require('../models/Course');
const { generateSchedules } = require('../utils/generateSchedules');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/kfu-schedule-builder', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

async function debugCourseNames() {
  try {
    console.log('🔍 Debugging course names in schedule generation...');
    
    // Get courses like the API does
    const existingCourses = await Course.find({ 
      code: { $in: ['0921-320', '0921-321'] },
      isActive: true 
    });
    
    console.log(`📚 Found ${existingCourses.length} courses`);
    
    // Group courses by course code (same logic as API)
    const courseGroups = {};
    existingCourses.forEach(course => {
      if (!courseGroups[course.code]) {
        courseGroups[course.code] = {
          code: course.code,
          name: course.name,
          sections: []
        };
      }
      
      courseGroups[course.code].sections.push({
        reference: course.crn,
        code: course.code,
        name: course.name,
        days: course.dayNames,
        start: course.time.start,
        end: course.time.end,
        instructor: course.instructor,
        room: course.room,
        building: course.building,
        credits: course.credits,
        section: course.section,
        activity: course.activity
      });
    });
    
    const courses = Object.values(courseGroups);
    console.log(`📚 Grouped into ${courses.length} courses`);
    
    // Convert to individual course objects (same logic as API)
    const individualCourses = [];
    courses.forEach(course => {
      course.sections.forEach(section => {
        individualCourses.push({
          crn: section.reference,
          code: section.code,
          name: section.name,
          instructor: section.instructor,
          days: section.days,
          time: {
            start: section.start,
            end: section.end
          },
          timeRange: [0, 0], // Simplified for testing
          credits: section.credits,
          room: section.room,
          building: section.building,
          section: section.section,
          activity: section.activity
        });
      });
    });
    
    console.log(`📚 Created ${individualCourses.length} individual courses`);
    
    // Check first few courses
    individualCourses.slice(0, 3).forEach((course, index) => {
      console.log(`\n📝 Course ${index + 1}:`);
      console.log(`   CRN: ${course.crn}`);
      console.log(`   Code: ${course.code}`);
      console.log(`   Name: "${course.name}"`);
      console.log(`   Instructor: ${course.instructor}`);
    });
    
    // Generate schedules
    console.log('\n🔄 Generating schedules...');
    const result = generateSchedules(individualCourses, {}, { maxResults: 1 });
    
    console.log(`📊 Generated ${result.schedules ? result.schedules.length : 0} schedules`);
    
    if (result && result.schedules && result.schedules.length > 0) {
      const firstSchedule = result.schedules[0];
      console.log(`\n📝 First schedule has ${firstSchedule.courses ? firstSchedule.courses.length : 0} courses:`);
      
      if (firstSchedule.courses) {
        firstSchedule.courses.forEach((course, index) => {
          console.log(`   Course ${index + 1}:`);
          console.log(`     CRN: ${course.crn}`);
          console.log(`     Code: ${course.code}`);
          console.log(`     Name: "${course.name}"`);
          console.log(`     Instructor: ${course.instructor}`);
        });
      }
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    mongoose.connection.close();
  }
}

debugCourseNames();

const mongoose = require('mongoose');
const Course = require('../models/Course');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/kfu-schedule-builder', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

async function testAPIResponse() {
  try {
    console.log('🔍 Testing API response formatting...');
    
    const existingCourses = await Course.find({ 
      code: '0921-320',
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
        crn: course.crn,
        instructor: course.instructor,
        time: course.timeDisplay,
        days: course.dayNames,
        room: course.room,
        building: course.building,
        section: course.section,
        activity: course.activity,
        credits: course.credits,
        code: course.code,
        name: course.name
      });
    });
    
    const courses = Object.values(courseGroups);
    
    console.log('\n📝 Course data:');
    console.log(`   Code: ${courses[0].code}`);
    console.log(`   Name: "${courses[0].name}"`);
    console.log(`   Name length: ${courses[0].name.length}`);
    console.log(`   Name bytes: ${Buffer.from(courses[0].name, 'utf8').toString('hex')}`);
    
    // Test JSON serialization
    const response = {
      success: true,
      message: 'Found 1 course codes',
      data: {
        totalFound: 1,
        totalMissing: 0,
        foundCodes: ['0921-320'],
        missingCodes: [],
        courses: courses
      }
    };
    
    const jsonString = JSON.stringify(response);
    console.log(`\n📝 JSON Response (first 200 chars):`);
    console.log(jsonString.substring(0, 200));
    
    // Test if the name is properly encoded in the response
    const nameInResponse = jsonString.match(/"name":"([^"]+)"/);
    if (nameInResponse) {
      console.log(`\n📝 Name in JSON: "${nameInResponse[1]}"`);
      console.log(`   Name bytes in JSON: ${Buffer.from(nameInResponse[1], 'utf8').toString('hex')}`);
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    mongoose.connection.close();
  }
}

testAPIResponse();

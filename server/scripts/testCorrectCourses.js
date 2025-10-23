const axios = require('axios');

async function testCorrectCourses() {
  try {
    console.log('🧪 Testing with CORRECT course codes...');
    
    // Use only the course codes that exist in the database
    const testData = {
      courseCodes: ['0921-323', '0921-324', '0921-320', '0922-322', '0921-321'],
      preferences: {
        offDays: true,
        fewerGaps: false,
        earlyFinish: false,
        lateStart: false
      }
    };
    
    console.log('📤 Sending request:', testData);
    
    const response = await axios.post('http://localhost:5000/api/schedules/generate', testData);
    
    console.log('✅ Success!');
    console.log('Status:', response.status);
    console.log('Total schedules:', response.data.data.totalSchedules);
    console.log('Best schedule score:', response.data.data.bestSchedule.score);
    console.log('Courses in best schedule:');
    response.data.data.bestSchedule.courses.forEach(course => {
      console.log(`  - ${course.code}: ${course.name} (${course.days.join(',')} ${course.time})`);
    });
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    }
  }
}

testCorrectCourses();


const axios = require('axios');

async function testReferenceNumbers() {
  try {
    console.log('🧪 Testing Reference Number-based Schedule Generation...');
    
    // Test with real reference numbers from the database
    const testData = {
      referenceNumbers: ['70446', '70447', '70448', '66197', '70461', '70493', '70495'],
      preferences: {
        offDays: true,
        fewerGaps: false,
        earlyFinish: false,
        lateStart: false
      }
    };
    
    console.log('📤 Sending request:', testData);
    
    const response = await axios.post('http://localhost:5000/api/schedules/generateFromReferences', testData);
    
    console.log('✅ Success!');
    console.log('Status:', response.status);
    console.log('Total Generated:', response.data.data.totalGenerated);
    console.log('Total Valid:', response.data.data.totalValid);
    console.log('Conflicts:', response.data.data.conflicts);
    
    if (response.data.data.schedules.length > 0) {
      console.log('\n🏆 Top 3 schedules:');
      response.data.data.schedules.slice(0, 3).forEach((schedule, index) => {
        console.log(`\n${index + 1}. Schedule ${schedule.id}`);
        console.log(`   Days: ${schedule.totalDays}, Time: ${schedule.timeRange}`);
        console.log(`   Courses:`);
        schedule.courses.forEach(course => {
          console.log(`     - ${course.code}: ${course.name}`);
          console.log(`       Ref: ${course.reference}, ${course.days.join(',')} ${course.time} (${course.instructor})`);
        });
      });
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    }
  }
}

testReferenceNumbers();

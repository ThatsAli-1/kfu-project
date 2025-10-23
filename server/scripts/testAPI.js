const axios = require('axios');

async function testAPI() {
  try {
    console.log('🧪 Testing API endpoint...');
    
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
    console.log('Data:', JSON.stringify(response.data, null, 2));
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    }
  }
}

testAPI();


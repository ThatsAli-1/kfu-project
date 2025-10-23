const axios = require('axios');

async function testValidation() {
  try {
    console.log('🧪 Testing Reference Number Validation...');
    
    const testNumbers = ['70446', '70447', '70448', '66197', '70461'];
    
    console.log('📤 Testing validation for:', testNumbers.join(', '));
    
    const response = await axios.get(`http://localhost:5000/api/schedules/validateReferences?referenceNumbers=${testNumbers.join(',')}`);
    
    console.log('✅ Success!');
    console.log('Status:', response.status);
    console.log('Total Found:', response.data.data.totalFound);
    console.log('Total Missing:', response.data.data.totalMissing);
    
    if (response.data.data.courses.length > 0) {
      console.log('\n📚 Found Courses:');
      response.data.data.courses.forEach((course, index) => {
        console.log(`\n${index + 1}. ${course.code} - ${course.name}`);
        console.log(`   Sections: ${course.sections.length}`);
        course.sections.forEach((section, sectionIndex) => {
          console.log(`     ${sectionIndex + 1}. Ref: ${section.reference}`);
          console.log(`         Time: ${section.time}`);
          console.log(`         Days: ${section.days.join(', ')}`);
          console.log(`         Instructor: ${section.instructor}`);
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

testValidation();

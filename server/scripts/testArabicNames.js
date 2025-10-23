const mongoose = require('mongoose');
const Course = require('../models/Course');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/kfu-schedule-builder', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

async function testArabicNames() {
  try {
    console.log('🔍 Testing Arabic names...');
    
    const course = await Course.findOne({ code: '0921-320' });
    
    if (course) {
      console.log('📝 Course found:');
      console.log(`   Code: ${course.code}`);
      console.log(`   Name: "${course.name}"`);
      console.log(`   Name length: ${course.name.length}`);
      console.log(`   Name bytes: ${Buffer.from(course.name, 'utf8').toString('hex')}`);
      
      // Test JSON serialization
      const jsonString = JSON.stringify(course);
      console.log(`   JSON: ${jsonString.substring(0, 200)}...`);
      
      // Test if the name is properly encoded
      const nameBytes = Buffer.from(course.name, 'utf8');
      console.log(`   Name as UTF-8 bytes: ${nameBytes.toString('hex')}`);
      
      // Test round-trip encoding
      const parsed = JSON.parse(jsonString);
      console.log(`   Parsed name: "${parsed.name}"`);
      
    } else {
      console.log('❌ Course not found');
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    mongoose.connection.close();
  }
}

testArabicNames();

const mongoose = require('mongoose');
const Course = require('../models/Course');

async function debugPairing() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/kfu-schedule-builder');
    console.log('✅ Connected to MongoDB');

    // Get courses for 0921-110
    const courses = await Course.find({
      code: '0921-110',
      isActive: true
    });

    console.log(`\n📚 Found ${courses.length} courses for 0921-110:`);
    courses.forEach(course => {
      console.log(`- CRN: ${course.crn}, Section: ${course.section}, Activity: ${course.activity}, Credits: ${course.credits}`);
    });

    // Test the pairing logic manually
    console.log('\n🔍 Testing pairing logic:');
    
    // Group by section number
    const sectionsByNumber = {};
    courses.forEach(course => {
      const sectionNum = course.section || '0';
      if (!sectionsByNumber[sectionNum]) {
        sectionsByNumber[sectionNum] = { نظري: null, عملي: null };
      }
      
      if (course.activity === 'عملي' || (course.section && parseInt(course.section) > 40)) {
        sectionsByNumber[sectionNum].عملي = course;
      } else {
        sectionsByNumber[sectionNum].نظري = course;
      }
    });
    
    console.log('\n📊 Sections by number:');
    Object.keys(sectionsByNumber).forEach(sectionNum => {
      const section = sectionsByNumber[sectionNum];
      console.log(`Section ${sectionNum}:`);
      console.log(`  نظري: ${section.نظري ? section.نظري.crn : 'None'}`);
      console.log(`  عملي: ${section.عملي ? section.عملي.crn : 'None'}`);
    });
    
    // Test pairing logic
    console.log('\n🔗 Testing pairing logic:');
    Object.keys(sectionsByNumber).forEach(sectionNum => {
      const section = sectionsByNumber[sectionNum];
      const theorySection = parseInt(sectionNum);
      const practicalSection = theorySection + 40;
      
      console.log(`\nSection ${sectionNum}:`);
      console.log(`  Theory section: ${theorySection}`);
      console.log(`  Expected practical section: ${practicalSection}`);
      
      if (section.نظري) {
        console.log(`  ✅ Found نظري: ${section.نظري.crn}`);
        
        // Find the corresponding practical section
        const practicalSectionKey = practicalSection.toString();
        const practicalSectionData = sectionsByNumber[practicalSectionKey];
        
        if (practicalSectionData && practicalSectionData.عملي) {
          console.log(`  ✅ Found paired عملي: ${practicalSectionData.عملي.crn}`);
          console.log(`  🎯 PAIR FOUND: نظري ${section.نظري.crn} + عملي ${practicalSectionData.عملي.crn}`);
        } else {
          console.log(`  ❌ No paired عملي found for section ${practicalSection}`);
        }
      }
    });

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

debugPairing();




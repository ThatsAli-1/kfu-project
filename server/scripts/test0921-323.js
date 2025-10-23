const mongoose = require('mongoose');
const Course = require('../models/Course');
const { getPairedSectionsForCourse } = require('../utils/coursePairing');

async function test0921_323() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/kfu-schedule-builder');
    console.log('✅ Connected to MongoDB');

    // Test pairing for 0921-323
    const result = await getPairedSectionsForCourse('0921-323');
    
    console.log('\n📚 Paired sections for 0921-323:');
    console.log(`نظري sections: ${result.نظري.length}`);
    console.log(`عملي sections: ${result.عملي.length}`);
    console.log(`Paired sections: ${result.paired.length}`);
    
    console.log('\n🔗 Pairing details:');
    result.paired.forEach((pair, index) => {
      console.log(`Pair ${index + 1}:`);
      console.log(`  نظري: Section ${pair.نظري.section}, CRN ${pair.نظري.crn}`);
      console.log(`  عملي: Section ${pair.عملي ? pair.عملي.section : 'None'}, CRN ${pair.عملي ? pair.عملي.crn : 'None'}`);
      console.log(`  Complete: ${pair.isComplete}`);
      console.log('');
    });

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

test0921_323();




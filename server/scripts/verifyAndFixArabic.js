const mongoose = require('mongoose');
const Course = require('../models/Course');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/kfu-schedule-builder', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

async function verifyAndFixArabic() {
  try {
    console.log('🔍 Checking current course names...');
    
    // Check current names
    const courses = await Course.find({ code: { $in: ['0921-320', '0921-321', '0921-323', '0921-324', '0922-322'] } });
    
    console.log('\n📋 Current course names:');
    courses.forEach(course => {
      console.log(`${course.code}: "${course.name}"`);
    });
    
    // Check if names are still corrupted
    const corruptedCourses = courses.filter(course => course.name.includes('?'));
    
    if (corruptedCourses.length > 0) {
      console.log('\n🔧 Found corrupted names, fixing...');
      
      const correctNames = {
        '0921-320': 'أمن الحاسب',
        '0921-321': 'نظم التشغيل', 
        '0921-323': 'معالجة الصور الرقمية',
        '0921-324': 'الذكاء الاصطناعي',
        '0922-322': 'المسؤولية المهنية'
      };
      
      for (const [code, correctName] of Object.entries(correctNames)) {
        const result = await Course.updateMany(
          { code: code },
          { $set: { name: correctName } }
        );
        console.log(`✅ Updated ${result.modifiedCount} documents for ${code} to "${correctName}"`);
      }
      
      // Verify the fix
      console.log('\n🔍 Verifying the fix...');
      const updatedCourses = await Course.find({ code: { $in: ['0921-320', '0921-321', '0921-323', '0921-324', '0922-322'] } });
      updatedCourses.forEach(course => {
        console.log(`${course.code}: "${course.name}"`);
      });
    } else {
      console.log('\n✅ All course names are already correct!');
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    mongoose.connection.close();
  }
}

verifyAndFixArabic();


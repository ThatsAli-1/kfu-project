const mongoose = require('mongoose');
const Course = require('../models/Course');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/kfu-schedule-builder', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

// Correct Arabic course names mapping
const correctNames = {
  '0921-320': 'أمن الحاسب',
  '0921-321': 'نظم التشغيل', 
  '0921-323': 'معالجة الصور الرقمية',
  '0921-324': 'الذكاء الاصطناعي',
  '0922-322': 'المسؤولية المهنية'
};

async function fixArabicNames() {
  try {
    console.log('🔧 Starting Arabic names fix...');
    
    for (const [code, correctName] of Object.entries(correctNames)) {
      console.log(`📝 Updating ${code} to "${correctName}"`);
      
      const result = await Course.updateMany(
        { code: code },
        { $set: { name: correctName } }
      );
      
      console.log(`✅ Updated ${result.modifiedCount} documents for ${code}`);
    }
    
    console.log('🎉 Arabic names fix completed!');
    
    // Verify the fix
    console.log('\n🔍 Verifying the fix...');
    for (const code of Object.keys(correctNames)) {
      const course = await Course.findOne({ code: code });
      if (course) {
        console.log(`✅ ${code}: "${course.name}"`);
      }
    }
    
  } catch (error) {
    console.error('❌ Error fixing Arabic names:', error);
  } finally {
    mongoose.connection.close();
  }
}

fixArabicNames();


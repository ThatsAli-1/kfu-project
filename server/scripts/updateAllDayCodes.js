const mongoose = require('mongoose');
const Course = require('../models/Course');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/kfu-schedule-builder', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

async function updateAllDayCodes() {
  try {
    console.log('🔧 Updating all day codes with correct mappings...');
    
    // Update 0921-320 courses
    const course320Updates = [
      { crn: '70446', days: ['ح', 'ث'] }, // Sunday, Tuesday
      { crn: '70447', days: ['ح', 'ث'] }, // Sunday, Tuesday
      { crn: '70448', days: ['ن', 'ر'] }, // Monday, Wednesday
      { crn: '70451', days: ['ن', 'ر'] }, // Monday, Wednesday
      { crn: '70454', days: ['ح', 'خ'] }  // Sunday, Thursday
    ];
    
    console.log('📝 Updating 0921-320 courses...');
    for (const update of course320Updates) {
      await Course.updateOne(
        { crn: update.crn },
        { $set: { days: update.days } }
      );
      console.log(`   ✅ Updated CRN ${update.crn}: [${update.days.join(', ')}]`);
    }
    
    // Update 0921-321 courses
    const course321Updates = [
      { crn: '66197', days: ['ح', 'خ'] }, // Sunday, Thursday
      { crn: '70459', days: ['ن', 'ر'] }, // Monday, Wednesday
      { crn: '70460', days: ['ث'] },      // Tuesday
      { crn: '70460', days: ['ر'] },      // Wednesday (second entry)
      { crn: '70461', days: ['ن', 'ر'] }, // Monday, Wednesday
      { crn: '70462', days: ['ح', 'خ'] }, // Sunday, Thursday
      { crn: '70463', days: ['ن', 'ر'] }, // Monday, Wednesday
      { crn: '70466', days: ['ث'] },      // Tuesday
      { crn: '70466', days: ['ر'] },      // Wednesday (second entry)
      { crn: '70467', days: ['ن', 'ر'] }, // Monday, Wednesday
      { crn: '75715', days: ['ن', 'ر'] }, // Monday, Wednesday
      { crn: '75718', days: ['ن', 'ر'] }, // Monday, Wednesday
      { crn: '66198', days: ['ح'] },      // Sunday
      { crn: '70469', days: ['ح'] },      // Sunday
      { crn: '70472', days: ['ن'] },      // Monday
      { crn: '70475', days: ['ر'] },      // Wednesday
      { crn: '70476', days: ['ح'] },      // Sunday
      { crn: '70477', days: ['ح'] },      // Sunday
      { crn: '70478', days: ['ن'] },      // Monday
      { crn: '70479', days: ['ر'] },      // Wednesday
      { crn: '75726', days: ['خ'] },      // Thursday
      { crn: '75728', days: ['خ'] }       // Thursday
    ];
    
    console.log('📝 Updating 0921-321 courses...');
    for (const update of course321Updates) {
      await Course.updateOne(
        { crn: update.crn },
        { $set: { days: update.days } }
      );
      console.log(`   ✅ Updated CRN ${update.crn}: [${update.days.join(', ')}]`);
    }
    
    // Update 0921-323 courses
    const course323Updates = [
      { crn: '64977', days: ['ن', 'ر'] }, // Monday, Wednesday
      { crn: '70485', days: ['ن', 'ر'] }, // Monday, Wednesday
      { crn: '70486', days: ['ح', 'خ'] }, // Sunday, Thursday
      { crn: '75735', days: ['ح', 'ث'] }, // Sunday, Tuesday
      { crn: '64978', days: ['ر'] },      // Wednesday
      { crn: '70487', days: ['ح'] },      // Sunday
      { crn: '70488', days: ['خ'] },      // Thursday
      { crn: '75736', days: ['خ'] }       // Thursday
    ];
    
    console.log('📝 Updating 0921-323 courses...');
    for (const update of course323Updates) {
      await Course.updateOne(
        { crn: update.crn },
        { $set: { days: update.days } }
      );
      console.log(`   ✅ Updated CRN ${update.crn}: [${update.days.join(', ')}]`);
    }
    
    // Update 0921-324 courses
    const course324Updates = [
      { crn: '64095', days: ['ن', 'ر'] }, // Monday, Wednesday
      { crn: '70493', days: ['ح', 'خ'] }, // Sunday, Thursday
      { crn: '70495', days: ['ح', 'ث'] }, // Sunday, Tuesday
      { crn: '75738', days: ['ح', 'ث'] }, // Sunday, Tuesday
      { crn: '64096', days: ['خ'] },      // Thursday
      { crn: '70501', days: ['خ'] },      // Thursday
      { crn: '70504', days: ['ح'] },      // Sunday
      { crn: '75739', days: ['ح'] }       // Sunday
    ];
    
    console.log('📝 Updating 0921-324 courses...');
    for (const update of course324Updates) {
      await Course.updateOne(
        { crn: update.crn },
        { $set: { days: update.days } }
      );
      console.log(`   ✅ Updated CRN ${update.crn}: [${update.days.join(', ')}]`);
    }
    
    // Update 0922-322 courses
    const course322Updates = [
      { crn: '66270', days: ['ح', 'ث'] }, // Sunday, Tuesday
      { crn: '75905', days: ['ن', 'ر'] }, // Monday, Wednesday
      { crn: '70584', days: ['ن', 'ر'] }, // Monday, Wednesday
      { crn: '70588', days: ['ح', 'خ'] }, // Sunday, Thursday
      { crn: '70590', days: ['ح', 'ث'] }  // Sunday, Tuesday
    ];
    
    console.log('📝 Updating 0922-322 courses...');
    for (const update of course322Updates) {
      await Course.updateOne(
        { crn: update.crn },
        { $set: { days: update.days } }
      );
      console.log(`   ✅ Updated CRN ${update.crn}: [${update.days.join(', ')}]`);
    }
    
    console.log('\n🎉 All day codes updated successfully!');
    
    // Verify the updates
    console.log('\n🔍 Verifying updates...');
    const allCourses = await Course.find({ 
      code: { $in: ['0921-320', '0921-321', '0921-323', '0921-324', '0922-322'] } 
    });
    
    console.log(`📊 Updated ${allCourses.length} courses total`);
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    mongoose.connection.close();
  }
}

updateAllDayCodes();

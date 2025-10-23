const mongoose = require('mongoose');
const Course = require('../models/Course');

// Sample course data for testing
const sampleCourses = [
  {
    crn: '12345',
    code: '0921-110',
    name: 'Introduction to Computer Science',
    credits: 3,
    instructor: 'Dr. Ahmed Al-Rashid',
    days: ['ن', 'ث'],
    time: {
      start: '09:00',
      end: '10:30'
    },
    room: 'A101',
    building: 'Computer Science',
    capacity: 30,
    enrolled: 0,
    semester: '144720',
    year: 2024,
    department: 'Computer Science',
    level: '100',
    isActive: true
  },
  {
    crn: '12346',
    code: '0921-110',
    name: 'Introduction to Computer Science',
    credits: 3,
    instructor: 'Dr. Sarah Al-Mansouri',
    days: ['ر', 'خ'],
    time: {
      start: '11:00',
      end: '12:30'
    },
    room: 'A102',
    building: 'Computer Science',
    capacity: 30,
    enrolled: 0,
    semester: '144720',
    year: 2024,
    department: 'Computer Science',
    level: '100',
    isActive: true
  },
  {
    crn: '12347',
    code: '0921-110',
    name: 'Introduction to Computer Science',
    credits: 3,
    instructor: 'Dr. Mohammed Al-Zahrani',
    days: ['ن', 'ث'],
    time: {
      start: '14:00',
      end: '15:30'
    },
    room: 'A103',
    building: 'Computer Science',
    capacity: 30,
    enrolled: 0,
    semester: '144720',
    year: 2024,
    department: 'Computer Science',
    level: '100',
    isActive: true
  },
  {
    crn: '12348',
    code: '0921-120',
    name: 'Programming Fundamentals',
    credits: 3,
    instructor: 'Dr. Fatima Al-Shehri',
    days: ['ن', 'ث'],
    time: {
      start: '10:00',
      end: '11:30'
    },
    room: 'B101',
    building: 'Computer Science',
    capacity: 25,
    enrolled: 0,
    semester: '144720',
    year: 2024,
    department: 'Computer Science',
    level: '100',
    isActive: true
  },
  {
    crn: '12349',
    code: '0921-120',
    name: 'Programming Fundamentals',
    credits: 3,
    instructor: 'Dr. Khalid Al-Otaibi',
    days: ['ر', 'خ'],
    time: {
      start: '13:00',
      end: '14:30'
    },
    room: 'B102',
    building: 'Computer Science',
    capacity: 25,
    enrolled: 0,
    semester: '144720',
    year: 2024,
    department: 'Computer Science',
    level: '100',
    isActive: true
  },
  {
    crn: '12350',
    code: '0921-130',
    name: 'Data Structures',
    credits: 3,
    instructor: 'Dr. Noura Al-Mutairi',
    days: ['ن', 'ث'],
    time: {
      start: '12:00',
      end: '13:30'
    },
    room: 'C101',
    building: 'Computer Science',
    capacity: 20,
    enrolled: 0,
    semester: '144720',
    year: 2024,
    department: 'Computer Science',
    level: '200',
    isActive: true
  },
  {
    crn: '12351',
    code: '0921-130',
    name: 'Data Structures',
    credits: 3,
    instructor: 'Dr. Abdulrahman Al-Sulaiman',
    days: ['ر', 'خ'],
    time: {
      start: '15:00',
      end: '16:30'
    },
    room: 'C102',
    building: 'Computer Science',
    capacity: 20,
    enrolled: 0,
    semester: '144720',
    year: 2024,
    department: 'Computer Science',
    level: '200',
    isActive: true
  }
];

async function seedSampleData() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/kfu-schedule-builder');
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await Course.deleteMany({});
    console.log('🗑️ Cleared existing courses');

    // Insert sample data
    const insertedCourses = await Course.insertMany(sampleCourses);
    console.log(`✅ Inserted ${insertedCourses.length} sample courses`);

    console.log('\n📚 Sample courses added:');
    console.log('- 0921-110: Introduction to Computer Science (3 sections)');
    console.log('- 0921-120: Programming Fundamentals (2 sections)');
    console.log('- 0921-130: Data Structures (2 sections)');
    console.log('\n🎯 You can now test with course codes: 0921-110, 0921-120, 0921-130');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding data:', error);
    process.exit(1);
  }
}

seedSampleData();

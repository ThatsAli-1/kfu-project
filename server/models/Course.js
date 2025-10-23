const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  crn: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  code: {
    type: String,
    required: true,
    trim: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  credits: {
    type: Number,
    required: true,
    min: 1,
    max: 6
  },
  instructor: {
    type: String,
    required: true,
    trim: true
  },
  days: [{
    type: String,
    enum: ['ح', 'ن', 'ث', 'ر', 'خ'], // Arabic day codes: ح=الأحد, ن=الاثنين, ث=الثلاثاء, ر=الأربعاء, خ=الخميس
    required: true
  }],
  time: {
    start: {
      type: String,
      required: true,
      match: /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/
    },
    end: {
      type: String,
      required: true,
      match: /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/
    }
  },
  room: {
    type: String,
    trim: true
  },
  building: {
    type: String,
    trim: true
  },
  capacity: {
    type: Number,
    default: 30
  },
  enrolled: {
    type: Number,
    default: 0
  },
  semester: {
    type: String,
    required: true
  },
  year: {
    type: Number,
    required: true
  },
  department: {
    type: String,
    trim: true
  },
  level: {
    type: String,
    enum: ['100', '200', '300', '400', '500', '600', '700', '800', '900'],
    default: '100'
  },
  section: {
    type: String,
    trim: true
  },
  activity: {
    type: String,
    enum: ['نظري', 'عملي', 'نشاط', 'محاضرة', 'تمرين'],
    default: 'نظري'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for formatted time display
courseSchema.virtual('timeDisplay').get(function() {
  return `${this.time.start} - ${this.time.end}`;
});

// Virtual for day names in English
courseSchema.virtual('dayNames').get(function() {
  const dayMap = {
    'ح': 'Sunday',    // الاحد
    'ن': 'Monday',    // الاثنين
    'ث': 'Tuesday',   // الثلاثاء
    'ر': 'Wednesday', // الاربعاء
    'خ': 'Thursday'   // الخميس
  };
  return this.days.map(day => dayMap[day] || day);
});

// Method to check if course has time conflict with another
courseSchema.methods.hasConflict = function(otherCourse) {
  // Check if they share any days
  const commonDays = this.days.filter(day => otherCourse.days.includes(day));
  if (commonDays.length === 0) return false;

  // Check time overlap
  const thisStart = this.timeToMinutes(this.time.start);
  const thisEnd = this.timeToMinutes(this.time.end);
  const otherStart = this.timeToMinutes(otherCourse.time.start);
  const otherEnd = this.timeToMinutes(otherCourse.time.end);

  return thisStart < otherEnd && otherStart < thisEnd;
};

// Helper method to convert time to minutes
courseSchema.methods.timeToMinutes = function(time) {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

// Static method to find courses by CRNs
courseSchema.statics.findByCRNs = function(crns) {
  return this.find({ 
    crn: { $in: crns },
    isActive: true 
  });
};

// Static method to get all unique course codes
courseSchema.statics.getUniqueCodes = function() {
  return this.distinct('code', { isActive: true });
};

// Static method to get courses by department
courseSchema.statics.getByDepartment = function(department) {
  return this.find({ 
    department: new RegExp(department, 'i'),
    isActive: true 
  });
};

// Static method to find paired sections (نظري + عملي)
courseSchema.statics.findPairedSections = function(courseCode, sectionNumber) {
  const theorySection = parseInt(sectionNumber);
  const practicalSection = theorySection + 40;
  
  return this.find({
    code: courseCode,
    $or: [
      { section: sectionNumber.toString() },
      { section: practicalSection.toString() }
    ],
    isActive: true
  });
};

// Static method to get all sections for a course with pairing info
courseSchema.statics.getCourseSectionsWithPairing = function(courseCode) {
  return this.find({
    code: courseCode,
    isActive: true
  }).then(courses => {
    // Group by section and identify pairs
    const sectionGroups = {};
    courses.forEach(course => {
      const section = course.section || '0';
      if (!sectionGroups[section]) {
        sectionGroups[section] = { نظري: null, عملي: null };
      }
      sectionGroups[section][course.activity] = course;
    });
    
    return sectionGroups;
  });
};

// Indexes for better performance (crn already indexed by unique: true)
courseSchema.index({ code: 1 });
courseSchema.index({ instructor: 1 });
courseSchema.index({ semester: 1, year: 1 });
courseSchema.index({ isActive: 1 });
courseSchema.index({ lastUpdated: 1 });

module.exports = mongoose.model('Course', courseSchema);

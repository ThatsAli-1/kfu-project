const axios = require('axios');
const cheerio = require('cheerio');
const moment = require('moment');

class KFUScraper {
  constructor() {
    this.baseURL = process.env.KFU_BASE_URL || 'https://ssb-ar.kfu.edu.sa/PROD_ar/ws';
    this.cache = new Map();
    this.cacheDuration = parseInt(process.env.CACHE_DURATION) || 3600000; // 1 hour
  }

  /**
   * Scrape KFU course data from the registration system
   * @param {string} semester - Semester code (e.g., '144720')
   * @param {string} college - College code (e.g., '09')
   * @param {string} gender - Gender code (e.g., '11')
   * @returns {Array} Array of course objects
   */
  async scrapeKFUData(semester = '144720', college = '09', gender = '11') {
    try {
      console.log(`🔄 Scraping KFU data for semester ${semester}, college ${college}, gender ${gender}`);
      
      const url = `${this.baseURL}?p_trm_code=${semester}&p_col_code=${college}&p_sex_code=${gender}`;
      
      // Check cache first
      const cacheKey = `${semester}-${college}-${gender}`;
      if (this.cache.has(cacheKey)) {
        const cached = this.cache.get(cacheKey);
        if (Date.now() - cached.timestamp < this.cacheDuration) {
          console.log('📋 Using cached data');
          return cached.data;
        }
      }
      
      // Fetch data from KFU
      const response = await axios.get(url, {
        timeout: 30000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
          'Accept-Language': 'ar,en-US;q=0.7,en;q=0.3',
          'Accept-Encoding': 'gzip, deflate, br',
          'Connection': 'keep-alive',
          'Upgrade-Insecure-Requests': '1'
        }
      });
      
      if (response.status !== 200) {
        throw new Error(`HTTP ${response.status}: Failed to fetch data from KFU`);
      }
      
      console.log('✅ Successfully fetched data from KFU');
      
      // Parse HTML
      const $ = cheerio.load(response.data);
      const courses = this.parseCourses($);
      
      console.log(`📚 Parsed ${courses.length} courses`);
      
      // Cache the results
      this.cache.set(cacheKey, {
        data: courses,
        timestamp: Date.now()
      });
      
      return courses;
      
    } catch (error) {
      console.error('❌ Scraping error:', error.message);
      throw new Error(`Failed to scrape KFU data: ${error.message}`);
    }
  }

  /**
   * Parse course data from HTML
   * @param {Object} $ - Cheerio instance
   * @returns {Array} Array of course objects
   */
  parseCourses($) {
    const courses = [];
    
    // Look for course table rows - KFU uses specific table structure
    const courseRows = $('table tr').filter((index, row) => {
      const $row = $(row);
      const cells = $row.find('td');
      
      // Check if this row has course data (has CRN, course code, etc.)
      if (cells.length >= 8) {
        const firstCell = cells.eq(0).text().trim();
        const secondCell = cells.eq(1).text().trim();
        
        // Check if first cell looks like a course code (e.g., "0901-204")
        const isCourseCode = firstCell.match(/^\d{4}-\d{3}$/);
        // Check if second cell looks like a CRN (e.g., "56920")
        const isCRN = secondCell.match(/^\d{5}$/);
        
        return isCourseCode || isCRN;
      }
      return false;
    });
    
    courseRows.each((index, row) => {
      try {
        const $row = $(row);
        const cells = $row.find('td');
        
        if (cells.length < 8) return; // Skip rows with insufficient data
        
        // Extract course information based on KFU table structure
        const code = this.cleanText(cells.eq(0).text()); // رقم المقرر
        const crn = this.cleanText(cells.eq(1).text()); // CRN
        const section = this.cleanText(cells.eq(2).text()); // الشعبة
        const status = this.cleanText(cells.eq(3).text()); // حالة الشعبة
        const name = this.cleanText(cells.eq(4).text()); // اسم المقرر
        const credits = parseInt(this.cleanText(cells.eq(5).text())) || 3; // ساعات
        const days = this.parseDays(this.cleanText(cells.eq(6).text())); // الأيام
        const activity = this.cleanText(cells.eq(7).text()); // النشاط
        const time = this.parseTime(this.cleanText(cells.eq(8).text())); // الوقت
        const instructor = this.cleanText(cells.eq(9).text()); // مدرس المادة
        
        // Skip if essential data is missing
        if (!crn || !code || !name || !time.start || !time.end) {
          return;
        }
        
        // Skip if course is not available
        if (status && status.includes('غير متاحه')) {
          return;
        }
        
        // Extract additional information
        const department = this.extractDepartment(code);
        const level = this.extractLevel(code);
        
        const course = {
          crn,
          code,
          name,
          credits,
          instructor: instructor || 'غير محدد',
          days,
          time,
          room: '', // Room info not available in this table
          building: '',
          section: section || '',
          activity: activity || 'نظري',
          department,
          level,
          semester: '144720',
          year: 2024,
          capacity: 30,
          enrolled: 0,
          isActive: true,
          lastUpdated: new Date()
        };
        
        courses.push(course);
        
      } catch (error) {
        console.warn(`⚠️ Error parsing row ${index}:`, error.message);
      }
    });
    
    return courses;
  }

  /**
   * Clean and normalize text
   * @param {string} text - Raw text
   * @returns {string} Cleaned text
   */
  cleanText(text) {
    if (!text) return '';
    return text.trim().replace(/\s+/g, ' ');
  }

  /**
   * Parse days from Arabic text
   * @param {string} daysText - Days text (e.g., "ن ث ر")
   * @returns {Array} Array of day codes
   */
  parseDays(daysText) {
    if (!daysText) return [];
    
    const dayMap = {
      'الأحد': 'ن',
      'الاثنين': 'ث',
      'الثلاثاء': 'ر',
      'الأربعاء': 'خ',
      'الخميس': 'ج',
      'الجمعة': 'ج',
      'ن': 'ن',
      'ث': 'ث',
      'ر': 'ر',
      'خ': 'خ',
      'ج': 'ج',
      'ح': 'ن', // Some systems use ح for Sunday
      'و': 'ث'  // Some systems use و for Monday
    };
    
    const days = daysText.split(/\s+/).map(day => {
      const cleanDay = day.trim();
      return dayMap[cleanDay] || cleanDay;
    }).filter(day => day && day.length === 1);
    
    return [...new Set(days)]; // Remove duplicates
  }

  /**
   * Parse time from text
   * @param {string} timeText - Time text (e.g., "09:00-10:15" or "0900 - 1015")
   * @returns {Object} Time object with start and end
   */
  parseTime(timeText) {
    if (!timeText) return { start: '', end: '' };
    
    // Handle KFU format: "0900 - 1015"
    const kfuTimeMatch = timeText.match(/(\d{2})(\d{2})\s*-\s*(\d{2})(\d{2})/);
    if (kfuTimeMatch) {
      const [, startHour, startMin, endHour, endMin] = kfuTimeMatch;
      return {
        start: `${startHour}:${startMin}`,
        end: `${endHour}:${endMin}`
      };
    }
    
    // Handle standard format: "09:00-10:15"
    const timeMatch = timeText.match(/(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})/);
    if (timeMatch) {
      return {
        start: this.formatTime(timeMatch[1]),
        end: this.formatTime(timeMatch[2])
      };
    }
    
    // Handle single time (assume 1.5 hour duration)
    const singleTimeMatch = timeText.match(/(\d{1,2}:\d{2})/);
    if (singleTimeMatch) {
      const start = this.formatTime(singleTimeMatch[1]);
      const end = this.addTime(start, 90); // Add 90 minutes
      return { start, end };
    }
    
    console.warn(`⚠️ Could not parse time: ${timeText}`);
    return { start: '', end: '' };
  }

  /**
   * Format time to HH:MM
   * @param {string} time - Time string
   * @returns {string} Formatted time
   */
  formatTime(time) {
    if (!time) return '';
    
    const [hours, minutes] = time.split(':');
    const h = parseInt(hours);
    const m = parseInt(minutes);
    
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
  }

  /**
   * Add minutes to time
   * @param {string} time - Time string (HH:MM)
   * @param {number} minutes - Minutes to add
   * @returns {string} New time string
   */
  addTime(time, minutes) {
    if (!time) return '';
    
    const [hours, mins] = time.split(':').map(Number);
    const totalMinutes = hours * 60 + mins + minutes;
    const newHours = Math.floor(totalMinutes / 60);
    const newMins = totalMinutes % 60;
    
    return `${newHours.toString().padStart(2, '0')}:${newMins.toString().padStart(2, '0')}`;
  }

  /**
   * Extract department from course code
   * @param {string} code - Course code
   * @returns {string} Department name
   */
  extractDepartment(code) {
    if (!code) return '';
    
    const departmentMap = {
      'CS': 'Computer Science',
      'MATH': 'Mathematics',
      'PHYS': 'Physics',
      'CHEM': 'Chemistry',
      'ENG': 'English',
      'ARAB': 'Arabic',
      'ISL': 'Islamic Studies',
      'BUS': 'Business',
      'ECON': 'Economics',
      'PSY': 'Psychology',
      'BIO': 'Biology',
      'MED': 'Medicine',
      'ENG': 'Engineering'
    };
    
    const prefix = code.split('-')[0];
    return departmentMap[prefix] || prefix;
  }

  /**
   * Extract level from course code
   * @param {string} code - Course code
   * @returns {string} Course level
   */
  extractLevel(code) {
    if (!code) return '100';
    
    const match = code.match(/(\d{3})/);
    if (match) {
      const num = parseInt(match[1]);
      if (num >= 100 && num < 200) return '100';
      if (num >= 200 && num < 300) return '200';
      if (num >= 300 && num < 400) return '300';
      if (num >= 400 && num < 500) return '400';
      if (num >= 500 && num < 600) return '500';
      if (num >= 600 && num < 700) return '600';
      if (num >= 700 && num < 800) return '700';
      if (num >= 800 && num < 900) return '800';
      if (num >= 900) return '900';
    }
    
    return '100';
  }

  /**
   * Extract building from room
   * @param {string} room - Room string
   * @returns {string} Building name
   */
  extractBuilding(room) {
    if (!room) return '';
    
    // Simple building extraction logic
    const buildingMatch = room.match(/([A-Z]+)/);
    return buildingMatch ? buildingMatch[1] : '';
  }

  /**
   * Clear cache
   */
  clearCache() {
    this.cache.clear();
    console.log('🗑️ Cache cleared');
  }

  /**
   * Get cache statistics
   * @returns {Object} Cache stats
   */
  getCacheStats() {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys()),
      duration: this.cacheDuration
    };
  }
}

// Create singleton instance
const scraper = new KFUScraper();

module.exports = scraper;

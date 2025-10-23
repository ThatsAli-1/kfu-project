#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 Setting up KFU Schedule Builder...\n');

// Check if Node.js is installed
try {
  const nodeVersion = execSync('node --version', { encoding: 'utf8' }).trim();
  console.log(`✅ Node.js ${nodeVersion} detected`);
} catch (error) {
  console.error('❌ Node.js is not installed. Please install Node.js first.');
  process.exit(1);
}

// Setup server
console.log('\n📦 Setting up server...');
try {
  process.chdir('server');
  
  // Install dependencies
  console.log('Installing server dependencies...');
  execSync('npm install', { stdio: 'inherit' });
  
  // Create .env file if it doesn't exist
  if (!fs.existsSync('.env')) {
    const envContent = `PORT=5000
MONGODB_URI=mongodb://localhost:27017/kfu-schedule-builder
NODE_ENV=development
KFU_BASE_URL=https://ssb-ar.kfu.edu.sa/PROD_ar/ws
CACHE_DURATION=3600000`;
    
    fs.writeFileSync('.env', envContent);
    console.log('✅ Created .env file');
  } else {
    console.log('✅ .env file already exists');
  }
  
  process.chdir('..');
} catch (error) {
  console.error('❌ Error setting up server:', error.message);
  process.exit(1);
}

// Setup client
console.log('\n📦 Setting up client...');
try {
  process.chdir('client');
  
  // Install dependencies
  console.log('Installing client dependencies...');
  execSync('npm install', { stdio: 'inherit' });
  
  // Create .env file if it doesn't exist
  if (!fs.existsSync('.env')) {
    const envContent = `VITE_API_URL=http://localhost:5000/api`;
    
    fs.writeFileSync('.env', envContent);
    console.log('✅ Created .env file');
  } else {
    console.log('✅ .env file already exists');
  }
  
  process.chdir('..');
} catch (error) {
  console.error('❌ Error setting up client:', error.message);
  process.exit(1);
}

console.log('\n🎉 Setup completed successfully!');
console.log('\n📋 Next steps:');
console.log('1. Make sure MongoDB is running on your system');
console.log('2. Start the server: cd server && npm start');
console.log('3. Start the client: cd client && npm run dev');
console.log('4. Open http://localhost:3000 in your browser');
console.log('\n💡 To update course data:');
console.log('   POST http://localhost:5000/api/courses/updateData');
console.log('\n🔧 For development:');
console.log('   Server: cd server && npm run dev');
console.log('   Client: cd client && npm run dev');
console.log('\n📚 API Endpoints:');
console.log('   GET  /api/health - Health check');
console.log('   GET  /api/courses - List all courses');
console.log('   POST /api/schedules/generate - Generate schedules');
console.log('   POST /api/courses/updateData - Update course data');

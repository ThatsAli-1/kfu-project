# KFU Schedule Builder - Installation Guide

## 🚀 Quick Start

### Prerequisites
- **Node.js** (v16 or higher) - [Download here](https://nodejs.org/)
- **MongoDB** - Either local installation or MongoDB Atlas account

### 1. Setup the Application

```bash
# Run the automated setup script
node setup.js
```

This will:
- Install all dependencies for both frontend and backend
- Create environment files
- Set up the project structure

### 2. Start the Applications

You need **two terminal windows**:

#### Terminal 1 - Backend Server
```bash
cd server
npm start
```

You should see:
```
✅ Connected to MongoDB
🚀 Server running on port 5000
📊 Environment: development
🔗 Health check: http://localhost:5000/api/health
```

#### Terminal 2 - Frontend Client
```bash
cd client
npm run dev
```

You should see:
```
  VITE v4.5.0  ready in 500 ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
```

### 3. Access the Application

Open your browser and go to: **http://localhost:3000**

## 🔧 Manual Setup (Alternative)

If the automated setup doesn't work:

### Backend Setup
```bash
cd server
npm install
cp env.example .env
# Edit .env with your MongoDB URI
npm start
```

### Frontend Setup
```bash
cd client
npm install
cp env.example .env
# Edit .env with your API URL
npm run dev
```

## 📊 Update Course Data

To fetch fresh course data from KFU:

```bash
# Using curl
curl -X POST http://localhost:5000/api/courses/updateData \
  -H "Content-Type: application/json" \
  -d '{"semester": "144720", "college": "09", "gender": "11"}'

# Or using the browser
# Go to http://localhost:5000/api/courses/updateData
# Use POST method with JSON body
```

## 🎯 Usage

1. **Enter CRNs**: Input your course CRNs separated by commas
2. **Validate**: Click "Validate CRNs" to check if they exist
3. **Generate**: Click "Generate Schedules" to get all possible combinations
4. **Browse**: Navigate through different schedule options
5. **Export**: Save your preferred schedule as image or PDF

## 🔍 API Endpoints

- `GET /api/health` - Health check
- `GET /api/courses` - List all courses
- `GET /api/courses/search?crns=12345,67890` - Search courses by CRNs
- `POST /api/schedules/generate` - Generate schedules from CRNs
- `POST /api/courses/updateData` - Update course data from KFU
- `GET /api/schedules/validate?crns=12345,67890` - Validate CRNs

## 🐛 Troubleshooting

### Common Issues

1. **Port already in use**:
   ```bash
   # Kill process using port 5000
   netstat -ano | findstr :5000
   taskkill /PID <PID> /F
   ```

2. **MongoDB connection failed**:
   - Make sure MongoDB is running
   - Check your connection string in `server/.env`
   - For Atlas, ensure your IP is whitelisted

3. **Dependencies not installed**:
   ```bash
   # Delete node_modules and reinstall
   rm -rf node_modules package-lock.json
   npm install
   ```

4. **Environment variables not loaded**:
   - Make sure `.env` files exist in both `server/` and `client/` directories
   - Check that the files contain the correct values

## 🚀 Production Deployment

### Frontend (Vercel)
1. Connect your GitHub repository to Vercel
2. Set build command: `npm run build`
3. Set output directory: `dist`
4. Add environment variable: `VITE_API_URL=your_backend_url`

### Backend (Render/Railway)
1. Connect your GitHub repository
2. Set build command: `npm install`
3. Set start command: `npm start`
4. Add environment variables for MongoDB URI

### Database (MongoDB Atlas)
1. Create a free MongoDB Atlas account
2. Create a cluster
3. Get your connection string
4. Update `MONGODB_URI` in your backend environment

## 📱 Features

- ✅ **Real-time Data**: Fetches live course data from KFU
- ✅ **Smart Scheduling**: Generates all possible conflict-free combinations
- ✅ **Visual Timetable**: Beautiful weekly schedule display
- ✅ **CRN Validation**: Checks if CRNs exist before generating
- ✅ **Export Options**: Save as image or PDF
- ✅ **Dark Mode**: Modern UI with theme toggle
- ✅ **Mobile Responsive**: Works on all devices
- ✅ **Arabic Support**: RTL layout support

## 🎨 UI Features

- **KFU Theme**: Official blue (#004aad) color scheme
- **Dark Mode**: Toggle between light and dark themes
- **Responsive Design**: Mobile-first approach
- **Loading States**: Smooth animations and feedback
- **Error Handling**: Clear error messages and validation

## 📁 Project Structure

```
kfu-schedule-builder/
├── client/          # React frontend
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── utils/
│   └── package.json
├── server/          # Node.js backend
│   ├── routes/
│   ├── models/
│   ├── utils/
│   └── server.js
├── README.md
├── setup.js
└── INSTALLATION.md
```

## 🆘 Support

If you encounter any issues:

1. Check the console for error messages
2. Verify all dependencies are installed
3. Ensure MongoDB is running
4. Check environment variables
5. Try restarting both applications

## 📄 License

MIT License - see LICENSE file for details

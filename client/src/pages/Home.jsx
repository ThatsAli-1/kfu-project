import React, { useState } from 'react'
import { FiCalendar, FiSearch, FiZap, FiDownload, FiInfo } from 'react-icons/fi'
import ReferenceNumberInput from '../components/ReferenceNumberInput'
import ScheduleGrid from '../components/ScheduleGrid'
import { exportScheduleAsImage, exportScheduleAsPDF } from '../utils/export'

const Home = () => {
  const [schedules, setSchedules] = useState([])
  const [currentScheduleIndex, setCurrentScheduleIndex] = useState(0)
  const [isLoading, setIsLoading] = useState(false)

  const handleSchedulesGenerated = (data) => {
    setSchedules(data.schedules)
    setCurrentScheduleIndex(0)
  }

  const handleLoading = (loading) => {
    setIsLoading(loading)
  }

  const handlePrevious = () => {
    if (currentScheduleIndex > 0) {
      setCurrentScheduleIndex(currentScheduleIndex - 1)
    }
  }

  const handleNext = () => {
    if (currentScheduleIndex < schedules.length - 1) {
      setCurrentScheduleIndex(currentScheduleIndex + 1)
    }
  }

  const handleBestSchedule = () => {
    setCurrentScheduleIndex(0) // Best schedule is always first (highest score)
  }

  const handleExportImage = () => {
    if (schedules.length > 0) {
      exportScheduleAsImage(schedules[currentScheduleIndex])
    }
  }

  const handleExportPDF = () => {
    if (schedules.length > 0) {
      exportScheduleAsPDF(schedules[currentScheduleIndex])
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Hero Section */}
      <div className="text-center mb-12">
        <div className="flex justify-center mb-6">
          <div className="h-16 w-16 bg-kfu-primary rounded-2xl flex items-center justify-center">
            <FiCalendar className="h-8 w-8 text-white" />
          </div>
        </div>
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
          KFU Schedule Builder
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-400 mb-8 max-w-3xl mx-auto">
          Build your perfect class schedule at King Faisal University. 
          Enter your reference numbers (أرقام مرجعية) and get all possible conflict-free schedule combinations with personalized preferences.
        </p>
        
        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="text-center">
            <div className="h-12 w-12 bg-kfu-100 dark:bg-kfu-900 rounded-lg flex items-center justify-center mx-auto mb-4">
              <FiSearch className="h-6 w-6 text-kfu-primary" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Smart Scheduling
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Automatically generates all possible conflict-free schedule combinations with personalized preferences
            </p>
          </div>
          
          <div className="text-center">
            <div className="h-12 w-12 bg-kfu-100 dark:bg-kfu-900 rounded-lg flex items-center justify-center mx-auto mb-4">
              <FiZap className="h-6 w-6 text-kfu-primary" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Personalized Optimization
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Schedules ranked by your preferences: off days, fewer gaps, early finish, or late start
            </p>
          </div>
          
          <div className="text-center">
            <div className="h-12 w-12 bg-kfu-100 dark:bg-kfu-900 rounded-lg flex items-center justify-center mx-auto mb-4">
              <FiDownload className="h-6 w-6 text-kfu-primary" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Export Options
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Save your preferred schedule as an image or PDF for easy sharing
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="space-y-8">
        {/* CRN Input */}
        <ReferenceNumberInput 
          onSchedulesGenerated={handleSchedulesGenerated}
          onLoading={handleLoading}
        />

        {/* Loading State */}
        {isLoading && (
          <div className="card">
            <div className="card-body text-center py-12">
              <div className="loading-spinner mx-auto mb-4"></div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                Generating Schedules
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Analyzing all possible combinations and filtering conflicts...
              </p>
            </div>
          </div>
        )}

        {/* Schedules Display */}
        {schedules.length > 0 && !isLoading && (
          <div className="space-y-6">
            {/* Schedule Controls */}
            <div className="card">
              <div className="card-body">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                      Generated Schedules
                    </h2>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {schedules.length} valid schedule(s) found
                    </p>
                  </div>
                  
                  <div className="flex space-x-3">
                    <button
                      onClick={handleExportImage}
                      className="btn-outline btn-sm"
                    >
                      <FiDownload className="h-4 w-4 mr-2" />
                      Export Image
                    </button>
                    <button
                      onClick={handleExportPDF}
                      className="btn-outline btn-sm"
                    >
                      <FiDownload className="h-4 w-4 mr-2" />
                      Export PDF
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Schedule Grid */}
            <ScheduleGrid
              schedule={schedules[currentScheduleIndex]}
              currentIndex={currentScheduleIndex}
              totalSchedules={schedules.length}
              onPrevious={handlePrevious}
              onNext={handleNext}
              onBestSchedule={handleBestSchedule}
            />
          </div>
        )}

        {/* No Schedules State */}
        {schedules.length === 0 && !isLoading && (
          <div className="card">
            <div className="card-body text-center py-12">
              <div className="text-gray-400 dark:text-gray-600">
                <FiCalendar className="h-12 w-12 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  Ready to Build Your Schedule
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  Enter your course codes above to generate all possible schedule combinations with your preferences
                </p>
                <div className="flex justify-center space-x-4 text-sm text-gray-500 dark:text-gray-400">
                  <div className="flex items-center">
                    <FiInfo className="h-4 w-4 mr-1" />
                    No conflicts
                  </div>
                  <div className="flex items-center">
                    <FiZap className="h-4 w-4 mr-1" />
                    Optimized
                  </div>
                  <div className="flex items-center">
                    <FiDownload className="h-4 w-4 mr-1" />
                    Exportable
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Home

import React from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { FiArrowLeft, FiDownload } from 'react-icons/fi'
import ScheduleGrid from '../components/ScheduleGrid'
import { exportScheduleAsImage, exportScheduleAsPDF } from '../utils/export'

const ScheduleViewer = () => {
  const { scheduleId } = useParams()
  const navigate = useNavigate()
  
  // In a real app, you'd fetch the schedule by ID
  // For now, we'll use localStorage or redirect to home
  const schedule = null // This would be fetched from API or state

  if (!schedule) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="card">
          <div className="card-body text-center py-12">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              Schedule Not Found
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              The requested schedule could not be found or has expired.
            </p>
            <button
              onClick={() => navigate('/')}
              className="btn-primary"
            >
              <FiArrowLeft className="h-4 w-4 mr-2" />
              Back to Home
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <button
          onClick={() => navigate('/')}
          className="btn-outline"
        >
          <FiArrowLeft className="h-4 w-4 mr-2" />
          Back to Home
        </button>
        
        <div className="flex space-x-3">
          <button
            onClick={() => exportScheduleAsImage(schedule)}
            className="btn-outline"
          >
            <FiDownload className="h-4 w-4 mr-2" />
            Export Image
          </button>
          <button
            onClick={() => exportScheduleAsPDF(schedule)}
            className="btn-primary"
          >
            <FiDownload className="h-4 w-4 mr-2" />
            Export PDF
          </button>
        </div>
      </div>

      {/* Schedule Display */}
      <ScheduleGrid
        schedule={schedule}
        currentIndex={0}
        totalSchedules={1}
        onPrevious={() => {}}
        onNext={() => {}}
        onBestSchedule={() => {}}
      />
    </div>
  )
}

export default ScheduleViewer

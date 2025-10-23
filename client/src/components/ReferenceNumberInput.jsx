import React, { useState } from 'react'
import { FiSearch, FiX, FiAlertCircle, FiCheckCircle, FiClock, FiUser, FiMapPin, FiZap } from 'react-icons/fi'
import { api } from '../utils/api'
import toast from 'react-hot-toast'
import SchedulePreferences from './SchedulePreferences'

const ReferenceNumberInput = ({ onSchedulesGenerated, onLoading }) => {
  const [courseCodes, setCourseCodes] = useState('')
  const [preferences, setPreferences] = useState({
    preferOffDays: false,
    preferFewerGaps: false,
    preferEarlyFinish: false,
    preferLateStart: false
  })
  const [isValidating, setIsValidating] = useState(false)
  const [validationResults, setValidationResults] = useState(null)
  const [isGenerating, setIsGenerating] = useState(false)

  const handleInputChange = (e) => {
    const value = e.target.value
    setCourseCodes(value)
    
    // Clear previous results
    setValidationResults(null)
  }

  const handlePaste = (e) => {
    // Allow paste to complete, then process the pasted content
    setTimeout(() => {
      const value = e.target.value
      // Clean up pasted content - remove extra spaces, normalize separators
      const cleanedValue = value
        .replace(/\s*,\s*/g, ', ')  // Normalize comma spacing
        .replace(/\s+/g, ' ')        // Normalize spaces
        .replace(/,\s*,/g, ',')       // Remove empty entries
        .trim()
      
      setCourseCodes(cleanedValue)
    }, 0)
  }


  const handleValidate = async () => {
    if (!courseCodes.trim()) {
      toast.error('Please enter course codes')
      return
    }

    setIsValidating(true)
    try {
      const codes = courseCodes.split(',').map(code => code.trim()).filter(code => code)
      
      const response = await api.get(`/schedules/validateCourseCodes?courseCodes=${codes.join(',')}`)
      
      if (response.data.success) {
        setValidationResults(response.data.data)
        toast.success(`Found ${response.data.data.totalFound} course codes`)
      } else {
        toast.error(response.data.message)
      }
    } catch (error) {
      console.error('Validation error:', error)
      toast.error('Failed to validate course codes')
    } finally {
      setIsValidating(false)
    }
  }

  const handleGenerate = async () => {
    if (!courseCodes.trim()) {
      toast.error('Please enter course codes first')
      return
    }

    setIsGenerating(true)
    onLoading(true)
    
    try {
      const codes = courseCodes.split(',').map(code => code.trim()).filter(code => code)
      
      const response = await api.post('/schedules/generateFromCourseCodes', {
        courseCodes: codes,
        preferences
      })
      
      if (response.data.success) {
        onSchedulesGenerated(response.data.data)
        toast.success(`Generated ${response.data.data.totalValid} valid schedules!`)
      } else {
        toast.error(response.data.message)
      }
    } catch (error) {
      console.error('Generation error:', error)
      console.log('Error response:', error.response?.data)
      
      let errorMessage = 'Failed to generate schedules'
      
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message
      } else if (error.response?.data?.error) {
        errorMessage = error.response.data.error
      } else if (error.message) {
        errorMessage = error.message
      }
      
      toast.error(errorMessage)
    } finally {
      setIsGenerating(false)
      onLoading(false)
    }
  }

  const handleRemoveCode = (codeToRemove) => {
    const codes = courseCodes.split(',').map(code => code.trim())
    const filtered = codes.filter(code => code !== codeToRemove)
    setCourseCodes(filtered.join(', '))
    setValidationResults(null)
  }

  const getEnteredCodes = () => {
    return courseCodes.split(',').map(code => code.trim()).filter(code => code)
  }

  return (
    <div className="space-y-6">
      {/* Course Code Input */}
      <div className="card">
        <div className="card-header">
          <h2 className="text-lg font-semibold text-kfu-primary dark:text-kfu-300">
            Enter Course Codes
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            أدخل رموز المقررات الدراسية
          </p>
        </div>

        <div className="card-body">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Course Codes (رموز المقررات)
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={courseCodes}
                  onChange={handleInputChange}
                  onPaste={handlePaste}
                  placeholder="Enter course codes separated by commas (e.g., 0921-110, 0921-120, 0921-130)"
                  className="w-full px-4 py-3 pl-10 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-kfu-500 focus:border-kfu-500 dark:bg-gray-700 dark:text-white"
                />
                <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Separate multiple course codes with commas
              </p>
            </div>

            {/* Display entered codes as tags */}
            {getEnteredCodes().length > 0 && (
              <div className="flex flex-wrap gap-2">
                {getEnteredCodes().map((code, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-kfu-100 text-kfu-800 dark:bg-kfu-900 dark:text-kfu-200"
                  >
                    {code}
                    <button
                      onClick={() => handleRemoveCode(code)}
                      className="ml-2 text-kfu-600 hover:text-kfu-800 dark:text-kfu-400 dark:hover:text-kfu-200"
                    >
                      <FiX className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={handleValidate}
                disabled={!courseCodes.trim() || isValidating}
                className="flex-1 bg-kfu-600 text-white px-4 py-2 rounded-lg hover:bg-kfu-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isValidating ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Validating...
                  </>
                ) : (
                  <>
                    <FiCheckCircle className="h-4 w-4" />
                    Validate Codes
                  </>
                )}
              </button>
              
              <button
                onClick={handleGenerate}
                disabled={!courseCodes.trim() || isGenerating}
                className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isGenerating ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Generating...
                  </>
                ) : (
                  <>
                    <FiZap className="h-4 w-4" />
                    Generate All Schedules
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Schedule Preferences */}
      <SchedulePreferences 
        preferences={preferences}
        onPreferencesChange={setPreferences}
      />

      {/* Validation Results */}
      {validationResults && (
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-semibold text-green-600 dark:text-green-400">
              Validation Results
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Found {validationResults.totalFound} course codes
            </p>
          </div>

          <div className="card-body">
            <div className="space-y-4">
              {validationResults.courses.map((course, index) => (
                <div key={index} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold text-gray-900 dark:text-white">
                      {course.code} - <span className="course-name">{course.name}</span>
                    </h4>
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      {course.sections.length} sections available
                    </span>
                  </div>
                  
                  <div className="space-y-2">
                    {course.sections.map((section, sectionIndex) => (
                      <div key={sectionIndex} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                        <div className="flex items-center space-x-4">
                          <div className="flex items-center space-x-2">
                            <FiClock className="h-4 w-4 text-gray-500" />
                            <span className="text-sm font-medium">{section.time}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <FiMapPin className="h-4 w-4 text-gray-500" />
                            <span className="text-sm text-gray-600 dark:text-gray-400">
                              {section.days.join(', ')}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <FiUser className="h-4 w-4 text-gray-500" />
                          <span className="text-sm text-gray-600 dark:text-gray-400">
                            {section.instructor}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

          </div>
        </div>
      )}

      {/* Tips */}
      <div className="card bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
        <div className="card-body">
          <h3 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">
            💡 Tips for Reference Numbers
          </h3>
          <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
            <li>• Enter reference numbers (CRNs) separated by commas</li>
            <li>• Example: 70446, 70447, 66197, 70461</li>
            <li>• You can paste multiple numbers at once</li>
            <li>• Validate first to see all available sections</li>
            <li>• The system will generate all possible conflict-free schedules</li>
          </ul>
        </div>
      </div>
    </div>
  )
}

export default ReferenceNumberInput

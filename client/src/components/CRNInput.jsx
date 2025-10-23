import React, { useState } from 'react'
import { FiSearch, FiX, FiAlertCircle, FiCheckCircle } from 'react-icons/fi'
import { api } from '../utils/api'
import toast from 'react-hot-toast'

const CRNInput = ({ onSchedulesGenerated, onLoading }) => {
  const [courseCodes, setCourseCodes] = useState('')
  const [preferences, setPreferences] = useState({
    offDays: false,
    fewerGaps: false,
    earlyFinish: false,
    lateStart: false
  })
  const [isValidating, setIsValidating] = useState(false)
  const [validationResults, setValidationResults] = useState(null)
  const [suggestions, setSuggestions] = useState([])
  const [showSuggestions, setShowSuggestions] = useState(false)

  const handleInputChange = async (e) => {
    const value = e.target.value
    setCourseCodes(value)
    
    // Clear previous results
    setValidationResults(null)
    setSuggestions([])
    setShowSuggestions(false)
    
    // Get suggestions if input is long enough and doesn't contain commas
    if (value.length >= 2 && !value.includes(',')) {
      try {
        const response = await api.get(`/schedules/suggestions?query=${encodeURIComponent(value)}&limit=5`)
        if (response.data.success) {
          setSuggestions(response.data.data.suggestions)
          setShowSuggestions(true)
        }
      } catch (error) {
        // Silently fail for suggestions
      }
    }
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
      
      if (cleanedValue !== value) {
        setCourseCodes(cleanedValue)
      }
    }, 0)
  }

  const handleValidate = async () => {
    if (!courseCodes.trim()) {
      toast.error('Please enter at least one course code')
      return
    }

    setIsValidating(true)
    try {
      const codeList = courseCodes.split(',').map(code => code.trim()).filter(code => code)
      const response = await api.get(`/schedules/validate?courseCodes=${codeList.join(',')}`)
      
      if (response.data.success) {
        setValidationResults(response.data.data)
        
        if (response.data.data.missing > 0) {
          toast.error(`${response.data.data.missing} course code(s) not found`)
        } else {
          toast.success('All course codes are valid!')
        }
      }
    } catch (error) {
      toast.error('Failed to validate course codes')
      console.error('Validation error:', error)
    } finally {
      setIsValidating(false)
    }
  }

  const handleGenerate = async () => {
    if (!courseCodes.trim()) {
      toast.error('Please enter at least one course code')
      return
    }

    const codeList = courseCodes.split(',').map(code => code.trim()).filter(code => code)
    
    onLoading(true)
    try {
      const response = await api.post('/schedules/generate', { 
        courseCodes: codeList,
        preferences: preferences
      })
      
      if (response.data.success) {
        onSchedulesGenerated(response.data.data)
        toast.success(`Generated ${response.data.data.totalSchedules} schedule(s)`)
      } else {
        toast.error(response.data.message || 'Failed to generate schedules')
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to generate schedules')
      console.error('Generation error:', error)
    } finally {
      onLoading(false)
    }
  }

  const handleSuggestionClick = (suggestion) => {
    const currentCodes = courseCodes.split(',').map(code => code.trim()).filter(code => code)
    if (!currentCodes.includes(suggestion.code)) {
      const newCodes = [...currentCodes, suggestion.code].join(', ')
      setCourseCodes(newCodes)
    }
    setShowSuggestions(false)
  }

  const clearInput = () => {
    setCourseCodes('')
    setValidationResults(null)
    setSuggestions([])
    setShowSuggestions(false)
  }

  const handlePreferenceChange = (preference) => {
    setPreferences(prev => ({
      ...prev,
      [preference]: !prev[preference]
    }))
  }

  const addCommonCourse = (courseCode) => {
    const currentCodes = courseCodes.split(',').map(code => code.trim()).filter(code => code)
    if (!currentCodes.includes(courseCode)) {
      const newCodes = [...currentCodes, courseCode].join(', ')
      setCourseCodes(newCodes)
    }
  }

  const commonCourses = [
    { code: '0921-110', name: 'مقدمة علم الحاسب' },
    { code: '0921-120', name: 'مباديء البرمجة' },
    { code: '0921-210', name: 'البرمجة كائنية التوجه (1)' },
    { code: '0921-321', name: 'نظم التشغيل' },
    { code: '0921-324', name: 'الذكاء الاصطناعي' }
  ]

  return (
    <div className="space-y-4">
      {/* Input Section */}
      <div className="card">
        <div className="card-header">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Enter Course Codes
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Enter the course codes (رقم المقرر) you want to register, separated by commas
          </p>
          <div className="mt-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <div className="text-sm text-blue-800 dark:text-blue-200">
              <strong>💡 Tips:</strong>
              <ul className="mt-1 space-y-1 text-xs">
                <li>• You can paste multiple codes at once: <code className="bg-blue-100 dark:bg-blue-800 px-1 rounded">0921-321, 0921-324, 0921-320</code></li>
                <li>• Separate codes with commas: <code className="bg-blue-100 dark:bg-blue-800 px-1 rounded">0921-110, 0921-120</code></li>
                <li>• Click the X on any code to remove it</li>
                <li>• Use suggestions to find course codes</li>
              </ul>
            </div>
          </div>
        </div>
        
        <div className="card-body">
          <div className="space-y-4">
            {/* Course Code Input */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FiSearch className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                value={courseCodes}
                onChange={handleInputChange}
                onPaste={handlePaste}
                placeholder="e.g., 0921-321, 0921-324, 0921-320"
                className="input pl-10 pr-10"
              />
              {courseCodes && (
                <button
                  onClick={clearInput}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                >
                  <FiX className="h-5 w-5" />
                </button>
              )}
            </div>

            {/* Suggestions Dropdown */}
            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                {suggestions.map((suggestion, index) => (
                  <button
                    key={index}
                    onClick={() => handleSuggestionClick(suggestion)}
                    className="w-full px-4 py-2 text-left hover:bg-gray-50 dark:hover:bg-gray-700 border-b border-gray-100 dark:border-gray-600 last:border-b-0"
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="font-medium text-gray-900 dark:text-white">
                          {suggestion.code} - {suggestion.name}
                        </div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                          CRN: {suggestion.crn} • {suggestion.instructor}
                        </div>
                      </div>
                      <div className="text-xs text-gray-400">
                        {suggestion.time}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* Quick Add Common Courses */}
            <div className="space-y-2">
              <div className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Quick Add Common Courses:
              </div>
              <div className="flex flex-wrap gap-2">
                {commonCourses.map((course) => (
                  <button
                    key={course.code}
                    onClick={() => addCommonCourse(course.code)}
                    className="inline-flex items-center px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full text-sm hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                  >
                    {course.code}
                  </button>
                ))}
              </div>
            </div>

            {/* Course Codes Display */}
            {courseCodes && (
              <div className="space-y-2">
                <div className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Entered Course Codes:
                </div>
                <div className="flex flex-wrap gap-2">
                  {courseCodes.split(',').map((code, index) => {
                    const trimmedCode = code.trim()
                    if (!trimmedCode) return null
                    return (
                      <span
                        key={index}
                        className="inline-flex items-center px-3 py-1 bg-kfu-primary/10 text-kfu-primary rounded-full text-sm font-medium"
                      >
                        {trimmedCode}
                        <button
                          onClick={() => {
                            const codes = courseCodes.split(',').map(c => c.trim()).filter(c => c)
                            const newCodes = codes.filter((_, i) => i !== index)
                            setCourseCodes(newCodes.join(', '))
                          }}
                          className="ml-2 text-kfu-primary hover:text-kfu-primary/70"
                        >
                          <FiX className="h-3 w-3" />
                        </button>
                      </span>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex space-x-3">
              <button
                onClick={handleValidate}
                disabled={!courseCodes.trim() || isValidating}
                className="btn-outline flex-1"
              >
                {isValidating ? (
                  <div className="flex items-center">
                    <div className="loading-spinner mr-2"></div>
                    Validating...
                  </div>
                ) : (
                  <>
                    <FiCheckCircle className="h-4 w-4 mr-2" />
                    Validate Codes
                  </>
                )}
              </button>
              
              <button
                onClick={handleGenerate}
                disabled={!courseCodes.trim()}
                className="btn-primary flex-1"
              >
                <FiSearch className="h-4 w-4 mr-2" />
                Generate Schedules
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Schedule Preferences */}
      <div className="card">
        <div className="card-header">
          <h2 className="text-lg font-semibold text-kfu-primary dark:text-kfu-300">
            Schedule Preferences
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Choose how you want your schedule optimized
          </p>
        </div>
        
        <div className="card-body">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="flex items-center space-x-3 p-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors">
              <input
                type="checkbox"
                checked={preferences.offDays}
                onChange={() => handlePreferenceChange('offDays')}
                className="h-4 w-4 text-kfu-primary focus:ring-kfu-500 border-gray-300 rounded"
              />
              <div>
                <div className="font-medium text-gray-900 dark:text-white">
                  Prefer Off Days
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  جدول فيه أيام راحة
                </div>
              </div>
            </label>

            <label className="flex items-center space-x-3 p-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors">
              <input
                type="checkbox"
                checked={preferences.fewerGaps}
                onChange={() => handlePreferenceChange('fewerGaps')}
                className="h-4 w-4 text-kfu-primary focus:ring-kfu-500 border-gray-300 rounded"
              />
              <div>
                <div className="font-medium text-gray-900 dark:text-white">
                  Prefer Fewer Gaps
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  فترات راحة أقل
                </div>
              </div>
            </label>

            <label className="flex items-center space-x-3 p-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors">
              <input
                type="checkbox"
                checked={preferences.earlyFinish}
                onChange={() => handlePreferenceChange('earlyFinish')}
                className="h-4 w-4 text-kfu-primary focus:ring-kfu-500 border-gray-300 rounded"
              />
              <div>
                <div className="font-medium text-gray-900 dark:text-white">
                  Prefer Early Finish
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  ينتهي بدري
                </div>
              </div>
            </label>

            <label className="flex items-center space-x-3 p-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors">
              <input
                type="checkbox"
                checked={preferences.lateStart}
                onChange={() => handlePreferenceChange('lateStart')}
                className="h-4 w-4 text-kfu-primary focus:ring-kfu-500 border-gray-300 rounded"
              />
              <div>
                <div className="font-medium text-gray-900 dark:text-white">
                  Prefer Late Start
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  يبدأ متأخر
                </div>
              </div>
            </label>
          </div>
        </div>
      </div>

      {/* Validation Results */}
      {validationResults && (
        <div className="card">
          <div className="card-header">
            <h3 className="text-md font-semibold text-gray-900 dark:text-white">
              Validation Results
            </h3>
          </div>
          
          <div className="card-body">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-kfu-primary">
                  {validationResults.found}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Found
                </div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">
                  {validationResults.missing}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Missing
                </div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-600 dark:text-gray-400">
                  {validationResults.totalRequested}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Total
                </div>
              </div>
            </div>

            {/* Found Courses */}
            {validationResults.coursesByCode && validationResults.coursesByCode.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-medium text-gray-900 dark:text-white">
                  Found Courses:
                </h4>
                <div className="space-y-3">
                  {validationResults.coursesByCode.map((course, index) => (
                    <div key={index} className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                      <div className="flex items-center mb-2">
                        <FiCheckCircle className="h-4 w-4 text-green-600 mr-2" />
                        <span className="font-medium text-gray-900 dark:text-white">
                          {course.code} - <span className="course-name">{course.name}</span>
                        </span>
                      </div>
                      <div className="ml-6 space-y-1">
                        {course.sections.map((section, sectionIndex) => (
                          <div key={sectionIndex} className="text-sm text-gray-600 dark:text-gray-400">
                            CRN {section.crn} • {section.time} • {section.days.join(', ')} • {section.instructor}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Missing Course Codes */}
            {validationResults.missingCodes && validationResults.missingCodes.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-medium text-gray-900 dark:text-white">
                  Missing Course Codes:
                </h4>
                <div className="flex flex-wrap gap-2">
                  {validationResults.missingCodes.map((code, index) => (
                    <span key={index} className="inline-flex items-center px-2 py-1 bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-200 rounded-full text-sm">
                      <FiAlertCircle className="h-3 w-3 mr-1" />
                      {code}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default CRNInput

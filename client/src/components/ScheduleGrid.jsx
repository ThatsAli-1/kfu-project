import React from 'react'
import { FiClock, FiMapPin, FiUser, FiBookOpen, FiBook, FiLayers } from 'react-icons/fi'

const ScheduleGrid = ({ schedule, currentIndex, totalSchedules, onPrevious, onNext, onBestSchedule }) => {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday']
  const timeSlots = [
    '08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30', 
    '12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30', 
    '16:00', '16:30', '17:00', '17:30', '18:00', '18:30', '19:00'
  ]

  const getCourseAtTime = (day, time) => {
    if (!schedule || !schedule.courses) return null
    
    // Find courses that are scheduled on this day and at this time
    return schedule.courses.find(course => {
      // Check if course is on this day
      const courseDays = course.days || []
      const isOnDay = courseDays.includes(day)
      
      if (!isOnDay) return false
      
      // Check if time falls within course time range
      const timeRange = course.time || ''
      if (!timeRange || !timeRange.includes('-')) return false
      
      const [startTime, endTime] = timeRange.split('-').map(t => t.trim())
      
      // Convert times to minutes for comparison
      const timeToMinutes = (timeStr) => {
        if (!timeStr || typeof timeStr !== 'string') return 0
        const [hours, minutes] = timeStr.split(':').map(Number)
        return (hours || 0) * 60 + (minutes || 0)
      }
      
      const slotMinutes = timeToMinutes(time)
      const startMinutes = timeToMinutes(startTime)
      const endMinutes = timeToMinutes(endTime)
      
      return slotMinutes >= startMinutes && slotMinutes < endMinutes
    })
  }

  const getCourseStartTime = (day, time) => {
    if (!schedule || !schedule.courses) return null
    
    // Find courses that start at or before this time on this day
    return schedule.courses.find(course => {
      const courseDays = course.days || []
      const isOnDay = courseDays.includes(day)
      
      if (!isOnDay) return false
      
      const timeRange = course.time || ''
      if (!timeRange || !timeRange.includes('-')) return false
      
      const [startTime] = timeRange.split('-').map(t => t.trim())
      
      // Check if course starts at this time or within this hour
      const [courseHour] = (startTime || '').split(':').map(Number)
      const [slotHour] = (time || '').split(':').map(Number)
      
      return courseHour === slotHour
    })
  }

  const getCourseDuration = (course) => {
    if (!course || !course.time || !course.time.includes('-')) return 1
    
    const [startTime, endTime] = course.time.split('-').map(t => t.trim())
    
    // Find the closest time slot for start and end times
    const findClosestSlot = (time) => {
      if (!time || typeof time !== 'string') return 0
      const [hours, minutes] = time.split(':').map(Number)
      const totalMinutes = (hours || 0) * 60 + (minutes || 0)
      
      // Find the closest hour slot
      for (let i = 0; i < timeSlots.length; i++) {
        const slotTime = timeSlots[i]
        const [slotHours] = slotTime.split(':').map(Number)
        const slotMinutes = (slotHours || 0) * 60
        
        if (totalMinutes <= slotMinutes) {
          return i
        }
      }
      return timeSlots.length - 1
    }
    
    const start = findClosestSlot(startTime)
    const end = findClosestSlot(endTime)
    
    // Calculate duration in time slots
    const duration = Math.max(1, end - start)
    return duration
  }

  const formatTime = (time) => {
    const [hours, minutes] = time.split(':')
    const hour = parseInt(hours)
    const ampm = hour >= 12 ? 'PM' : 'AM'
    const displayHour = hour % 12 || 12
    return `${displayHour}:${minutes} ${ampm}`
  }

  const getCourseColor = (course, index) => {
    const colors = [
      'bg-blue-100 border-blue-300 text-blue-800 dark:bg-blue-900 dark:border-blue-700 dark:text-blue-200',
      'bg-green-100 border-green-300 text-green-800 dark:bg-green-900 dark:border-green-700 dark:text-green-200',
      'bg-purple-100 border-purple-300 text-purple-800 dark:bg-purple-900 dark:border-purple-700 dark:text-purple-200',
      'bg-orange-100 border-orange-300 text-orange-800 dark:bg-orange-900 dark:border-orange-700 dark:text-orange-200',
      'bg-pink-100 border-pink-300 text-pink-800 dark:bg-pink-900 dark:border-pink-700 dark:text-pink-200',
      'bg-indigo-100 border-indigo-300 text-indigo-800 dark:bg-indigo-900 dark:border-indigo-700 dark:text-indigo-200'
    ]
    return colors[index % colors.length]
  }

  const getCoursesForDay = (day) => {
    if (!schedule || !schedule.courses) return []
    
    return schedule.courses.filter(course => {
      const courseDays = course.days || []
      return courseDays.includes(day)
    }).sort((a, b) => {
      // Sort by start time
      const timeA = a.time ? a.time.split('-')[0] : '00:00'
      const timeB = b.time ? b.time.split('-')[0] : '00:00'
      return timeA.localeCompare(timeB)
    })
  }

  if (!schedule) {
    return (
      <div className="card">
        <div className="card-body text-center py-12">
          <div className="text-gray-400 dark:text-gray-600">
            <FiClock className="h-12 w-12 mx-auto mb-4" />
            <p className="text-lg font-medium">No schedule selected</p>
            <p className="text-sm">Generate schedules to view them here</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">

      {/* Schedule Summary */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Schedule Summary
          </h3>
        </div>
        
        <div className="card-body">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-blue-50 dark:bg-blue-900 rounded-lg">
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{schedule.courses?.length || 0}</div>
              <div className="text-sm text-blue-600 dark:text-blue-400">Total Courses</div>
            </div>
            <div className="text-center p-4 bg-green-50 dark:bg-green-900 rounded-lg">
              <div className="text-2xl font-bold text-green-600 dark:text-green-400">{schedule.totalCredits || 0}</div>
              <div className="text-sm text-green-600 dark:text-green-400">Total Credits</div>
            </div>
            <div className="text-center p-4 bg-purple-50 dark:bg-purple-900 rounded-lg">
              <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">{schedule.totalDays || 0}</div>
              <div className="text-sm text-purple-600 dark:text-purple-400">Class Days</div>
            </div>
            <div className="text-center p-4 bg-orange-50 dark:bg-orange-900 rounded-lg">
              <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">{schedule.timeRange || 'N/A'}</div>
              <div className="text-sm text-orange-600 dark:text-orange-400">Time Range</div>
            </div>
          </div>
        </div>
      </div>

      {/* Weekly Schedule View */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Weekly Schedule
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            All 5 days with course times
          </p>
        </div>
        
        <div className="card-body">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
            {days.map(day => {
              const dayCourses = getCoursesForDay(day)
              return (
                <div key={day} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                  <div className="mb-4">
                    <h4 className="text-lg font-semibold text-gray-900 dark:text-white text-center">
                      {day}
                    </h4>
                    <div className="text-center text-sm text-gray-600 dark:text-gray-400">
                      {dayCourses.length} course{dayCourses.length !== 1 ? 's' : ''}
                    </div>
                  </div>
                  
                  {dayCourses.length > 0 ? (
                    <div className="space-y-3">
                      {dayCourses.map((course, index) => (
                        <div key={course.reference || index} className={`p-3 rounded-lg border ${getCourseColor(course, schedule.courses.indexOf(course))}`}>
                          <div className="flex items-center justify-between mb-2">
                            <div className="font-medium text-sm">{course.code}</div>
                            <div className="text-xs opacity-75">{course.credits} cr</div>
                          </div>
                          
                          <div className="text-xs opacity-75 mb-1 course-name">
                            {course.name}
                          </div>
                          
                          <div className="flex items-center text-xs opacity-75 mb-1">
                            <FiClock className="h-3 w-3 mr-1" />
                            {course.time}
                          </div>
                          
                          <div className="flex items-center text-xs opacity-75">
                            <FiUser className="h-3 w-3 mr-1" />
                            {course.instructor}
                          </div>
                          
                          {course.room && (
                            <div className="flex items-center text-xs opacity-75 mt-1">
                              <FiMapPin className="h-3 w-3 mr-1" />
                              {course.room}
                              {course.building && ` (${course.building})`}
                            </div>
                          )}
                          
                          {course.practicalSection && (
                            <div className="mt-3 pt-3 border-t border-current border-opacity-30">
                              <div className="text-xs opacity-75 font-medium mb-1">Practical Class:</div>
                              <div className="flex items-center text-xs opacity-75 mb-1">
                                <FiClock className="h-3 w-3 mr-1" />
                                {course.practicalSection.time} • {course.practicalSection.days.join(', ')}
                              </div>
                              <div className="flex items-center text-xs opacity-75">
                                <FiUser className="h-3 w-3 mr-1" />
                                {course.practicalSection.instructor}
                              </div>
                              {course.practicalSection.room && (
                                <div className="flex items-center text-xs opacity-75 mt-1">
                                  <FiMapPin className="h-3 w-3 mr-1" />
                                  {course.practicalSection.room}
                                  {course.practicalSection.building && ` (${course.practicalSection.building})`}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center text-gray-500 dark:text-gray-400 py-8">
                      <FiClock className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">No classes</p>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Schedule Navigation */}
      <div className="card sticky top-4 z-10 shadow-lg">
        <div className="card-body">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Schedule {currentIndex + 1} of {totalSchedules}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {schedule.totalCredits} Credits • {schedule.totalDays} Days • Time Range: {schedule.timeRange || 'N/A'}
              </p>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={onPrevious}
                disabled={currentIndex === 0}
                className="btn-outline btn-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                ← Previous
              </button>
              <button
                onClick={onNext}
                disabled={currentIndex === totalSchedules - 1}
                className="btn-outline btn-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next →
              </button>
              <button
                onClick={onBestSchedule}
                className="btn-primary btn-sm"
              >
                ⭐ Best Schedule
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Schedule Grid */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Time Grid
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Compact hourly view - courses span their full duration
          </p>
        </div>
        
        <div className="card-body p-0">
          <div className="overflow-x-auto max-w-full">
            <table className="w-full table-fixed" style={{ tableLayout: 'fixed' }}>
              <colgroup>
                <col style={{ width: '96px' }} />
                <col style={{ width: '15.2%' }} />
                <col style={{ width: '15.2%' }} />
                <col style={{ width: '15.2%' }} />
                <col style={{ width: '15.2%' }} />
                <col style={{ width: '15.2%' }} />
              </colgroup>
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Time
                  </th>
                  {days.map(day => (
                    <th key={day} className="px-4 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      {day.slice(0, 3)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {timeSlots.map(time => (
                  <tr key={time} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                    <td className="w-24 px-3 py-2 text-sm font-medium text-gray-900 dark:text-white">
                      {formatTime(time)}
                    </td>
                    {days.map(day => {
                      const course = getCourseStartTime(day, time)
                      const courseAtTime = getCourseAtTime(day, time)
                      
                      // Only show the course block if it starts at this time
                      if (course) {
                        const duration = getCourseDuration(course)
                        return (
                          <td key={day} rowSpan={duration} className="px-2 py-2 text-center align-top">
                            <div className={`p-2 rounded-lg border-2 text-xs h-full flex flex-col justify-center shadow-sm overflow-hidden ${getCourseColor(course, schedule.courses.indexOf(course))}`}>
                              <div className="font-medium mb-1 truncate" title={course.code}>{course.code}</div>
                              <div className="text-xs opacity-75 mb-1 truncate course-name" title={course.name}>
                                {course.name}
                              </div>
                              <div className="text-xs opacity-75 mb-1 truncate" title={course.time}>
                                {course.time}
                              </div>
                              <div className="text-xs opacity-75 mb-1 truncate" title={course.instructor}>
                                <FiUser className="h-3 w-3 inline mr-1" />
                                {course.instructor}
                              </div>
                              {course.room && (
                                <div className="text-xs opacity-75 flex items-center justify-center truncate" title={course.room}>
                                  <FiMapPin className="h-3 w-3 mr-1 flex-shrink-0" />
                                  <span className="truncate">{course.room}</span>
                                </div>
                              )}
                              <div className="text-xs opacity-75 font-medium mt-1">
                                {course.activity === 'عملي' || course.type === 'practical' ? 'Practical' : 'Theory'}
                              </div>
                            </div>
                          </td>
                        )
                      } else if (courseAtTime) {
                        // This time slot is part of a course but not the start - don't render anything
                        return null
                      } else {
                        // No course at this time
                        return (
                          <td key={day} className="px-2 py-2 text-center">
                            <div className="h-16"></div>
                          </td>
                        )
                      }
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Course Details */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
            <FiBookOpen className="h-5 w-5 mr-2" />
            Course Details
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            {schedule.courses.length} course(s) in this schedule
          </p>
        </div>
        
        <div className="card-body">
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {(() => {
              // Group courses by course code to show them together
              const groupedCourses = {};
              schedule.courses.forEach(course => {
                if (!groupedCourses[course.code]) {
                  groupedCourses[course.code] = {
                    code: course.code,
                    name: course.name,
                    credits: course.credits,
                    theory: null,
                    practical: null
                  };
                }
                
                // Determine if this is theory or practical
                if (course.activity === 'عملي' || course.type === 'practical') {
                  groupedCourses[course.code].practical = course;
                } else {
                  groupedCourses[course.code].theory = course;
                }
              });
              
              return Object.values(groupedCourses).map((courseGroup, index) => (
                <div key={courseGroup.code} className="space-y-3">
                  {/* Course Header */}
                  <div className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 p-4 rounded-lg border border-gray-200 dark:border-gray-600">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900 dark:text-white text-lg mb-1">
                          <span className="course-name">{courseGroup.name}</span>
                        </h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {courseGroup.code} • {courseGroup.credits} credits
                        </p>
                      </div>
                      <div className={`px-3 py-1 rounded-full text-xs font-medium ${getCourseColor(courseGroup.theory || courseGroup.practical, index)}`}>
                        {courseGroup.credits} credits
                      </div>
                    </div>
                  </div>

                  {/* Theory Class Card */}
                  {courseGroup.theory && (
                    <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 shadow-sm">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h5 className="font-semibold text-gray-900 dark:text-white text-base mb-1 flex items-center">
                            <FiBook className="h-4 w-4 mr-2 text-blue-600" />
                            <span className="course-name">{courseGroup.name}</span>
                            <span className="ml-2 text-sm font-normal text-gray-600 dark:text-gray-400">(Theory)</span>
                          </h5>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                            <FiUser className="h-3 w-3 inline mr-1" />
                            {courseGroup.theory.instructor}
                          </p>
                        </div>
                        <span className="px-2 py-1 rounded text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                          CRN: {courseGroup.theory.crn}
                        </span>
                      </div>
                      
                      <div className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
                        <div className="flex items-center">
                          <FiClock className="h-4 w-4 mr-2 text-gray-500" />
                          <span>{courseGroup.theory.time} • {courseGroup.theory.days.join(', ')}</span>
                        </div>
                        {courseGroup.theory.room && (
                          <div className="flex items-center">
                            <FiMapPin className="h-4 w-4 mr-2 text-gray-500" />
                            <span>{courseGroup.theory.room}{courseGroup.theory.building && ` (${courseGroup.theory.building})`}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Practical Class Card */}
                  {courseGroup.practical && (
                    <div className="p-4 border border-green-200 dark:border-green-700 rounded-lg bg-green-50 dark:bg-green-900/20 shadow-sm">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h5 className="font-semibold text-green-900 dark:text-green-200 text-base mb-1 flex items-center">
                            <FiLayers className="h-4 w-4 mr-2 text-green-600" />
                            <span className="course-name">{courseGroup.name}</span>
                            <span className="ml-2 text-sm font-normal text-green-600 dark:text-green-400">(Practical)</span>
                          </h5>
                          <p className="text-sm text-green-700 dark:text-green-300 mb-2">
                            <FiUser className="h-3 w-3 inline mr-1" />
                            {courseGroup.practical.instructor}
                          </p>
                        </div>
                        <span className="px-2 py-1 rounded text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                          CRN: {courseGroup.practical.crn}
                        </span>
                      </div>
                      
                      <div className="space-y-1 text-sm text-green-700 dark:text-green-300">
                        <div className="flex items-center">
                          <FiClock className="h-4 w-4 mr-2 text-green-600" />
                          <span>{courseGroup.practical.time} • {courseGroup.practical.days.join(', ')}</span>
                        </div>
                        {courseGroup.practical.room && (
                          <div className="flex items-center">
                            <FiMapPin className="h-4 w-4 mr-2 text-green-600" />
                            <span>{courseGroup.practical.room}{courseGroup.practical.building && ` (${courseGroup.practical.building})`}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ));
            })()}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ScheduleGrid

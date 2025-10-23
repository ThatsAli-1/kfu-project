import React, { useState } from 'react'
import { FiSettings, FiClock, FiCalendar, FiSun, FiMoon } from 'react-icons/fi'

const SchedulePreferences = ({ preferences, onPreferencesChange }) => {
  const [localPreferences, setLocalPreferences] = useState(preferences || {
    preferOffDays: false,
    preferFewerGaps: false,
    preferEarlyFinish: false,
    preferLateStart: false
  })

  const handlePreferenceChange = (key, value) => {
    const newPreferences = { ...localPreferences, [key]: value }
    setLocalPreferences(newPreferences)
    onPreferencesChange(newPreferences)
  }

  const preferenceOptions = [
    {
      key: 'preferOffDays',
      icon: FiCalendar,
      title: 'Prefer Off Days',
      titleAr: 'جدول فيه أيام راحة',
      description: 'Generate schedules with more free days',
      descriptionAr: 'إنشاء جداول بأيام راحة أكثر'
    },
    {
      key: 'preferFewerGaps',
      icon: FiClock,
      title: 'Prefer Fewer Gaps',
      titleAr: 'فترات راحة أقل',
      description: 'Minimize gaps between classes',
      descriptionAr: 'تقليل الفجوات بين المحاضرات'
    },
    {
      key: 'preferEarlyFinish',
      icon: FiSun,
      title: 'Prefer Early Finish',
      titleAr: 'ينتهي بدري',
      description: 'Finish classes earlier in the day',
      descriptionAr: 'إنهاء المحاضرات مبكراً في اليوم'
    },
    {
      key: 'preferLateStart',
      icon: FiMoon,
      title: 'Prefer Late Start',
      titleAr: 'يبدأ متأخر',
      description: 'Start classes later in the day',
      descriptionAr: 'بدء المحاضرات متأخراً في اليوم'
    }
  ]

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <div className="flex items-center gap-2 mb-4">
        <FiSettings className="text-blue-600 text-xl" />
        <h3 className="text-lg font-semibold text-gray-800">Schedule Preferences</h3>
        <span className="text-sm text-gray-500">اختر كيفية تحسين الجدول</span>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {preferenceOptions.map((option) => {
          const Icon = option.icon
          return (
            <div
              key={option.key}
              className={`border-2 rounded-lg p-4 cursor-pointer transition-all duration-200 ${
                localPreferences[option.key]
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
              onClick={() => handlePreferenceChange(option.key, !localPreferences[option.key])}
            >
              <div className="flex items-start gap-3">
                <div className={`p-2 rounded-lg ${
                  localPreferences[option.key] ? 'bg-blue-100' : 'bg-gray-100'
                }`}>
                  <Icon className={`text-lg ${
                    localPreferences[option.key] ? 'text-blue-600' : 'text-gray-600'
                  }`} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-medium text-gray-800">{option.title}</h4>
                    <span className="text-sm text-gray-500">({option.titleAr})</span>
                  </div>
                  <p className="text-sm text-gray-600 mb-1">{option.description}</p>
                  <p className="text-sm text-gray-500">{option.descriptionAr}</p>
                </div>
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                  localPreferences[option.key]
                    ? 'border-blue-500 bg-blue-500'
                    : 'border-gray-300'
                }`}>
                  {localPreferences[option.key] && (
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>
      
      <div className="mt-4 p-3 bg-gray-50 rounded-lg">
        <p className="text-sm text-gray-600">
          <strong>Note:</strong> These preferences will be used to rank and optimize your generated schedules. 
          You can select multiple preferences to find the best combination for your needs.
        </p>
        <p className="text-sm text-gray-500 mt-1">
          <strong>ملاحظة:</strong> ستستخدم هذه التفضيلات لترتيب وتحسين الجداول المُنشأة. 
          يمكنك اختيار عدة تفضيلات للعثور على أفضل تركيبة تناسب احتياجاتك.
        </p>
      </div>
    </div>
  )
}

export default SchedulePreferences


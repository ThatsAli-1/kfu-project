import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'

/**
 * Export schedule as image
 * @param {Object} schedule - Schedule object
 */
export const exportScheduleAsImage = async (schedule) => {
  try {
    // Find the schedule grid element
    const scheduleElement = document.querySelector('.schedule-grid, .card')
    if (!scheduleElement) {
      throw new Error('Schedule element not found')
    }

    // Generate canvas
    const canvas = await html2canvas(scheduleElement, {
      backgroundColor: '#ffffff',
      scale: 2,
      useCORS: true,
      allowTaint: true
    })

    // Create download link
    const link = document.createElement('a')
    link.download = `kfu-schedule-${schedule.id || 'schedule'}.png`
    link.href = canvas.toDataURL()
    link.click()

    console.log('✅ Schedule exported as image')
  } catch (error) {
    console.error('❌ Failed to export schedule as image:', error)
    throw error
  }
}

/**
 * Export schedule as PDF
 * @param {Object} schedule - Schedule object
 */
export const exportScheduleAsPDF = async (schedule) => {
  try {
    // Find the schedule grid element
    const scheduleElement = document.querySelector('.schedule-grid, .card')
    if (!scheduleElement) {
      throw new Error('Schedule element not found')
    }

    // Generate canvas
    const canvas = await html2canvas(scheduleElement, {
      backgroundColor: '#ffffff',
      scale: 2,
      useCORS: true,
      allowTaint: true
    })

    // Create PDF
    const imgData = canvas.toDataURL('image/png')
    const pdf = new jsPDF('p', 'mm', 'a4')
    
    const imgWidth = 210 // A4 width in mm
    const pageHeight = 295 // A4 height in mm
    const imgHeight = (canvas.height * imgWidth) / canvas.width
    let heightLeft = imgHeight

    let position = 0

    // Add image to PDF
    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight)
    heightLeft -= pageHeight

    // Add new page if needed
    while (heightLeft >= 0) {
      position = heightLeft - imgHeight
      pdf.addPage()
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight)
      heightLeft -= pageHeight
    }

    // Add header
    pdf.setFontSize(20)
    pdf.text('KFU Schedule Builder', 20, 20)
    pdf.setFontSize(12)
    pdf.text(`Schedule ${schedule.id || '1'} - Generated on ${new Date().toLocaleDateString()}`, 20, 30)

    // Save PDF
    pdf.save(`kfu-schedule-${schedule.id || 'schedule'}.pdf`)

    console.log('✅ Schedule exported as PDF')
  } catch (error) {
    console.error('❌ Failed to export schedule as PDF:', error)
    throw error
  }
}

/**
 * Format schedule data for export
 * @param {Object} schedule - Schedule object
 * @returns {Object} Formatted schedule data
 */
export const formatScheduleForExport = (schedule) => {
  if (!schedule) return null

  return {
    id: schedule.id,
    score: schedule.score,
    totalCredits: schedule.totalCredits,
    totalDays: schedule.totalDays,
    totalGaps: schedule.totalGaps,
    timeRange: schedule.timeRange,
    courses: schedule.courses.map(course => ({
      crn: course.crn,
      code: course.code,
      name: course.name,
      credits: course.credits,
      instructor: course.instructor,
      time: course.time,
      days: course.days,
      room: course.room,
      building: course.building
    })),
    generatedAt: new Date().toISOString()
  }
}

/**
 * Export schedule data as JSON
 * @param {Object} schedule - Schedule object
 */
export const exportScheduleAsJSON = (schedule) => {
  try {
    const formattedData = formatScheduleForExport(schedule)
    const dataStr = JSON.stringify(formattedData, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    
    const link = document.createElement('a')
    link.href = URL.createObjectURL(dataBlob)
    link.download = `kfu-schedule-${schedule.id || 'schedule'}.json`
    link.click()

    console.log('✅ Schedule exported as JSON')
  } catch (error) {
    console.error('❌ Failed to export schedule as JSON:', error)
    throw error
  }
}

/**
 * Print schedule
 * @param {Object} schedule - Schedule object
 */
export const printSchedule = (schedule) => {
  try {
    // Create a new window for printing
    const printWindow = window.open('', '_blank')
    
    if (!printWindow) {
      throw new Error('Popup blocked. Please allow popups for this site.')
    }

    // Generate print content
    const printContent = generatePrintContent(schedule)
    
    printWindow.document.write(printContent)
    printWindow.document.close()
    
    // Wait for content to load then print
    printWindow.onload = () => {
      printWindow.print()
      printWindow.close()
    }

    console.log('✅ Schedule sent to printer')
  } catch (error) {
    console.error('❌ Failed to print schedule:', error)
    throw error
  }
}

/**
 * Generate print content HTML
 * @param {Object} schedule - Schedule object
 * @returns {string} HTML content
 */
const generatePrintContent = (schedule) => {
  const coursesList = schedule.courses.map(course => 
    `<li>${course.code} - ${course.name} (${course.crn}) - ${course.time} - ${course.days.join(', ')}</li>`
  ).join('')

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <title>KFU Schedule - ${schedule.id || 'Schedule'}</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        .header { text-align: center; margin-bottom: 30px; }
        .schedule-info { margin-bottom: 20px; }
        .courses-list { margin-top: 20px; }
        .courses-list ul { list-style-type: none; padding: 0; }
        .courses-list li { margin: 5px 0; padding: 5px; background: #f5f5f5; }
        @media print { body { margin: 0; } }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>KFU Schedule Builder</h1>
        <h2>Schedule ${schedule.id || '1'}</h2>
      </div>
      
      <div class="schedule-info">
        <p><strong>Score:</strong> ${schedule.score}</p>
        <p><strong>Total Credits:</strong> ${schedule.totalCredits}</p>
        <p><strong>Total Days:</strong> ${schedule.totalDays}</p>
        <p><strong>Time Range:</strong> ${schedule.timeRange}</p>
        <p><strong>Generated:</strong> ${new Date().toLocaleDateString()}</p>
      </div>
      
      <div class="courses-list">
        <h3>Courses:</h3>
        <ul>${coursesList}</ul>
      </div>
    </body>
    </html>
  `
}

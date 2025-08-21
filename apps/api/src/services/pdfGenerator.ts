import PDFDocument from 'pdfkit'
import fs from 'fs'
import path from 'path'
import { logger } from '../utils/logger'

export async function generateFAFSAPDF(fafsaForm: any): Promise<string> {
  try {
    const doc = new PDFDocument()
    const fileName = `fafsa-${fafsaForm.id}-${Date.now()}.pdf`
    const filePath = path.join(process.cwd(), 'uploads', fileName)
    
    // Ensure uploads directory exists
    const uploadsDir = path.join(process.cwd(), 'uploads')
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true })
    }
    
    doc.pipe(fs.createWriteStream(filePath))
    
    // Add content
    doc.fontSize(20).text('FAFSA Form', 50, 50)
    doc.fontSize(12).text(`Academic Year: ${fafsaForm.academicYear}`, 50, 100)
    
    const formData = fafsaForm.formData as any
    doc.text('Personal Information:', 50, 150)
    doc.text(`Name: ${formData.personalInfo?.firstName} ${formData.personalInfo?.lastName}`, 70, 180)
    doc.text(`Date of Birth: ${formData.personalInfo?.dateOfBirth}`, 70, 200)
    
    doc.text('Financial Information:', 50, 250)
    doc.text(`Adjusted Gross Income: $${formData.financialInfo?.adjustedGrossIncome}`, 70, 280)
    doc.text(`Household Size: ${formData.financialInfo?.householdSize}`, 70, 300)
    
    doc.text(`Expected Family Contribution: $${fafsaForm.efc}`, 50, 350)
    
    doc.end()
    
    logger.info(`FAFSA PDF generated: ${fileName}`)
    return `/uploads/${fileName}`
  } catch (error) {
    logger.error('PDF generation error:', error)
    throw error
  }
}

export async function generateCSSProfilePDF(cssProfile: any): Promise<string> {
  try {
    const doc = new PDFDocument()
    const fileName = `css-${cssProfile.id}-${Date.now()}.pdf`
    const filePath = path.join(process.cwd(), 'uploads', fileName)
    
    const uploadsDir = path.join(process.cwd(), 'uploads')
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true })
    }
    
    doc.pipe(fs.createWriteStream(filePath))
    
    doc.fontSize(20).text('CSS Profile', 50, 50)
    doc.fontSize(12).text(`Academic Year: ${cssProfile.academicYear}`, 50, 100)
    
    const formData = cssProfile.formData as any
    doc.text('Colleges:', 50, 150)
    cssProfile.colleges.forEach((college: string, index: number) => {
      doc.text(`${index + 1}. ${college}`, 70, 180 + (index * 20))
    })
    
    const yOffset = 180 + (cssProfile.colleges.length * 20) + 30
    doc.text('Financial Information:', 50, yOffset)
    doc.text(`Income: $${formData.financialInfo?.income}`, 70, yOffset + 30)
    doc.text(`Assets: $${formData.financialInfo?.assets}`, 70, yOffset + 50)
    
    doc.end()
    
    logger.info(`CSS Profile PDF generated: ${fileName}`)
    return `/uploads/${fileName}`
  } catch (error) {
    logger.error('PDF generation error:', error)
    throw error
  }
}
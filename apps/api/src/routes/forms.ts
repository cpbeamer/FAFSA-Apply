import { FastifyPluginAsync } from 'fastify'
import { prisma } from '@fafsa/database'
import { generateFAFSAPDF, generateCSSProfilePDF } from '../services/pdfGenerator'
import { logger } from '../utils/logger'

export const formsRoutes: FastifyPluginAsync = async (fastify) => {
  // Generate FAFSA form
  fastify.post('/fafsa', {
    preHandler: [fastify.authenticate],
  }, async (request, reply) => {
    const user = (request as any).user
    const { academicYear } = request.body as { academicYear: string }

    try {
      const profile = await prisma.profile.findUnique({
        where: { userId: user.id },
      })

      if (!profile?.profileComplete) {
        return reply.code(400).send({
          success: false,
          error: 'Please complete your profile before generating forms',
        })
      }

      // Check if form already exists
      let fafsaForm = await prisma.fafsaForm.findUnique({
        where: {
          profileId_academicYear: {
            profileId: profile.id,
            academicYear,
          },
        },
      })

      if (!fafsaForm) {
        // Create new FAFSA form
        fafsaForm = await prisma.fafsaForm.create({
          data: {
            profileId: profile.id,
            academicYear,
            formData: {
              personalInfo: {
                firstName: user.firstName,
                lastName: user.lastName,
                ssn: profile.ssn,
                dateOfBirth: profile.dateOfBirth,
              },
              financialInfo: {
                adjustedGrossIncome: profile.householdIncome,
                householdSize: profile.householdSize,
                dependents: profile.dependents,
                taxFilingStatus: profile.taxFilingStatus,
              },
              educationInfo: {
                gpa: profile.gpa,
                major: profile.major,
                expectedGraduation: profile.expectedGraduation,
              },
            },
            efc: calculateEFC(profile),
            status: 'DRAFT',
          },
        })
      }

      // Generate PDF
      const pdfUrl = await generateFAFSAPDF(fafsaForm)

      await prisma.fafsaForm.update({
        where: { id: fafsaForm.id },
        data: { pdfUrl },
      })

      logger.info(`FAFSA form generated for user: ${user.email}`)

      return reply.send({
        success: true,
        data: {
          ...fafsaForm,
          pdfUrl,
        },
      })
    } catch (error) {
      logger.error('FAFSA generation error:', error)
      return reply.code(500).send({
        success: false,
        error: 'Failed to generate FAFSA form',
      })
    }
  })

  // Generate CSS Profile
  fastify.post('/css', {
    preHandler: [fastify.authenticate],
  }, async (request, reply) => {
    const user = (request as any).user
    const { academicYear, colleges } = request.body as { 
      academicYear: string
      colleges: string[]
    }

    try {
      const profile = await prisma.profile.findUnique({
        where: { userId: user.id },
      })

      if (!profile?.profileComplete) {
        return reply.code(400).send({
          success: false,
          error: 'Please complete your profile before generating forms',
        })
      }

      // Check if form already exists
      let cssProfile = await prisma.cssProfile.findUnique({
        where: {
          profileId_academicYear: {
            profileId: profile.id,
            academicYear,
          },
        },
      })

      if (!cssProfile) {
        // Create new CSS Profile
        cssProfile = await prisma.cssProfile.create({
          data: {
            profileId: profile.id,
            academicYear,
            colleges,
            formData: {
              personalInfo: {
                firstName: user.firstName,
                lastName: user.lastName,
              },
              financialInfo: {
                income: profile.householdIncome,
                assets: 0, // Would be calculated from documents
              },
              familyInfo: {
                householdSize: profile.householdSize,
                dependents: profile.dependents,
              },
            },
            status: 'DRAFT',
          },
        })
      }

      // Generate PDF
      const pdfUrl = await generateCSSProfilePDF(cssProfile)

      await prisma.cssProfile.update({
        where: { id: cssProfile.id },
        data: { pdfUrl },
      })

      logger.info(`CSS Profile generated for user: ${user.email}`)

      return reply.send({
        success: true,
        data: {
          ...cssProfile,
          pdfUrl,
        },
      })
    } catch (error) {
      logger.error('CSS Profile generation error:', error)
      return reply.code(500).send({
        success: false,
        error: 'Failed to generate CSS Profile',
      })
    }
  })
}

function calculateEFC(profile: any): number {
  // Simplified EFC calculation (actual formula is much more complex)
  const income = profile.householdIncome || 0
  const householdSize = profile.householdSize || 1
  
  let efc = income * 0.22 // Base contribution rate
  efc = efc / householdSize // Adjust for household size
  efc = Math.max(0, efc - 5000) // Basic allowance
  
  return Math.round(efc)
}
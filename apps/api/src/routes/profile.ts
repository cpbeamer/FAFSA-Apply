import { FastifyPluginAsync } from 'fastify'
import { prisma } from '@fafsa/database'
import { profileSchema } from '@fafsa/shared'
import { logger } from '../utils/logger'
import { parseDocument } from '../services/documentParser'
import { encryptData } from '../utils/encryption'

export const profileRoutes: FastifyPluginAsync = async (fastify) => {
  // Get profile
  fastify.get('/', {
    preHandler: [fastify.authenticate],
  }, async (request, reply) => {
    const user = (request as any).user

    try {
      const profile = await prisma.profile.findUnique({
        where: { userId: user.id },
        include: {
          documents: {
            select: {
              id: true,
              type: true,
              fileName: true,
              fileSize: true,
              uploadedAt: true,
              parsed: true,
            },
          },
        },
      })

      if (!profile) {
        return reply.code(404).send({
          success: false,
          error: 'Profile not found',
        })
      }

      return reply.send({
        success: true,
        data: profile,
      })
    } catch (error) {
      logger.error('Get profile error:', error)
      return reply.code(500).send({
        success: false,
        error: 'Failed to get profile',
      })
    }
  })

  // Update profile
  fastify.put('/', {
    preHandler: [fastify.authenticate],
    schema: {
      body: profileSchema,
    },
  }, async (request, reply) => {
    const user = (request as any).user
    const data = request.body as any

    try {
      // Encrypt sensitive data
      if (data.ssn) {
        data.ssn = await encryptData(data.ssn)
      }

      const profile = await prisma.profile.update({
        where: { userId: user.id },
        data: {
          ...data,
          profileComplete: true,
        },
      })

      // Log audit
      await prisma.auditLog.create({
        data: {
          userId: user.id,
          action: 'UPDATE',
          entityType: 'Profile',
          entityId: profile.id,
          details: { action: 'Profile updated' },
          ipAddress: request.ip,
          userAgent: request.headers['user-agent'],
        },
      })

      logger.info(`Profile updated for user: ${user.email}`)

      return reply.send({
        success: true,
        data: profile,
        message: 'Profile updated successfully',
      })
    } catch (error) {
      logger.error('Update profile error:', error)
      return reply.code(500).send({
        success: false,
        error: 'Failed to update profile',
      })
    }
  })

  // Document intake
  fastify.post('/intake', {
    preHandler: [fastify.authenticate],
  }, async (request, reply) => {
    const user = (request as any).user

    try {
      const parts = await (request as any).parts()
      const uploadedFiles = []

      for await (const part of parts) {
        if (part.file) {
          // Process file upload
          const buffer = await part.toBuffer()
          const parsedData = await parseDocument(buffer, part.mimetype)

          // Save document record
          const document = await prisma.document.create({
            data: {
              profileId: (await prisma.profile.findUnique({ where: { userId: user.id } }))!.id,
              type: part.fields.type?.value || 'OTHER',
              fileName: part.filename,
              fileSize: buffer.length,
              mimeType: part.mimetype,
              s3Key: `${user.id}/${Date.now()}-${part.filename}`,
              encryptionIv: 'mock-iv',
              parsed: true,
              parsedData,
            },
          })

          uploadedFiles.push(document)
        }
      }

      // Update profile with parsed data
      if (uploadedFiles.length > 0) {
        await updateProfileFromDocuments(user.id, uploadedFiles)
      }

      logger.info(`Documents uploaded for user: ${user.email}`)

      return reply.send({
        success: true,
        data: uploadedFiles,
        message: 'Documents uploaded and parsed successfully',
      })
    } catch (error) {
      logger.error('Document intake error:', error)
      return reply.code(500).send({
        success: false,
        error: 'Failed to process documents',
      })
    }
  })
}

async function updateProfileFromDocuments(userId: string, documents: any[]) {
  const profileData: any = {}

  for (const doc of documents) {
    if (doc.parsedData) {
      const data = doc.parsedData
      
      if (doc.type === 'TAX_RETURN' && data.income) {
        profileData.householdIncome = data.income
        profileData.taxFilingStatus = data.filingStatus
      }
      
      if (doc.type === 'TRANSCRIPT' && data.gpa) {
        profileData.gpa = data.gpa
      }
    }
  }

  if (Object.keys(profileData).length > 0) {
    await prisma.profile.update({
      where: { userId },
      data: profileData,
    })
  }
}
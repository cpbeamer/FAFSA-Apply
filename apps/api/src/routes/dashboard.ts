import { FastifyPluginAsync } from 'fastify'
import { prisma } from '@fafsa/database'
import { logger } from '../utils/logger'

export const dashboardRoutes: FastifyPluginAsync = async (fastify) => {
  // Get dashboard stats
  fastify.get('/stats', {
    preHandler: [fastify.authenticate],
  }, async (request, reply) => {
    const user = (request as any).user

    try {
      const profile = await prisma.profile.findUnique({
        where: { userId: user.id },
      })

      if (!profile) {
        return reply.send({
          success: true,
          data: {
            totalApplications: 0,
            submittedApplications: 0,
            awardedScholarships: 0,
            totalAwardAmount: 0,
            pendingDeadlines: 0,
            matchedScholarships: 0,
            profileCompleteness: 0,
          },
        })
      }

      // Get application stats
      const applications = await prisma.application.findMany({
        where: { profileId: profile.id },
      })

      const submittedApps = applications.filter(a => a.status !== 'DRAFT')
      const awardedApps = applications.filter(a => a.status === 'AWARDED')
      const totalAward = awardedApps.reduce((sum, a) => sum + (a.awardAmount || 0), 0)

      // Get pending deadlines (next 30 days)
      const thirtyDaysFromNow = new Date()
      thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30)

      const pendingDeadlines = await prisma.application.count({
        where: {
          profileId: profile.id,
          status: { in: ['DRAFT', 'SUBMITTED'] },
          deadline: {
            gte: new Date(),
            lte: thirtyDaysFromNow,
          },
        },
      })

      // Get matched scholarships
      const matchedScholarships = await prisma.scholarshipMatch.count({
        where: { profileId: profile.id },
      })

      // Calculate profile completeness
      const profileFields = [
        profile.dateOfBirth,
        profile.ssn,
        profile.gpa,
        profile.major,
        profile.street,
        profile.city,
        profile.state,
        profile.zipCode,
        profile.householdIncome,
        profile.householdSize,
      ]
      const completedFields = profileFields.filter(f => f !== null).length
      const profileCompleteness = Math.round((completedFields / profileFields.length) * 100)

      return reply.send({
        success: true,
        data: {
          totalApplications: applications.length,
          submittedApplications: submittedApps.length,
          awardedScholarships: awardedApps.length,
          totalAwardAmount: totalAward,
          pendingDeadlines,
          matchedScholarships,
          profileCompleteness,
        },
      })
    } catch (error) {
      logger.error('Dashboard stats error:', error)
      return reply.code(500).send({
        success: false,
        error: 'Failed to get dashboard stats',
      })
    }
  })

  // Get recent activity
  fastify.get('/activity', {
    preHandler: [fastify.authenticate],
  }, async (request, reply) => {
    const user = (request as any).user

    try {
      const profile = await prisma.profile.findUnique({
        where: { userId: user.id },
      })

      if (!profile) {
        return reply.send({
          success: true,
          data: [],
        })
      }

      // Get recent applications
      const recentApplications = await prisma.application.findMany({
        where: { profileId: profile.id },
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: {
          scholarship: {
            select: {
              name: true,
              provider: true,
              amount: true,
            },
          },
        },
      })

      // Get recent notifications
      const notifications = await prisma.notification.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: 'desc' },
        take: 10,
      })

      return reply.send({
        success: true,
        data: {
          applications: recentApplications,
          notifications,
        },
      })
    } catch (error) {
      logger.error('Dashboard activity error:', error)
      return reply.code(500).send({
        success: false,
        error: 'Failed to get activity',
      })
    }
  })

  // Get upcoming deadlines
  fastify.get('/deadlines', {
    preHandler: [fastify.authenticate],
  }, async (request, reply) => {
    const user = (request as any).user

    try {
      const profile = await prisma.profile.findUnique({
        where: { userId: user.id },
      })

      if (!profile) {
        return reply.send({
          success: true,
          data: [],
        })
      }

      // Get applications with upcoming deadlines
      const upcomingDeadlines = await prisma.application.findMany({
        where: {
          profileId: profile.id,
          status: { in: ['DRAFT', 'SUBMITTED'] },
          deadline: { gte: new Date() },
        },
        orderBy: { deadline: 'asc' },
        take: 10,
        include: {
          scholarship: {
            select: {
              name: true,
              provider: true,
              amount: true,
            },
          },
        },
      })

      return reply.send({
        success: true,
        data: upcomingDeadlines,
      })
    } catch (error) {
      logger.error('Dashboard deadlines error:', error)
      return reply.code(500).send({
        success: false,
        error: 'Failed to get deadlines',
      })
    }
  })
}
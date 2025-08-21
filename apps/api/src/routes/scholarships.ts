import { FastifyPluginAsync } from 'fastify'
import { prisma } from '@fafsa/database'
import { logger } from '../utils/logger'

export const scholarshipRoutes: FastifyPluginAsync = async (fastify) => {
  // Match scholarships
  fastify.post('/match', {
    preHandler: [fastify.authenticate],
  }, async (request, reply) => {
    const user = (request as any).user

    try {
      const profile = await prisma.profile.findUnique({
        where: { userId: user.id },
      })

      if (!profile) {
        return reply.code(404).send({
          success: false,
          error: 'Profile not found',
        })
      }

      // Get all active scholarships
      const scholarships = await prisma.scholarship.findMany({
        where: { isActive: true },
      })

      // Calculate match scores
      const matches = []
      for (const scholarship of scholarships) {
        const matchScore = calculateMatchScore(profile, scholarship)
        
        if (matchScore > 0) {
          // Check if match already exists
          let match = await prisma.scholarshipMatch.findUnique({
            where: {
              profileId_scholarshipId: {
                profileId: profile.id,
                scholarshipId: scholarship.id,
              },
            },
          })

          if (!match) {
            match = await prisma.scholarshipMatch.create({
              data: {
                profileId: profile.id,
                scholarshipId: scholarship.id,
                matchScore,
                eligibility: calculateEligibility(profile, scholarship),
                recommended: matchScore >= 70,
              },
            })
          }

          matches.push({
            ...match,
            scholarship,
          })
        }
      }

      // Sort by match score
      matches.sort((a, b) => b.matchScore - a.matchScore)

      logger.info(`Scholarship matching completed for user: ${user.email}`)

      return reply.send({
        success: true,
        data: matches,
      })
    } catch (error) {
      logger.error('Scholarship matching error:', error)
      return reply.code(500).send({
        success: false,
        error: 'Failed to match scholarships',
      })
    }
  })

  // Get scholarship details
  fastify.get('/:id', {
    preHandler: [fastify.authenticate],
  }, async (request, reply) => {
    const { id } = request.params as { id: string }
    const user = (request as any).user

    try {
      const scholarship = await prisma.scholarship.findUnique({
        where: { id },
      })

      if (!scholarship) {
        return reply.code(404).send({
          success: false,
          error: 'Scholarship not found',
        })
      }

      // Get user's profile to check match
      const profile = await prisma.profile.findUnique({
        where: { userId: user.id },
      })

      let match = null
      if (profile) {
        match = await prisma.scholarshipMatch.findUnique({
          where: {
            profileId_scholarshipId: {
              profileId: profile.id,
              scholarshipId: id,
            },
          },
        })
      }

      return reply.send({
        success: true,
        data: {
          ...scholarship,
          match,
        },
      })
    } catch (error) {
      logger.error('Get scholarship error:', error)
      return reply.code(500).send({
        success: false,
        error: 'Failed to get scholarship',
      })
    }
  })

  // List all scholarships with filters
  fastify.get('/', {
    preHandler: [fastify.authenticate],
  }, async (request, reply) => {
    const query = request.query as any

    try {
      const where: any = { isActive: true }

      if (query.minAmount) {
        where.amount = { gte: parseFloat(query.minAmount) }
      }
      if (query.major) {
        where.majors = { has: query.major }
      }
      if (query.needBased !== undefined) {
        where.needBased = query.needBased === 'true'
      }
      if (query.meritBased !== undefined) {
        where.meritBased = query.meritBased === 'true'
      }

      const scholarships = await prisma.scholarship.findMany({
        where,
        orderBy: { deadline: 'asc' },
      })

      return reply.send({
        success: true,
        data: scholarships,
      })
    } catch (error) {
      logger.error('List scholarships error:', error)
      return reply.code(500).send({
        success: false,
        error: 'Failed to list scholarships',
      })
    }
  })
}

function calculateMatchScore(profile: any, scholarship: any): number {
  let score = 0
  let criteria = 0

  // GPA match
  if (scholarship.minGPA) {
    criteria++
    if (profile.gpa && profile.gpa >= scholarship.minGPA) {
      score += 20
    }
  }

  // SAT/ACT match
  if (scholarship.minSAT && profile.satScore) {
    criteria++
    if (profile.satScore >= scholarship.minSAT) {
      score += 15
    }
  }
  if (scholarship.minACT && profile.actScore) {
    criteria++
    if (profile.actScore >= scholarship.minACT) {
      score += 15
    }
  }

  // Major match
  if (scholarship.majors?.length > 0 && profile.major) {
    criteria++
    if (scholarship.majors.includes(profile.major)) {
      score += 20
    }
  }

  // State match
  if (scholarship.states?.length > 0 && profile.state) {
    criteria++
    if (scholarship.states.includes(profile.state)) {
      score += 15
    }
  }

  // Demographics match
  if (scholarship.demographics) {
    const demo = scholarship.demographics as any
    if (demo.firstGeneration !== undefined) {
      criteria++
      if (profile.firstGeneration === demo.firstGeneration) {
        score += 15
      }
    }
  }

  // Need-based match
  if (scholarship.needBased && profile.householdIncome) {
    criteria++
    if (profile.householdIncome < 75000) {
      score += 20
    }
  }

  // Normalize score to 0-100
  if (criteria === 0) return 0
  return Math.min(100, Math.round((score / (criteria * 20)) * 100))
}

function calculateEligibility(profile: any, scholarship: any): any {
  const eligibility: any = {}

  if (scholarship.minGPA) {
    eligibility.gpa = {
      required: scholarship.minGPA,
      actual: profile.gpa || 0,
      met: profile.gpa >= scholarship.minGPA,
    }
  }

  if (scholarship.majors?.length > 0) {
    eligibility.major = {
      required: scholarship.majors,
      actual: profile.major,
      met: scholarship.majors.includes(profile.major),
    }
  }

  if (scholarship.states?.length > 0) {
    eligibility.state = {
      required: scholarship.states,
      actual: profile.state,
      met: scholarship.states.includes(profile.state),
    }
  }

  return eligibility
}
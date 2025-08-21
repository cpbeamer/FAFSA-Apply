import { FastifyPluginAsync } from 'fastify'
import * as argon2 from 'argon2'
import { z } from 'zod'
import { prisma } from '@fafsa/database'
import { loginSchema, registerSchema } from '@fafsa/shared'
import { logger } from '../utils/logger'

export const authRoutes: FastifyPluginAsync = async (fastify) => {
  // Register
  fastify.post('/register', {
    schema: {
      body: registerSchema,
    },
  }, async (request, reply) => {
    const { email, password, firstName, lastName, role, phone } = request.body as z.infer<typeof registerSchema>

    try {
      // Check if user exists
      const existingUser = await prisma.user.findUnique({
        where: { email },
      })

      if (existingUser) {
        return reply.code(409).send({
          success: false,
          error: 'User already exists',
        })
      }

      // Hash password
      const passwordHash = await argon2.hash(password)

      // Create user
      const user = await prisma.user.create({
        data: {
          email,
          passwordHash,
          firstName,
          lastName,
          role: role as any,
          phone,
        },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
        },
      })

      // Create empty profile
      await prisma.profile.create({
        data: {
          userId: user.id,
        },
      })

      // Generate tokens
      const token = fastify.jwt.sign({
        id: user.id,
        email: user.email,
        role: user.role,
      })

      const refreshToken = fastify.jwt.sign(
        { id: user.id },
        { expiresIn: '30d' },
      )

      // Create session
      await prisma.session.create({
        data: {
          userId: user.id,
          token,
          refreshToken,
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
        },
      })

      // Log audit
      await prisma.auditLog.create({
        data: {
          userId: user.id,
          action: 'CREATE',
          entityType: 'User',
          entityId: user.id,
          details: { action: 'User registration' },
          ipAddress: request.ip,
          userAgent: request.headers['user-agent'],
        },
      })

      logger.info(`User registered: ${email}`)

      return reply.send({
        success: true,
        data: {
          user,
          token,
          refreshToken,
        },
      })
    } catch (error) {
      logger.error('Registration error:', error)
      return reply.code(500).send({
        success: false,
        error: 'Registration failed',
      })
    }
  })

  // Login
  fastify.post('/login', {
    schema: {
      body: loginSchema,
    },
  }, async (request, reply) => {
    const { email, password } = request.body as z.infer<typeof loginSchema>

    try {
      // Find user
      const user = await prisma.user.findUnique({
        where: { email },
      })

      if (!user) {
        return reply.code(401).send({
          success: false,
          error: 'Invalid credentials',
        })
      }

      // Verify password
      const valid = await argon2.verify(user.passwordHash, password)
      if (!valid) {
        return reply.code(401).send({
          success: false,
          error: 'Invalid credentials',
        })
      }

      // Generate tokens
      const token = fastify.jwt.sign({
        id: user.id,
        email: user.email,
        role: user.role,
      })

      const refreshToken = fastify.jwt.sign(
        { id: user.id },
        { expiresIn: '30d' },
      )

      // Create session
      await prisma.session.create({
        data: {
          userId: user.id,
          token,
          refreshToken,
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        },
      })

      // Update last login
      await prisma.user.update({
        where: { id: user.id },
        data: { lastLogin: new Date() },
      })

      // Log audit
      await prisma.auditLog.create({
        data: {
          userId: user.id,
          action: 'VIEW',
          entityType: 'Session',
          entityId: user.id,
          details: { action: 'User login' },
          ipAddress: request.ip,
          userAgent: request.headers['user-agent'],
        },
      })

      logger.info(`User logged in: ${email}`)

      return reply.send({
        success: true,
        data: {
          user: {
            id: user.id,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            role: user.role,
          },
          token,
          refreshToken,
        },
      })
    } catch (error) {
      logger.error('Login error:', error)
      return reply.code(500).send({
        success: false,
        error: 'Login failed',
      })
    }
  })

  // Refresh token
  fastify.post('/refresh', async (request, reply) => {
    const { refreshToken } = request.body as { refreshToken: string }

    try {
      // Verify refresh token
      const decoded = fastify.jwt.verify(refreshToken) as { id: string }

      // Find session
      const session = await prisma.session.findFirst({
        where: {
          refreshToken,
          userId: decoded.id,
        },
        include: {
          user: true,
        },
      })

      if (!session) {
        return reply.code(401).send({
          success: false,
          error: 'Invalid refresh token',
        })
      }

      // Generate new tokens
      const newToken = fastify.jwt.sign({
        id: session.user.id,
        email: session.user.email,
        role: session.user.role,
      })

      const newRefreshToken = fastify.jwt.sign(
        { id: session.user.id },
        { expiresIn: '30d' },
      )

      // Update session
      await prisma.session.update({
        where: { id: session.id },
        data: {
          token: newToken,
          refreshToken: newRefreshToken,
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        },
      })

      return reply.send({
        success: true,
        data: {
          token: newToken,
          refreshToken: newRefreshToken,
        },
      })
    } catch (error) {
      logger.error('Token refresh error:', error)
      return reply.code(401).send({
        success: false,
        error: 'Token refresh failed',
      })
    }
  })

  // Logout
  fastify.post('/logout', {
    preHandler: [fastify.authenticate],
  }, async (request, reply) => {
    const user = (request as any).user

    try {
      // Delete session
      await prisma.session.deleteMany({
        where: {
          userId: user.id,
          token: request.headers.authorization?.replace('Bearer ', ''),
        },
      })

      logger.info(`User logged out: ${user.email}`)

      return reply.send({
        success: true,
        message: 'Logged out successfully',
      })
    } catch (error) {
      logger.error('Logout error:', error)
      return reply.code(500).send({
        success: false,
        error: 'Logout failed',
      })
    }
  })

  // Get current user
  fastify.get('/me', {
    preHandler: [fastify.authenticate],
  }, async (request, reply) => {
    const user = (request as any).user

    try {
      const userData = await prisma.user.findUnique({
        where: { id: user.id },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
          emailVerified: true,
          profile: {
            select: {
              id: true,
              profileComplete: true,
            },
          },
        },
      })

      return reply.send({
        success: true,
        data: userData,
      })
    } catch (error) {
      logger.error('Get user error:', error)
      return reply.code(500).send({
        success: false,
        error: 'Failed to get user data',
      })
    }
  })
}
import Fastify from 'fastify'
import cors from '@fastify/cors'
import helmet from '@fastify/helmet'
import rateLimit from '@fastify/rate-limit'
import jwt from '@fastify/jwt'
import multipart from '@fastify/multipart'
import sensible from '@fastify/sensible'
import { config } from './config'
import { logger } from './utils/logger'
import { authRoutes } from './routes/auth'
import { profileRoutes } from './routes/profile'
import { formsRoutes } from './routes/forms'
import { scholarshipRoutes } from './routes/scholarships'
import { applicationRoutes } from './routes/applications'
import { essayRoutes } from './routes/essays'
import { appealRoutes } from './routes/appeals'
import { auditRoutes } from './routes/audit'
import { dashboardRoutes } from './routes/dashboard'

const server = Fastify({
  logger: false,
  trustProxy: true,
})

async function buildServer() {
  await server.register(helmet, {
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", "data:", "https:"],
      },
    },
  })

  await server.register(cors, {
    origin: config.CORS_ORIGIN,
    credentials: true,
  })

  await server.register(rateLimit, {
    max: 100,
    timeWindow: '1 minute',
  })

  await server.register(jwt, {
    secret: config.JWT_SECRET,
    sign: {
      expiresIn: config.JWT_EXPIRES_IN,
    },
  })

  await server.register(multipart, {
    limits: {
      fileSize: 10 * 1024 * 1024, // 10MB
      files: 10,
    },
  })

  await server.register(sensible)

  server.decorate('authenticate', async function (request: any, reply: any) {
    try {
      await request.jwtVerify()
    } catch (err) {
      reply.send(err)
    }
  })

  server.decorate('authorize', function (roles: string[]) {
    return async function (request: any, reply: any) {
      const userRole = request.user?.role
      if (!userRole || !roles.includes(userRole)) {
        reply.code(403).send({ error: 'Forbidden' })
      }
    }
  })

  await server.register(authRoutes, { prefix: '/api/auth' })
  await server.register(profileRoutes, { prefix: '/api/profile' })
  await server.register(formsRoutes, { prefix: '/api/forms' })
  await server.register(scholarshipRoutes, { prefix: '/api/scholarships' })
  await server.register(applicationRoutes, { prefix: '/api/applications' })
  await server.register(essayRoutes, { prefix: '/api/essays' })
  await server.register(appealRoutes, { prefix: '/api/appeals' })
  await server.register(auditRoutes, { prefix: '/api/audit' })
  await server.register(dashboardRoutes, { prefix: '/api/dashboard' })

  server.get('/health', async () => {
    return { status: 'ok', timestamp: new Date().toISOString() }
  })

  server.setErrorHandler((error, request, reply) => {
    logger.error({
      err: error,
      request: {
        method: request.method,
        url: request.url,
        params: request.params,
        query: request.query,
      },
    })

    if (error.validation) {
      reply.status(400).send({
        error: 'Validation Error',
        message: error.message,
      })
    } else {
      reply.status(error.statusCode || 500).send({
        error: error.name || 'Internal Server Error',
        message: error.message || 'Something went wrong',
      })
    }
  })

  return server
}

async function start() {
  try {
    const server = await buildServer()
    await server.listen({ port: config.PORT, host: '0.0.0.0' })
    logger.info(`Server listening on port ${config.PORT}`)
  } catch (err) {
    logger.error(err)
    process.exit(1)
  }
}

start()
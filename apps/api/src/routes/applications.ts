import { FastifyPluginAsync } from 'fastify'
import { prisma } from '@fafsa/database'
import { logger } from '../utils/logger'

export const applicationRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.post('/submit', {
    preHandler: [fastify.authenticate],
  }, async (request, reply) => {
    return reply.send({ success: true, message: 'Application routes - to be implemented' })
  })
}
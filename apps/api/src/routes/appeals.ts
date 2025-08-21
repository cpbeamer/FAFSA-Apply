import { FastifyPluginAsync } from 'fastify'

export const appealRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.post('/draft', {
    preHandler: [fastify.authenticate],
  }, async (request, reply) => {
    return reply.send({ success: true, message: 'Appeal routes - to be implemented' })
  })
}
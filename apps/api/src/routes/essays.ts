import { FastifyPluginAsync } from 'fastify'

export const essayRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.post('/generate', {
    preHandler: [fastify.authenticate],
  }, async (request, reply) => {
    return reply.send({ success: true, message: 'Essay routes - to be implemented' })
  })
}
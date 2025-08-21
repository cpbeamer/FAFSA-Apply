import { FastifyPluginAsync } from 'fastify'
import { prisma } from '@fafsa/database'

export const auditRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get('/:userId', {
    preHandler: [fastify.authenticate],
  }, async (request, reply) => {
    const { userId } = request.params as { userId: string }
    
    const logs = await prisma.auditLog.findMany({
      where: { userId },
      orderBy: { timestamp: 'desc' },
      take: 100,
    })
    
    return reply.send({ success: true, data: logs })
  })
}
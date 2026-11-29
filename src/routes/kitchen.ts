import { Hono } from 'hono'
import type { DatabaseSync } from 'node:sqlite'
import { advanceTicket, listTickets } from '../domain/tickets.ts'
import { isRejection } from '../rejection.ts'
import { parseId } from './body.ts'

const NOT_YET = { error: 'Pas encore disponible' }

export function kitchenRoutes(db: DatabaseSync): Hono {
  const routes = new Hono()

  routes.get('/kitchen/tickets', (c) => c.json(listTickets(db)))

  routes.post('/kitchen/tickets/:id/advance', (c) => {
    const id = parseId(c.req.param('id'))
    if (id === null) return c.json({ error: 'Ticket inconnu' }, 404)
    const result = advanceTicket(db, id)
    if (isRejection(result)) return c.json({ error: result.error }, result.status)
    return c.json(result)
  })

  routes.post('/kitchen/tickets/:id/seen', (c) => c.json(NOT_YET, 501))

  routes.get('/kitchen/board', (c) => c.json(NOT_YET, 501))

  routes.post('/kitchen/board/:dishId/sell-out', (c) => c.json(NOT_YET, 501))

  return routes
}

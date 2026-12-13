import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// /visit keeps its whole state in ?stage/&step/&tab. If the route is prerendered as static,
// the production client router treats every /visit?… URL as one cached entry pinned to the
// query the page was first loaded with, so router.push between steps silently does nothing
// after a refresh or a shared link. The route must render per request.
describe('/visit route', () => {
  it('opts into request-time rendering with connection()', () => {
    const page = readFileSync('app/visit/page.tsx', 'utf8')
    expect(page).toMatch(/import \{ connection \} from 'next\/server'/)
    expect(page).toMatch(/await connection\(\)/)
  })
})

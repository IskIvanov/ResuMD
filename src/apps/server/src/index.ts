import { type Context, type Env, Hono } from 'hono'
import { validateResumeMd } from '@resumd/core/resume-md/schema.ts'

const app = new Hono()

app.get('/', (context: Context<Env>) => {
  return context.text('Hello Hono!')
})

app.post('/validate', async (context: Context<Env>) => {
  const markdown = context.req.raw.body
  console.log(markdown)
  const isValid = validateResumeMd(markdown)
  console.log(isValid)
  return context.json({ isValid })
})
export default app

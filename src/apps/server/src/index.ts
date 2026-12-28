import { Context, Env, Hono } from 'hono'

const app = new Hono()

app.get('/', (context: Context<Env>) => {
  return context.text('Hello Hono!')
})

app.post('/validate', async (context: Context<Env>) => {
  const markdown = context.req.raw.body
  console.log(markdown)
  return context.json({ isValid: true })
})
export default app

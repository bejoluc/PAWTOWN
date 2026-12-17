import { preview } from 'vite'

// Keep the preview in-process so Windows doesn't need to kill an npm process tree.
export default async function setup() {
  const server = await preview({
    preview: { host: '127.0.0.1', port: 4173, strictPort: true },
  })
  return () => server.close()
}

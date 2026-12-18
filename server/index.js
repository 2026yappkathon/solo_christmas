// 진입점. 기능은 server/features/*.js 에 파일 하나씩 둔다.
// 파일을 추가하면 자동으로 /api/<파일명> 에 붙으므로 이 파일은 거의 고칠 일이 없다 (충돌 방지).
import express from 'express';
import { readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const FEATURES_DIR = path.join(ROOT, 'features');
const CLIENT_DIST = path.join(ROOT, '..', 'client', 'dist');
const DEFAULT_PORT = 3001;

export async function createApp() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  const files = (await readdir(FEATURES_DIR)).filter((f) => f.endsWith('.js')).sort();
  for (const file of files) {
    const name = path.basename(file, '.js');
    const mod = await import(pathToFileURL(path.join(FEATURES_DIR, file)).href);
    if (typeof mod.default !== 'function') {
      throw new Error(`server/features/${file} 는 express.Router 를 default export 해야 한다`);
    }
    app.use(`/api/${name}`, mod.default);
  }

  app.use('/api', (req, res) => res.status(404).json({ error: `없는 API: ${req.method} ${req.originalUrl}` }));

  if (existsSync(CLIENT_DIST)) {
    app.use(express.static(CLIENT_DIST));
    app.get(/^(?!\/api).*/, (req, res) => res.sendFile(path.join(CLIENT_DIST, 'index.html')));
  }

  // 에러를 삼키지 않는다: 로그를 남기고 화면에는 메시지를 돌려준다.
  app.use((err, req, res, next) => {
    console.error(`[${req.method} ${req.originalUrl}]`, err);
    res.status(err.status ?? 500).json({ error: err.message ?? '서버 오류' });
  });

  return app;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT ?? DEFAULT_PORT);
  const app = await createApp();
  app.listen(port, () => console.log(`server http://localhost:${port}`));
}

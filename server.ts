import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Proxy for Enka.Network to avoid CORS issues
  app.get('/api/enka/:uid', async (req, res) => {
    const { uid } = req.params;
    try {
      const response = await fetch(`https://enka.network/api/uid/${uid}/`, {
        headers: {
          'User-Agent': 'GenshinBuildEvaluator/1.0 (Contact: user@example.com)'
        }
      });
      
      if (!response.ok) {
        if (response.status === 404) {
          return res.status(404).json({ error: 'UID não encontrado ou perfil privado / inexistente.' });
        }
        if (response.status === 429) {
          return res.status(429).json({ error: 'Muitas requisições. Tente novamente em alguns segundos.' });
        }
        return res.status(response.status).json({ error: `Erro na API do Enka: ${response.statusText}` });
      }

      const data = await response.json();
      res.json(data);
    } catch (error: any) {
      console.error('Error fetching Enka API:', error);
      res.status(500).json({ error: 'Erro ao conectar com a API do Enka.Network.' });
    }
  });

  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });

  app.use(vite.middlewares);

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

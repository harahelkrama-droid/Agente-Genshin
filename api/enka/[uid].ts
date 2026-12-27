type ApiRequest = {
  method?: string;
  query?: {
    uid?: string | string[];
  };
  url?: string;
};

type ApiResponse = {
  status: (statusCode: number) => ApiResponse;
  json: (body: unknown) => void;
  end: () => void;
  setHeader: (name: string, value: string) => void;
};

const UID_PATTERN = /^\d{9,10}$/;
const ENKA_USER_AGENT = 'GenshinBuildEvaluator/1.0';

function getUid(req: ApiRequest): string {
  const queryUid = req.query?.uid;
  if (Array.isArray(queryUid)) return queryUid[0] || '';
  if (queryUid) return queryUid;

  const match = req.url?.match(/\/api\/enka\/([^/?]+)/);
  if (!match) return '';

  try {
    return decodeURIComponent(match[1]);
  } catch {
    return '';
  }
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Método não permitido.' });
    return;
  }

  const uid = getUid(req);
  if (!UID_PATTERN.test(uid)) {
    res.status(400).json({ error: 'UID inválido. Informe um UID de 9 ou 10 dígitos.' });
    return;
  }

  try {
    const upstream = await fetch(`https://enka.network/api/uid/${uid}/`, {
      headers: { 'User-Agent': ENKA_USER_AGENT },
      signal: AbortSignal.timeout(15000),
    });
    const responseText = await upstream.text();
    let data: unknown;

    try {
      data = JSON.parse(responseText);
    } catch {
      if (upstream.status === 429) {
        res.status(429).json({ error: 'Muitas requisições. Tente novamente em alguns segundos.' });
        return;
      }
      res.status(502).json({ error: 'O Enka.Network retornou uma resposta inválida.' });
      return;
    }

    // Preserve Enka's status and JSON body so the frontend can distinguish
    // private profiles, missing UIDs and upstream rate limits.
    res.status(upstream.status).json(data);
  } catch (error) {
    console.error('Enka proxy error:', error);
    res.status(500).json({ error: 'Erro ao conectar com o Enka.Network.' });
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Falta GEMINI_API_KEY en variables de entorno' });
  }

  try {
    const { contents, systemInstruction } = req.body || {};

    if (!Array.isArray(contents) || contents.length === 0) {
      return res.status(400).json({ error: 'El historial de mensajes no es válido' });
    }

    const promptLimpio = typeof systemInstruction === 'string'
      ? systemInstruction.slice(0, 2000)
      : '';

    const payloadSize = JSON.stringify(contents).length;
    if (payloadSize > 20000) {
      return res.status(400).json({ error: 'Conversación muy larga; reinicia el chat.' });
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

    const upstream = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents,
        systemInstruction: promptLimpio
          ? { parts: [{ text: promptLimpio }] }
          : undefined,
      }),
    });

    const data = await upstream.json();
    return res.status(upstream.status).json(data);
  } catch (error) {
    return res.status(500).json({ error: 'Error interno al conectar con Gemini' });
  }
}

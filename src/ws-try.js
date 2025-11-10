// src/ws-endurance.ts
// Opción B: Test Artillery en TypeScript con `processor` inline
// Node 18+ recomendado (fetch nativo). Si usas dotenv, mantén `dotenv/config`.
require('dotenv/config');

// ==== Env & helpers ====
const TOKEN_URL = process.env.TOKEN_URL;
const APIKEY_VALUE = process.env.H1_VALUE;
const USERNAME_VALUE = process.env.H2_VALUE;
const PASSWORD_VALUE = process.env.H3_VALUE;

const headers = {
  'x-api-key': APIKEY_VALUE,
  'Username': USERNAME_VALUE,
  'Password': PASSWORD_VALUE,
};

// ==== Processor inline ====
async function generateToken(context, events, done) {
  // console.log('TOKEN_URL:', TOKEN_URL);
  // console.log('Headers:', headers);

  try {
    const res = await fetch(TOKEN_URL, { method: 'GET', headers: headers });
    const bodyText = await res.text();
    if (!res.ok) throw new Error(`Token ${res.status}: ${bodyText.slice(0, 200)}`);

    // console.log('Response status:', res.status);
    // console.log('Raw body:', bodyText);

    let parsed;
    try {
      parsed = JSON.parse(bodyText);
      // console.log('Parsed JSON:', parsed);
    }
    catch { throw new Error(`Invalid JSON: ${bodyText.slice(0, 200)}`); }

    const token = parsed?.token ?? parsed?.data?.token;
    if (!token || typeof token !== 'string') throw new Error(`Token not found: ${bodyText.slice(0, 200)}`);
    // console.log('Extracted token:', token);

    context.vars.token = token;
    const baseUrl = (context && context.config && context.config.target);
    context.vars.wsUrl = `${baseUrl}?token=${encodeURIComponent(token)}`;
    console.log('wsUrl generado:', context.vars.wsUrl);

    events.log(`Token OK. wsUrl: ${context.vars.wsUrl}`);
    done();
  } catch (err) {
    console.error('Error en generateToken:', err);
    done(err);
  }
}

module.exports = { generateToken };

if (require.main === module) {
  const context = { vars: {}, config: { target: 'wss://websocket.vantagebb.io' } };
  const events = { log: console.log };

  generateToken(context, events, (err) => {
    if (err) {
      console.error('Error final:', err);
    } else {
      console.log('Finalizó correctamente');
      console.log('Contexto final:', context);
    }
  });
}

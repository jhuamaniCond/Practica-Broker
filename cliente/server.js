const express = require('express');
const net     = require('net');
const path    = require('path');

const app = express();
const PORT         = 3000;
const BROKER_HOST  = process.env.BROKER_HOST || 'broker';
const BROKER_PORT  = parseInt(process.env.BROKER_PORT || '5000');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ── Función auxiliar: enviar mensaje al Broker vía TCP ─────────────────────────
function consultarBroker(mensaje) {
  return new Promise((resolve, reject) => {
    const cliente = new net.Socket();
    let respuesta = '';

    cliente.setTimeout(5000);

    cliente.connect(BROKER_PORT, BROKER_HOST, () => {
      console.log(`[Cliente-Web] Conectado al Broker (${BROKER_HOST}:${BROKER_PORT})`);
      console.log(`[Cliente-Web] Enviando: ${mensaje}`);
      cliente.write(mensaje + '\n');
    });

    cliente.on('data', (data) => {
      respuesta += data.toString();
    });

    cliente.on('end', () => {
      const resp = respuesta.trim();
      console.log(`[Cliente-Web] Respuesta del Broker: ${resp}`);
      cliente.destroy();
      resolve(resp);
    });

    cliente.on('timeout', () => {
      cliente.destroy();
      reject(new Error('Timeout: el Broker no respondió a tiempo'));
    });

    cliente.on('error', (err) => {
      reject(new Error(`No se pudo conectar al Broker: ${err.message}`));
    });
  });
}

// ── Endpoint principal ─────────────────────────────────────────────────────────
app.post('/api/calcular', async (req, res) => {
  const { operacion, a, b } = req.body;

  // Validaciones
  if (!operacion || a === undefined || b === undefined) {
    return res.status(400).json({ error: 'Faltan parámetros: operacion, a, b' });
  }
  if (isNaN(Number(a)) || isNaN(Number(b))) {
    return res.status(400).json({ error: 'Los operandos deben ser números válidos' });
  }

  const mensaje = `${operacion.toUpperCase()}|${a}|${b}`;

  try {
    const respuesta = await consultarBroker(mensaje);
    const partes    = respuesta.split('|');

    if (partes[0] === 'RESULTADO') {
      return res.json({
        exito:     true,
        operacion: operacion.toUpperCase(),
        a:         Number(a),
        b:         Number(b),
        resultado: parseFloat(partes[1]),
      });
    } else if (partes[0] === 'ERROR') {
      return res.json({ exito: false, error: partes[1] });
    } else {
      return res.json({ exito: false, error: 'Respuesta inesperada del Broker' });
    }
  } catch (err) {
    console.error(`[Cliente-Web] Error: ${err.message}`);
    return res.status(503).json({ exito: false, error: err.message });
  }
});

// ── Health check ───────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => res.json({ status: 'ok' }));

app.listen(PORT, () => {
  console.log(`[Cliente-Web] Servidor HTTP iniciado en http://localhost:${PORT}`);
  console.log(`[Cliente-Web] Broker configurado en ${BROKER_HOST}:${BROKER_PORT}`);
});

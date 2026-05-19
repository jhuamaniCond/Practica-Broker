// ── Configuración de operaciones ───────────────────────────────────────────────
const OPS_CONFIG = {
  SUMA: {
    symbol:    '+',
    btnClass:  'btn-suma',
    hiClass:   'hi-suma',
    nodeId:    'node-suma',
    arrowId:   'arrow-suma',
    arrowLbl:  'arrow-suma-label',
    archClass: 'highlighted-suma',
    label:     'Suma',
  },
  RESTA: {
    symbol:    '−',
    btnClass:  'btn-resta',
    hiClass:   'hi-resta',
    nodeId:    'node-resta',
    arrowId:   'arrow-resta',
    arrowLbl:  'arrow-resta-label',
    archClass: 'highlighted-resta',
    label:     'Resta',
  },
  MULTIPLICACION: {
    symbol:    '×',
    btnClass:  'btn-multi',
    hiClass:   'hi-multi',
    nodeId:    'node-multi',
    arrowId:   'arrow-multi',
    arrowLbl:  'arrow-multi-label',
    archClass: 'highlighted-multi',
    label:     'Multiplicación',
  },
  DIVISION: {
    symbol:    '÷',
    btnClass:  'btn-div',
    hiClass:   'hi-div',
    nodeId:    'node-div',
    arrowId:   'arrow-div',
    arrowLbl:  'arrow-div-label',
    archClass: 'highlighted-div',
    label:     'División',
  },
};

// IDs de todas las flechas de servidor
const ALL_SERVER_ARROWS = ['arrow-suma', 'arrow-resta', 'arrow-multi', 'arrow-div'];
const ALL_SERVER_LABELS = ['arrow-suma-label', 'arrow-resta-label', 'arrow-multi-label', 'arrow-div-label'];

// ── Estado ────────────────────────────────────────────────────────────────────
let selectedOp = null;
let history    = [];

// ── Refs al DOM ────────────────────────────────────────────────────────────────
const inputA      = document.getElementById('operand-a');
const inputB      = document.getElementById('operand-b');
const opSymbol    = document.getElementById('op-symbol');

const panelIdle    = document.getElementById('result-idle');
const panelLoading = document.getElementById('result-loading');
const panelSuccess = document.getElementById('result-success');
const panelError   = document.getElementById('result-error');
const resultEq     = document.getElementById('result-equation');
const resultVal    = document.getElementById('result-value');
const resultRoute  = document.getElementById('result-route');
const errorMsg     = document.getElementById('error-message');

const historyList  = document.getElementById('history-list');
const btnClearHist = document.getElementById('btn-clear-history');

const nodeBroker = document.getElementById('node-broker');
const nodeClient = document.getElementById('node-client');
const arrowCb    = document.getElementById('arrow-cb');
const arrowCbLbl = document.getElementById('arrow-cb-label');

// ── Botones de operación ───────────────────────────────────────────────────────
document.querySelectorAll('.op-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    selectedOp = btn.dataset.op;
    document.querySelectorAll('.op-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    opSymbol.textContent = OPS_CONFIG[selectedOp].symbol;
    if (inputA.value.trim() !== '' && inputB.value.trim() !== '') {
      calcular();
    } else {
      showPanel('idle');
    }
  });
});

[inputA, inputB].forEach(inp => {
  inp.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && selectedOp) calcular();
  });
});

// ── Panel de resultado ─────────────────────────────────────────────────────────
function showPanel(name) {
  panelIdle.classList.add('hidden');
  panelLoading.classList.add('hidden');
  panelSuccess.classList.add('hidden');
  panelError.classList.add('hidden');
  if (name === 'idle')    panelIdle.classList.remove('hidden');
  if (name === 'loading') panelLoading.classList.remove('hidden');
  if (name === 'success') panelSuccess.classList.remove('hidden');
  if (name === 'error')   panelError.classList.remove('hidden');
}

// ── Utilidad ───────────────────────────────────────────────────────────────────
function delay(ms) { return new Promise(res => setTimeout(res, ms)); }

function getArrow(id) { return document.getElementById(id); }
function getLabel(id) { return document.getElementById(id); }

// ── RESET del diagrama ─────────────────────────────────────────────────────────
function resetArch() {
  // Limpiar nodos
  document.querySelectorAll('.arch-node').forEach(n => {
    n.classList.remove(
      'pulse', 'node-success', 'node-error',
      'highlighted-suma', 'highlighted-resta',
      'highlighted-multi', 'highlighted-div'
    );
  });
  nodeClient.classList.add('active');

  // Limpiar flecha Cliente-Broker
  arrowCb.classList.remove('arrow-active', 'arrow-return', 'arrow-return-error');
  arrowCbLbl.textContent = '';

  // Limpiar las 4 flechas de servidor
  ALL_SERVER_ARROWS.forEach(id => {
    const el = getArrow(id);
    if (el) el.classList.remove('arrow-active', 'arrow-return', 'arrow-return-error');
  });
  ALL_SERVER_LABELS.forEach(id => {
    const el = getLabel(id);
    if (el) el.textContent = '';
  });
}

// ── ANIMACIÓN IDA: Cliente → Broker → Servidor específico ─────────────────────
async function animateForward(op, a, b) {
  const cfg = OPS_CONFIG[op];
  resetArch();

  // Paso 1: Cliente → Broker (flecha principal)
  await delay(80);
  arrowCb.classList.add('arrow-active');
  arrowCbLbl.textContent = `${op}|${a}|${b}`;

  // Paso 2: Broker recibe y decide
  await delay(480);
  nodeBroker.classList.add('pulse');

  // Paso 3: Broker → Servidor específico (solo esa flecha)
  await delay(380);
  const serverArrow = getArrow(cfg.arrowId);
  const serverLabel = getLabel(cfg.arrowLbl);
  const serverNode  = document.getElementById(cfg.nodeId);

  if (serverArrow) serverArrow.classList.add('arrow-active');
  if (serverLabel) serverLabel.textContent = op;
  if (serverNode)  serverNode.classList.add(cfg.archClass);
}

// ── ANIMACIÓN VUELTA: Servidor → Broker → Cliente ─────────────────────────────
async function animateReturn(op, resultado, isError) {
  const cfg       = OPS_CONFIG[op];
  const returnCls = isError ? 'arrow-return-error' : 'arrow-return';
  const label     = isError ? 'ERROR' : `= ${resultado}`;

  const serverArrow = getArrow(cfg.arrowId);
  const serverLabel = getLabel(cfg.arrowLbl);
  const serverNode  = document.getElementById(cfg.nodeId);

  // Paso 4: flecha Servidor → Broker se invierte
  await delay(280);
  if (serverArrow) {
    serverArrow.classList.remove('arrow-active');
    serverArrow.classList.add(returnCls);
  }
  if (serverLabel) serverLabel.textContent = label;

  // Paso 5: Broker procesa la respuesta
  await delay(480);
  if (serverNode) serverNode.classList.remove(cfg.archClass);
  nodeBroker.classList.add('pulse');

  // Paso 6: Broker → Cliente flecha invertida
  await delay(380);
  if (serverArrow) serverArrow.classList.remove(returnCls);
  if (serverLabel) serverLabel.textContent = '';
  nodeBroker.classList.remove('pulse');

  arrowCb.classList.remove('arrow-active');
  arrowCb.classList.add(returnCls);
  arrowCbLbl.textContent = label;

  // Paso 7: Cliente recibe la respuesta
  await delay(380);
  nodeClient.classList.remove('active');
  nodeClient.classList.add(isError ? 'node-error' : 'node-success');

  // Paso 8: volver al estado base
  await delay(2500);
  resetArch();
}

// ── CÁLCULO PRINCIPAL ──────────────────────────────────────────────────────────
async function calcular() {
  const a = inputA.value.trim();
  const b = inputB.value.trim();

  if (!selectedOp)  { showPanel('idle'); return; }
  if (a === '' || b === '') { showError('Por favor ingresa ambos operandos.'); return; }
  if (isNaN(Number(a)) || isNaN(Number(b))) { showError('Los operandos deben ser valores numéricos.'); return; }

  showPanel('loading');

  // Animación de ida + fetch en paralelo
  const fetchPromise = fetch('/api/calcular', {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({ operacion: selectedOp, a: Number(a), b: Number(b) }),
  }).then(r => r.json());

  const [, data] = await Promise.all([
    animateForward(selectedOp, a, b),
    fetchPromise,
  ]);

  const cfg = OPS_CONFIG[selectedOp];

  if (data.exito) {
    const expr = `${a} ${cfg.symbol} ${b}`;
    const res  = formatNum(data.resultado);

    resultEq.textContent    = expr + ' =';
    resultVal.textContent   = res;
    resultRoute.textContent = `Srv.${cfg.label} → Broker:5000 → Cliente`;
    showPanel('success');

    animateReturn(selectedOp, res, false);
    addHistory(selectedOp, expr, res, false);
  } else {
    const msg = data.error || 'Error desconocido';
    showError(msg);
    addHistory(selectedOp, `${a} ${cfg.symbol} ${b}`, msg, true);
    animateReturn(selectedOp, msg, true);
  }
}

// ── HELPERS ────────────────────────────────────────────────────────────────────
function showError(msg) {
  errorMsg.textContent = msg;
  showPanel('error');
}

function formatNum(n) {
  if (Number.isInteger(n)) return String(n);
  return parseFloat(n.toFixed(6)).toString();
}

function addHistory(op, expr, result, isErr) {
  const cfg  = OPS_CONFIG[op] || {};
  const item = document.createElement('li');
  item.className = 'history-item';
  item.innerHTML = `
    <span class="hi-op ${isErr ? 'hi-err' : cfg.hiClass}">${op}</span>
    <span class="hi-expr">${expr}</span>
    <span class="hi-res">${isErr ? '⚠ ' + result : '= ' + result}</span>
  `;
  const empty = historyList.querySelector('.history-empty');
  if (empty) empty.remove();
  historyList.prepend(item);
  history.unshift({ op, expr, result, isErr });
}

btnClearHist.addEventListener('click', () => {
  history = [];
  historyList.innerHTML = '<li class="history-empty">Aún no hay operaciones realizadas.</li>';
});

// ── INIT ───────────────────────────────────────────────────────────────────────
showPanel('idle');

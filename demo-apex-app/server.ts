import http from 'node:http';
import { URL } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { DB_PATH, seedDatabase } from '../db/seeder';

const PORT = Number(process.env.APEX_DEMO_PORT || 4173);

seedDatabase();

function openDb(): DatabaseSync {
  return new DatabaseSync(DB_PATH);
}

function sendJson(res: http.ServerResponse, status: number, payload: unknown): void {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

function sendHtml(res: http.ServerResponse, html: string): void {
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(html);
}

async function parseBody(req: http.IncomingMessage): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const raw = Buffer.concat(chunks).toString('utf-8');
  return raw ? JSON.parse(raw) : {};
}

const STYLES = `
  body { font-family: 'Segoe UI', system-ui, sans-serif; margin: 0; background: #f3f4f6; color: #1f2937; }
  .t-Header { background: #1e3a5f; color: #fff; padding: 12px 24px; display: flex; justify-content: space-between; align-items: center; }
  .t-Header nav a { color: #dbeafe; margin-left: 16px; text-decoration: none; font-weight: 600; }
  .t-Body-main { max-width: 1080px; margin: 24px auto; padding: 0 16px; }
  .t-Region { background: #fff; border: 1px solid #e5e7eb; border-radius: 6px; padding: 20px; box-shadow: 0 1px 2px rgba(0,0,0,.05); }
  .t-Login-container { max-width: 400px; margin: 80px auto; background: #fff; padding: 28px; border-radius: 8px; border: 1px solid #e5e7eb; }
  .t-Form-fieldContainer { margin-bottom: 14px; display: flex; flex-direction: column; gap: 4px; }
  .t-Form-input, select { padding: 8px 10px; border: 1px solid #cbd5e1; border-radius: 4px; font-size: 14px; }
  .t-Button { padding: 8px 14px; border: 1px solid #cbd5e1; border-radius: 4px; background: #fff; cursor: pointer; font-weight: 600; }
  .t-Button--hot { background: #0f62fe; color: #fff; border-color: #0f62fe; }
  .t-Button--danger { background: #dc2626; color: #fff; border-color: #dc2626; }
  .t-Alert--warning { background: #fef2f2; color: #991b1b; border: 1px solid #fecaca; padding: 10px 12px; border-radius: 4px; margin-bottom: 14px; display: none; }
  .t-Alert--success { background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; padding: 10px 12px; border-radius: 4px; margin-bottom: 14px; display: none; }
  .a-Toolbar { display: flex; gap: 10px; align-items: center; margin-bottom: 14px; }
  table.a-GV-table { width: 100%; border-collapse: collapse; }
  table.a-GV-table th, table.a-GV-table td { border-bottom: 1px solid #e5e7eb; padding: 10px; text-align: left; font-size: 14px; }
  table.a-GV-table th { background: #f8fafc; font-weight: 600; }
  .ui-dialog-overlay { position: fixed; inset: 0; background: rgba(15,23,42,.5); display: none; align-items: center; justify-content: center; z-index: 100; }
  .ui-dialog { background: #fff; border-radius: 6px; width: 460px; max-width: 92vw; padding: 20px; box-shadow: 0 10px 30px rgba(0,0,0,.2); }
  .ui-dialog-titlebar { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #e5e7eb; padding-bottom: 10px; margin-bottom: 14px; }
  .a-PopupLOV-wrapper { display: flex; gap: 6px; }
  .a-PopupLOV-list { list-style: none; padding: 0; margin: 10px 0 0; max-height: 200px; overflow-y: auto; border: 1px solid #e5e7eb; border-radius: 4px; }
  .a-PopupLOV-item { padding: 8px 10px; cursor: pointer; border-bottom: 1px solid #f1f5f9; }
  .a-PopupLOV-item:hover { background: #eff6ff; }
`;

const LOGIN_HTML = `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><title>Oracle APEX — Sign In</title><style>${STYLES}</style></head>
<body>
  <div class="t-Login-container">
    <h2>Oracle APEX Credit Portal</h2>
    <div id="APEX_ERROR_ALERT" class="t-Alert--warning" role="alert"></div>
    <form id="wwvFlowForm">
      <div class="t-Form-fieldContainer">
        <label for="P9999_USERNAME">Username</label>
        <input id="P9999_USERNAME" class="t-Form-input" type="text" autocomplete="username" />
      </div>
      <div class="t-Form-fieldContainer">
        <label for="P9999_PASSWORD">Password</label>
        <input id="P9999_PASSWORD" class="t-Form-input" type="password" autocomplete="current-password" />
      </div>
      <button id="B_SIGN_IN" type="submit" class="t-Button t-Button--hot">Sign In</button>
    </form>
  </div>
  <script>
    document.getElementById('wwvFlowForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const alertBox = document.getElementById('APEX_ERROR_ALERT');
      alertBox.style.display = 'none';
      const username = document.getElementById('P9999_USERNAME').value.trim();
      const password = document.getElementById('P9999_PASSWORD').value;
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      if (res.ok) {
        window.location.href = '/credits';
      } else {
        const data = await res.json();
        alertBox.textContent = data.error || 'Invalid Login Credentials';
        alertBox.style.display = 'block';
      }
    });
  </script>
</body></html>`;

const CREDITS_HTML = `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><title>Oracle APEX — Credit Applications (IG)</title><style>${STYLES}</style></head>
<body>
  <header class="t-Header">
    <strong>Oracle APEX · Credit Management</strong>
    <nav>
      <a href="/credits" data-testid="nav-credits">Interactive Grid</a>
      <a href="/reports" data-testid="nav-reports">Financial Reports</a>
    </nav>
  </header>
  <main class="t-Body-main">
    <div class="t-Region a-IG" id="IG_CREDITS">
      <h2>Credit Applications — Interactive Grid</h2>
      <div id="IG_SUCCESS" class="t-Alert--success" role="status"></div>
      <div class="a-Toolbar">
        <input id="IG_SEARCH" class="t-Form-input a-Toolbar-input" placeholder="Search code or client..." />
        <button id="IG_SEARCH_BTN" class="t-Button" type="button">Go</button>
        <button id="IG_ADD_ROW" class="t-Button t-Button--hot" type="button">Add Credit</button>
      </div>
      <table class="a-GV-table" aria-label="Credit Applications">
        <thead>
          <tr>
            <th>Code</th><th>Client</th><th>Amount</th><th>Term (Months)</th><th>Status</th><th>Actions</th>
          </tr>
        </thead>
        <tbody id="IG_ROWS"></tbody>
      </table>
    </div>
  </main>

  <!-- APEX Modal Dialog -->
  <div id="MODAL_OVERLAY" class="ui-dialog-overlay">
    <div class="ui-dialog" role="dialog" aria-labelledby="MODAL_TITLE">
      <div class="ui-dialog-titlebar">
        <strong id="MODAL_TITLE">Credit Application</strong>
        <button id="MODAL_CLOSE" class="t-Button" type="button">X</button>
      </div>
      <div id="MODAL_ALERT" class="t-Alert--warning" role="alert"></div>
      <input type="hidden" id="P10_ID" />
      <div class="t-Form-fieldContainer">
        <label for="P10_APP_CODE">Application Code</label>
        <input id="P10_APP_CODE" class="t-Form-input" type="text" placeholder="CR-2026-099" />
      </div>
      <div class="t-Form-fieldContainer a-PopupLOV" id="LOV_CLIENT_CONTAINER">
        <label for="P10_CLIENT_DISPLAY">Client (Popup LOV)</label>
        <div class="a-PopupLOV-wrapper">
          <input id="P10_CLIENT_DISPLAY" class="t-Form-input" type="text" readonly placeholder="Select client..." style="flex:1" />
          <input id="P10_CLIENT_CODE" type="hidden" />
          <button id="P10_CLIENT_LOV_BTN" class="t-Button a-Button--popupLOV" type="button">LOV</button>
        </div>
      </div>
      <div class="t-Form-fieldContainer">
        <label for="P10_AMOUNT">Amount (ARS)</label>
        <input id="P10_AMOUNT" class="t-Form-input" type="number" />
      </div>
      <div class="t-Form-fieldContainer">
        <label for="P10_TERM">Term (Months)</label>
        <input id="P10_TERM" class="t-Form-input" type="number" value="12" />
      </div>
      <div class="t-Form-fieldContainer">
        <label for="P10_STATUS">Status</label>
        <select id="P10_STATUS">
          <option value="PENDING">PENDING</option>
          <option value="APPROVED">APPROVED</option>
          <option value="REJECTED">REJECTED</option>
        </select>
      </div>
      <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:16px">
        <button id="MODAL_CANCEL" class="t-Button" type="button">Cancel</button>
        <button id="MODAL_SAVE" class="t-Button t-Button--hot" type="button">Save</button>
      </div>
    </div>
  </div>

  <!-- Popup LOV Dialog -->
  <div id="LOV_OVERLAY" class="ui-dialog-overlay" style="z-index:200">
    <div class="ui-dialog a-PopupLOV-dialog" role="dialog" aria-label="Search Client">
      <div class="ui-dialog-titlebar">
        <strong>Select Client</strong>
        <button id="LOV_CLOSE" class="t-Button" type="button">X</button>
      </div>
      <input id="LOV_SEARCH" class="t-Form-input a-PopupLOV-search" placeholder="Filter clients..." style="width:100%;box-sizing:border-box" />
      <ul id="LOV_LIST" class="a-PopupLOV-list"></ul>
    </div>
  </div>

  <script>
    let allClients = [];

    async function loadGrid(query = '') {
      const res = await fetch('/api/credits?q=' + encodeURIComponent(query));
      const rows = await res.json();
      const tbody = document.getElementById('IG_ROWS');
      tbody.innerHTML = rows.map(r => \`
        <tr data-id="\${r.id}" data-code="\${r.app_code}">
          <td>\${r.app_code}</td>
          <td>\${r.client_name} (\${r.client_code})</td>
          <td>\${Number(r.amount).toLocaleString('en-US')}</td>
          <td>\${r.term_months}</td>
          <td>\${r.status}</td>
          <td>
            <button class="t-Button btn-edit" data-id="\${r.id}" type="button">Edit</button>
            <button class="t-Button t-Button--danger btn-delete" data-id="\${r.id}" type="button">Delete</button>
          </td>
        </tr>\`).join('');

      tbody.querySelectorAll('.btn-edit').forEach(btn => {
        btn.addEventListener('click', () => {
          const item = rows.find(x => String(x.id) === btn.dataset.id);
          if (item) openModal(item);
        });
      });

      tbody.querySelectorAll('.btn-delete').forEach(btn => {
        btn.addEventListener('click', async () => {
          await fetch('/api/credits/' + btn.dataset.id, { method: 'DELETE' });
          showSuccess('Credit application deleted.');
          await loadGrid(document.getElementById('IG_SEARCH').value);
        });
      });
    }

    function showSuccess(msg) {
      const box = document.getElementById('IG_SUCCESS');
      box.textContent = msg;
      box.style.display = 'block';
    }

    function openModal(item = null) {
      document.getElementById('MODAL_ALERT').style.display = 'none';
      document.getElementById('P10_ID').value = item ? item.id : '';
      document.getElementById('P10_APP_CODE').value = item ? item.app_code : '';
      document.getElementById('P10_CLIENT_CODE').value = item ? item.client_code : '';
      document.getElementById('P10_CLIENT_DISPLAY').value = item ? item.client_name : '';
      document.getElementById('P10_AMOUNT').value = item ? item.amount : '';
      document.getElementById('P10_TERM').value = item ? item.term_months : 12;
      document.getElementById('P10_STATUS').value = item ? item.status : 'PENDING';
      document.getElementById('MODAL_TITLE').textContent = item ? 'Edit Credit Application' : 'New Credit Application';
      document.getElementById('MODAL_OVERLAY').style.display = 'flex';
    }

    function closeModal() {
      document.getElementById('MODAL_OVERLAY').style.display = 'none';
    }

    async function renderLov(filter = '') {
      if (!allClients.length) {
        const res = await fetch('/api/clients');
        allClients = await res.json();
      }
      const list = document.getElementById('LOV_LIST');
      const filtered = allClients.filter(c =>
        (c.full_name + ' ' + c.client_code).toLowerCase().includes(filter.toLowerCase())
      );
      list.innerHTML = filtered.map(c => \`
        <li class="a-PopupLOV-item" data-code="\${c.client_code}" data-name="\${c.full_name}">
          \${c.full_name} (\${c.client_code}) — \${c.segment}
        </li>\`).join('');
      list.querySelectorAll('.a-PopupLOV-item').forEach(li => {
        li.addEventListener('click', () => {
          document.getElementById('P10_CLIENT_CODE').value = li.dataset.code;
          document.getElementById('P10_CLIENT_DISPLAY').value = li.dataset.name;
          document.getElementById('LOV_OVERLAY').style.display = 'none';
        });
      });
    }

    document.getElementById('IG_SEARCH_BTN').addEventListener('click', () => loadGrid(document.getElementById('IG_SEARCH').value));
    document.getElementById('IG_ADD_ROW').addEventListener('click', () => openModal(null));
    document.getElementById('MODAL_CLOSE').addEventListener('click', closeModal);
    document.getElementById('MODAL_CANCEL').addEventListener('click', closeModal);
    document.getElementById('P10_CLIENT_LOV_BTN').addEventListener('click', async () => {
      document.getElementById('LOV_SEARCH').value = '';
      await renderLov('');
      document.getElementById('LOV_OVERLAY').style.display = 'flex';
    });
    document.getElementById('LOV_CLOSE').addEventListener('click', () => {
      document.getElementById('LOV_OVERLAY').style.display = 'none';
    });
    document.getElementById('LOV_SEARCH').addEventListener('input', (e) => renderLov(e.target.value));

    document.getElementById('MODAL_SAVE').addEventListener('click', async () => {
      const alertBox = document.getElementById('MODAL_ALERT');
      alertBox.style.display = 'none';
      const id = document.getElementById('P10_ID').value;
      const payload = {
        app_code: document.getElementById('P10_APP_CODE').value.trim(),
        client_code: document.getElementById('P10_CLIENT_CODE').value.trim(),
        client_name: document.getElementById('P10_CLIENT_DISPLAY').value.trim(),
        amount: Number(document.getElementById('P10_AMOUNT').value),
        term_months: Number(document.getElementById('P10_TERM').value),
        status: document.getElementById('P10_STATUS').value
      };

      const url = id ? '/api/credits/' + id : '/api/credits';
      const method = id ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const err = await res.json();
        alertBox.textContent = err.error || 'Validation error';
        alertBox.style.display = 'block';
        return;
      }

      closeModal();
      showSuccess(id ? 'Credit application updated.' : 'Credit application created.');
      await loadGrid(document.getElementById('IG_SEARCH').value);
    });

    loadGrid();
  </script>
</body></html>`;

const REPORTS_HTML = `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><title>Oracle APEX — Financial Reports</title><style>${STYLES}</style></head>
<body>
  <header class="t-Header">
    <strong>Oracle APEX · Credit Management</strong>
    <nav>
      <a href="/credits" data-testid="nav-credits">Interactive Grid</a>
      <a href="/reports" data-testid="nav-reports">Financial Reports</a>
    </nav>
  </header>
  <main class="t-Body-main">
    <div class="t-Region" id="IR_REPORTS">
      <h2>Portfolio Summary Report</h2>
      <div class="a-Toolbar">
        <label for="P20_STATUS_FILTER">Status:</label>
        <select id="P20_STATUS_FILTER">
          <option value="ALL">ALL</option>
          <option value="APPROVED">APPROVED</option>
          <option value="PENDING">PENDING</option>
          <option value="REJECTED">REJECTED</option>
        </select>
        <button id="BTN_APPLY_FILTER" class="t-Button" type="button">Apply Filter</button>
        <a id="BTN_EXPORT_CSV" class="t-Button t-Button--hot" href="/api/reports/export?status=ALL" download="apex_credits_report.csv">Download CSV</a>
      </div>
      <p id="REPORT_TOTAL" data-testid="report-total"></p>
      <table class="a-GV-table" aria-label="Financial Report">
        <thead><tr><th>Code</th><th>Client</th><th>Amount</th><th>Status</th></tr></thead>
        <tbody id="REPORT_ROWS"></tbody>
      </table>
    </div>
  </main>
  <script>
    async function loadReport(status = 'ALL') {
      const res = await fetch('/api/credits?status=' + encodeURIComponent(status));
      const rows = await res.json();
      const total = rows.reduce((acc, r) => acc + Number(r.amount), 0);
      document.getElementById('REPORT_TOTAL').textContent = 'Records: ' + rows.length + ' | Total Amount: ' + total.toLocaleString('en-US');
      document.getElementById('BTN_EXPORT_CSV').href = '/api/reports/export?status=' + encodeURIComponent(status);
      document.getElementById('REPORT_ROWS').innerHTML = rows.map(r => \`
        <tr><td>\${r.app_code}</td><td>\${r.client_name}</td><td>\${Number(r.amount).toLocaleString('en-US')}</td><td>\${r.status}</td></tr>
      \`).join('');
    }
    document.getElementById('BTN_APPLY_FILTER').addEventListener('click', () => {
      loadReport(document.getElementById('P20_STATUS_FILTER').value);
    });
    loadReport();
  </script>
</body></html>`;

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://127.0.0.1:${PORT}`);
  const pathname = url.pathname;

  if (pathname === '/health') return sendJson(res, 200, { status: 'ok' });
  if (pathname === '/' || pathname === '/login') return sendHtml(res, LOGIN_HTML);
  if (pathname === '/credits') return sendHtml(res, CREDITS_HTML);
  if (pathname === '/reports') return sendHtml(res, REPORTS_HTML);

  if (pathname === '/api/reset' && req.method === 'POST') {
    seedDatabase();
    return sendJson(res, 200, { seeded: true });
  }

  if (pathname === '/api/login' && req.method === 'POST') {
    const body = await parseBody(req);
    const db = openDb();
    const user = db
      .prepare('SELECT id, username, role FROM apex_users WHERE username = ? AND password = ?')
      .get(String(body.username || ''), String(body.password || ''));
    db.close();
    if (!user) return sendJson(res, 401, { error: 'Invalid Login Credentials' });
    return sendJson(res, 200, { user });
  }

  if (pathname === '/api/clients' && req.method === 'GET') {
    const db = openDb();
    const rows = db.prepare('SELECT * FROM credit_clients ORDER BY client_code').all();
    db.close();
    return sendJson(res, 200, rows);
  }

  if (pathname === '/api/credits' && req.method === 'GET') {
    const q = (url.searchParams.get('q') || '').trim().toLowerCase();
    const status = (url.searchParams.get('status') || 'ALL').trim().toUpperCase();
    const db = openDb();
    let rows = db.prepare('SELECT * FROM credit_applications ORDER BY id ASC').all() as Array<Record<string, unknown>>;
    db.close();
    if (q) {
      rows = rows.filter(
        r =>
          String(r.app_code).toLowerCase().includes(q) ||
          String(r.client_name).toLowerCase().includes(q) ||
          String(r.client_code).toLowerCase().includes(q)
      );
    }
    if (status !== 'ALL') {
      rows = rows.filter(r => String(r.status).toUpperCase() === status);
    }
    return sendJson(res, 200, rows);
  }

  if (pathname === '/api/credits' && req.method === 'POST') {
    const body = await parseBody(req);
    const appCode = String(body.app_code || '').trim();
    const clientCode = String(body.client_code || '').trim();
    const clientName = String(body.client_name || '').trim();
    const amount = Number(body.amount);
    const termMonths = Number(body.term_months);
    const status = String(body.status || 'PENDING');

    if (!appCode) return sendJson(res, 400, { error: 'Application Code is required.' });
    if (!clientCode || !clientName) return sendJson(res, 400, { error: 'Client must be selected from Popup LOV.' });
    if (!Number.isFinite(amount) || amount <= 0) return sendJson(res, 400, { error: 'Amount must be greater than 0.' });
    if (!Number.isFinite(termMonths) || termMonths < 3 || termMonths > 60) {
      return sendJson(res, 400, { error: 'Term must be between 3 and 60 months.' });
    }

    const db = openDb();
    try {
      const result = db
        .prepare(
          'INSERT INTO credit_applications (app_code, client_code, client_name, amount, term_months, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
        )
        .run(appCode, clientCode, clientName, amount, termMonths, status, '2026-02-01');
      db.close();
      return sendJson(res, 201, { id: result.lastInsertRowid });
    } catch (err) {
      db.close();
      return sendJson(res, 400, { error: err instanceof Error ? err.message : 'Database constraint error' });
    }
  }

  if (pathname.startsWith('/api/credits/') && req.method === 'PUT') {
    const id = Number(pathname.split('/').pop());
    const body = await parseBody(req);
    const amount = Number(body.amount);
    const termMonths = Number(body.term_months);
    if (!Number.isFinite(amount) || amount <= 0) return sendJson(res, 400, { error: 'Amount must be greater than 0.' });
    if (!Number.isFinite(termMonths) || termMonths < 3 || termMonths > 60) {
      return sendJson(res, 400, { error: 'Term must be between 3 and 60 months.' });
    }

    const db = openDb();
    db.prepare(
      'UPDATE credit_applications SET app_code = ?, client_code = ?, client_name = ?, amount = ?, term_months = ?, status = ? WHERE id = ?'
    ).run(
      String(body.app_code || ''),
      String(body.client_code || ''),
      String(body.client_name || ''),
      amount,
      termMonths,
      String(body.status || 'PENDING'),
      id
    );
    db.close();
    return sendJson(res, 200, { updated: true });
  }

  if (pathname.startsWith('/api/credits/') && req.method === 'DELETE') {
    const id = Number(pathname.split('/').pop());
    const db = openDb();
    db.prepare('DELETE FROM credit_applications WHERE id = ?').run(id);
    db.close();
    return sendJson(res, 200, { deleted: true });
  }

  if (pathname === '/api/reports/export' && req.method === 'GET') {
    const status = (url.searchParams.get('status') || 'ALL').trim().toUpperCase();
    const db = openDb();
    let rows = db.prepare('SELECT app_code, client_code, client_name, amount, term_months, status FROM credit_applications ORDER BY id ASC').all() as Array<Record<string, unknown>>;
    db.close();
    if (status !== 'ALL') {
      rows = rows.filter(r => String(r.status).toUpperCase() === status);
    }
    const header = 'app_code,client_code,client_name,amount,term_months,status';
    const csv = [header, ...rows.map(r => `${r.app_code},${r.client_code},"${r.client_name}",${r.amount},${r.term_months},${r.status}`)].join('\n');
    res.writeHead(200, {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="apex_credits_report.csv"'
    });
    return res.end(csv);
  }

  sendJson(res, 404, { error: 'Not Found' });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Oracle APEX Demo Server running at http://127.0.0.1:${PORT}`);
});

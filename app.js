/* ═══════════════════════════════════════════════════════════
   Synexis BI — Invoice Generator  |  app.js
═══════════════════════════════════════════════════════════ */

// ── STATE ──────────────────────────────────────────────────
let lineItems = [
  { period: '01-MAR-2026 – 31-MAR-2026', description: 'Argus Management & Consulting', rate: '77.25', qty: '88.0' }
];

// ── HELPERS ────────────────────────────────────────────────
const $ = id => document.getElementById(id);

function fmt(n) {
  const v = parseFloat(n);
  return isNaN(v) ? '0.00' : v.toFixed(2);
}

function calcTotal() {
  return lineItems.reduce((sum, li) => {
    const r = parseFloat(li.rate) || 0;
    const q = parseFloat(li.qty)  || 0;
    return sum + r * q;
  }, 0);
}

function fmtDateDisplay(isoDate) {
  if (!isoDate) return '';
  const [y, m, d] = isoDate.split('-');
  const months = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
  return `${parseInt(d,10).toString().padStart(2,'0')}-${months[parseInt(m,10)-1]}-${y}`;
}

function todayISO() {
  const d = new Date();
  return d.toISOString().slice(0,10);
}

// ── LINE ITEM UI ───────────────────────────────────────────
function renderLineItems() {
  const container = $('lineItems');
  container.innerHTML = '';
  lineItems.forEach((li, i) => {
    const row = document.createElement('div');
    row.className = 'line-item-row';
    row.innerHTML = `
      <div class="li-header">
        <span class="li-num">Item ${i + 1}</span>
        <button class="btn-remove" data-idx="${i}" title="Remove">×</button>
      </div>
      <div class="li-grid">
        <label class="field li-period">
          <span>Service Period</span>
          <input type="text" data-idx="${i}" data-field="period" value="${escHtml(li.period)}" placeholder="01-MAR-2026 – 31-MAR-2026" />
        </label>
        <label class="field li-desc">
          <span>Description</span>
          <input type="text" data-idx="${i}" data-field="description" value="${escHtml(li.description)}" placeholder="Service description" />
        </label>
        <label class="field">
          <span>Rate (USD)</span>
          <input type="number" data-idx="${i}" data-field="rate" value="${li.rate}" step="0.01" min="0" />
        </label>
        <label class="field">
          <span>Quantity (hrs)</span>
          <input type="number" data-idx="${i}" data-field="qty" value="${li.qty}" step="0.5" min="0" />
        </label>
      </div>`;
    container.appendChild(row);
  });

  // bind events
  container.querySelectorAll('input[data-field]').forEach(inp => {
    inp.addEventListener('input', e => {
      const { idx, field } = e.target.dataset;
      lineItems[parseInt(idx)][field] = e.target.value;
      renderPreview();
    });
  });
  container.querySelectorAll('.btn-remove').forEach(btn => {
    btn.addEventListener('click', e => {
      const i = parseInt(e.currentTarget.dataset.idx);
      lineItems.splice(i, 1);
      renderLineItems();
      renderPreview();
    });
  });
}

function escHtml(s) {
  return (s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// ── PREVIEW RENDERER ───────────────────────────────────────
function renderPreview() {
  const invNum     = $('invoiceNum').value.trim();
  const invDate    = fmtDateDisplay($('invoiceDate').value);
  const clientName = $('clientName').value.trim();
  const clientCo   = $('clientCompany').value.trim();
  const total      = calcTotal();

  // line items rows
  const itemRows = lineItems.map(li => {
    const amount = (parseFloat(li.rate)||0) * (parseFloat(li.qty)||0);
    return `
      <tr>
        <td class="td-left">${escHtml(li.period)}</td>
        <td class="td-left">${escHtml(li.description)}</td>
        <td>${escHtml(li.rate)}</td>
        <td>${escHtml(li.qty)}</td>
      </tr>`;
  }).join('');

  $('invoicePreview').innerHTML = `
    <!-- Header -->
    <div class="inv-header">
      <div class="inv-header-left"></div>
      <div class="inv-header-right">
        <div><span class="inv-title">Invoice</span><span class="inv-num">#${escHtml(invNum)}</span></div>
        <div class="inv-date-label">Date –</div>
        <div class="inv-date-val">${escHtml(invDate)}</div>
      </div>
    </div>

    <!-- Client -->
    <div class="inv-client-row">
      <div class="inv-client-cell">
        <div class="inv-to-label">To,</div>
        <div class="inv-client">${escHtml(clientName)}</div>
        <div class="inv-client">${escHtml(clientCo)}</div>
      </div>
      <div class="inv-client-cell"></div>
    </div>

    <!-- Line Items Table -->
    <table class="inv-table">
      <thead>
        <tr>
          <th>Service Period</th>
          <th>Description</th>
          <th>Rate</th>
          <th>Quantity</th>
        </tr>
      </thead>
      <tbody>
        ${itemRows}
        <tr class="inv-total-row">
          <td colspan="3" style="text-align:right;">Total Amount</td>
          <td>${fmt(total)}</td>
        </tr>
      </tbody>
    </table>

    <!-- Notes -->
    <div class="inv-notes">
      Payment is due within 30 days.<br/>
      Rates/Amounts are in USD.<br/>
      Quantity reflects the number of hours.
    </div>

    <!-- Bank Details -->
    <div class="inv-bank-header">Beneficiary &amp; Bank Details:</div>
    <div class="inv-bank-company">Synexis BI Solutions PVT LTD.</div>
    <div class="inv-bank-addr">#2611, 4011 Brickstone Mews, Mississauga, ON L5B 0J7, Canada</div>

    <table class="inv-bank-table">
      <thead><tr><th>Wire Transfer Details</th><th>Direct Deposit Details</th></tr></thead>
      <tbody>
        <tr>
          <td>
            Account Number – ${escHtml($('wireAcct').value)}<br/>
            Bank Name – ${escHtml($('wireBank').value)}<br/>
            Swift Code/BIC – ${escHtml($('wireSwift').value)}<br/>
            Address – ${escHtml($('wireAddr').value)}<br/>
            Intermediary Bank Name – ${escHtml($('intlBank').value)}<br/>
            Swift Code/BIC – ${escHtml($('intlSwift').value)}<br/>
            ABA Number – ${escHtml($('intlAba').value)}<br/>
            Address – ${escHtml($('intlAddr').value)}
          </td>
          <td>
            Transit Number – ${escHtml($('ddTransit').value)}<br/>
            Institution Number – ${escHtml($('ddInst').value)}<br/>
            Account Number – ${escHtml($('ddAcct').value)}
          </td>
        </tr>
      </tbody>
    </table>

    <div class="inv-contact">
      If you have any questions concerning this invoice, Prashant Mishra | +1-(226) 883-1574 |
      <a href="mailto:prashant.mishra@synexisbi.com">prashant.mishra@synexisbi.com</a>
    </div>

    <div class="inv-thank">Thank you for your trust in the Synexis BI team.</div>
  `;
}

// ── DOCX GENERATION ───────────────────────────────────────
async function generateDocx() {
  const btn = $('generateBtn');
  btn.disabled = true;
  btn.textContent = 'Generating…';

  try {
    const {
      Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
      AlignmentType, BorderStyle, WidthType, ShadingType, VerticalAlign,
      HeadingLevel, UnderlineType
    } = docx;

    const invNum     = $('invoiceNum').value.trim();
    const invDate    = fmtDateDisplay($('invoiceDate').value);
    const clientName = $('clientName').value.trim();
    const clientCo   = $('clientCompany').value.trim();
    const total      = calcTotal();

    const BLUE      = '2E74B5';
    const BLACK     = '000000';
    const WHITE     = 'FFFFFF';
    const fontSize  = 20; // half-points = 10pt
    const tblWidth  = 10800; // ~7.5" in DXA

    function border(color='auto') {
      return { style: BorderStyle.SINGLE, size: 4, color };
    }
    function borders(color='auto') {
      const b = border(color);
      return { top:b, bottom:b, left:b, right:b };
    }
    function noBorder() {
      const b = { style: BorderStyle.NIL, size: 0, color: 'auto' };
      return { top:b, bottom:b, left:b, right:b };
    }
    function headerCell(text, w) {
      return new TableCell({
        width: { size: w, type: WidthType.DXA },
        borders: borders(BLUE),
        shading: { fill: BLUE, type: ShadingType.CLEAR },
        margins: { top:80, bottom:80, left:120, right:120 },
        children: [new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [new TextRun({ text, bold: true, italics: true, color: WHITE, size: fontSize, font:'Calibri' })]
        })]
      });
    }
    function dataCell(text, w, align=AlignmentType.CENTER, bold=false) {
      return new TableCell({
        width: { size: w, type: WidthType.DXA },
        borders: borders(),
        margins: { top:80, bottom:80, left:120, right:120 },
        children: [new Paragraph({
          alignment: align,
          children: [new TextRun({ text: String(text), bold, size: fontSize, font:'Calibri', color: BLACK })]
        })]
      });
    }
    function totalCell(text, w, bold=true) {
      return new TableCell({
        width: { size: w, type: WidthType.DXA },
        borders: borders(BLUE),
        shading: { fill: BLUE, type: ShadingType.CLEAR },
        margins: { top:80, bottom:80, left:120, right:120 },
        children: [new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [new TextRun({ text: String(text), bold, color: WHITE, size: fontSize, font:'Calibri' })]
        })]
      });
    }

    // Col widths for line items table
    const colW = [2200, 3500, 2000, 3100]; // sum=10800

    // Line item rows
    const liRows = lineItems.map(li => {
      const amount = (parseFloat(li.rate)||0) * (parseFloat(li.qty)||0);
      return new TableRow({
        children: [
          dataCell(li.period,      colW[0], AlignmentType.CENTER),
          dataCell(li.description, colW[1], AlignmentType.LEFT),
          dataCell(li.rate,        colW[2]),
          dataCell(li.qty,         colW[3]),
        ]
      });
    });

    // ── Document ──
    const doc = new Document({
      sections: [{
        properties: {
          page: {
            size: { width: 12240, height: 15840 },
            margin: { top: 720, right: 720, bottom: 720, left: 720 }
          }
        },
        children: [

          // ── Table 1: Invoice header ──
          new Table({
            width: { size: tblWidth, type: WidthType.DXA },
            columnWidths: [6121, 4679],
            rows: [
              // Row 1: blank left | Invoice # + Date
              new TableRow({
                height: { value: 1349, rule: 'exact' },
                children: [
                  new TableCell({
                    width: { size: 6121, type: WidthType.DXA },
                    borders: noBorder(),
                    margins: { top:100, bottom:100, left:120, right:120 },
                    children: [new Paragraph({ children: [] })]
                  }),
                  new TableCell({
                    width: { size: 4679, type: WidthType.DXA },
                    borders: noBorder(),
                    margins: { top:100, bottom:100, left:120, right:120 },
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({ text: 'Invoice', bold: true, italics: true, size: 20, font:'Calibri' }),
                          new TextRun({ text: `#${invNum}`, size: 20, font:'Calibri' }),
                        ]
                      }),
                      new Paragraph({
                        children: [
                          new TextRun({ text: 'Date', bold: true, italics: true, color: BLUE, size: 20, font:'Calibri' }),
                          new TextRun({ text: ` – ${invDate}`, size: 20, font:'Calibri' }),
                        ]
                      }),
                    ]
                  }),
                ]
              }),
              // Row 2: To + client | blank
              new TableRow({
                height: { value: 1400, rule: 'atLeast' },
                children: [
                  new TableCell({
                    width: { size: 6121, type: WidthType.DXA },
                    borders: noBorder(),
                    margins: { top:100, bottom:100, left:120, right:120 },
                    children: [
                      new Paragraph({ children: [new TextRun({ text: 'To,', bold: true, size: 20, font:'Calibri' })] }),
                      new Paragraph({ children: [new TextRun({ text: clientName, size: 20, font:'Calibri' })] }),
                      new Paragraph({ children: [new TextRun({ text: clientCo,   size: 20, font:'Calibri' })] }),
                    ]
                  }),
                  new TableCell({
                    width: { size: 4679, type: WidthType.DXA },
                    borders: noBorder(),
                    margins: { top:100, bottom:100, left:120, right:120 },
                    children: [new Paragraph({ children: [] })]
                  }),
                ]
              }),
            ]
          }),

          // spacing
          new Paragraph({ children: [], spacing: { before: 120, after: 0 } }),

          // ── Table 2: Line Items ──
          new Table({
            width: { size: tblWidth, type: WidthType.DXA },
            columnWidths: colW,
            rows: [
              // Header
              new TableRow({
                children: [
                  headerCell('Service Period', colW[0]),
                  headerCell('Description',    colW[1]),
                  headerCell('Rate',           colW[2]),
                  headerCell('Quantity',       colW[3]),
                ]
              }),
              // Line items
              ...liRows,
              // Total
              new TableRow({
                children: [
                  totalCell('Total Amount', colW[0]+colW[1]+colW[2], true),
                  new TableCell({
                    width: { size: colW[3], type: WidthType.DXA },
                    borders: borders(BLUE),
                    shading: { fill: BLUE, type: ShadingType.CLEAR },
                    margins: { top:80, bottom:80, left:120, right:120 },
                    children: [new Paragraph({
                      alignment: AlignmentType.CENTER,
                      children: [new TextRun({ text: fmt(total), bold: true, color: WHITE, size: fontSize, font:'Calibri' })]
                    })]
                  }),
                ]
              }),
            ]
          }),

          // ── Notes ──
          new Paragraph({ spacing: { before: 160, after: 0 }, children: [new TextRun({ text: 'Payment is due within 30 days.', size: 20, font:'Calibri' })] }),
          new Paragraph({ children: [new TextRun({ text: 'Rates/Amounts are in USD.',             size: 20, font:'Calibri' })] }),
          new Paragraph({ children: [new TextRun({ text: 'Quantity reflects the number of hours.', size: 20, font:'Calibri' })] }),
          new Paragraph({ children: [] }),

          // ── Beneficiary heading ──
          new Paragraph({
            children: [new TextRun({ text: 'Beneficiary & Bank Details:', bold: true, underline: { type: UnderlineType.SINGLE }, size: 20, font:'Calibri' })]
          }),
          new Paragraph({ children: [new TextRun({ text: 'Synexis BI Solutions PVT LTD.', size: 20, font:'Calibri' })] }),
          new Paragraph({ children: [new TextRun({ text: '#2611, 4011 Brickstone Mews, Mississauga, ON L5B 0J7, Canada', size: 20, font:'Calibri' })] }),
          new Paragraph({ children: [] }),

          // ── Table 3: Bank details ──
          new Table({
            width: { size: tblWidth, type: WidthType.DXA },
            columnWidths: [6295, 4505],
            rows: [
              // Header
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 6295, type: WidthType.DXA },
                    borders: borders(BLUE),
                    shading: { fill: BLUE, type: ShadingType.CLEAR },
                    margins: { top:80, bottom:80, left:160, right:160 },
                    children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Wire Transfer Details', bold: true, color: WHITE, size: 20, font:'Calibri' })] })]
                  }),
                  new TableCell({
                    width: { size: 4505, type: WidthType.DXA },
                    borders: borders(BLUE),
                    shading: { fill: BLUE, type: ShadingType.CLEAR },
                    margins: { top:80, bottom:80, left:160, right:160 },
                    children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Direct Deposit Details', bold: true, color: WHITE, size: 20, font:'Calibri' })] })]
                  }),
                ]
              }),
              // Data
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 6295, type: WidthType.DXA },
                    borders: borders(),
                    margins: { top:100, bottom:100, left:160, right:160 },
                    children: [
                      `Account Number \u2013 ${$('wireAcct').value}`,
                      `Bank Name \u2013 ${$('wireBank').value}`,
                      `Swift Code/BIC \u2013 ${$('wireSwift').value}`,
                      `Address \u2013 ${$('wireAddr').value}`,
                      `Intermediary Bank Name \u2013 ${$('intlBank').value}`,
                      `Swift Code/BIC \u2013 ${$('intlSwift').value}`,
                      `ABA Number \u2013 ${$('intlAba').value}`,
                      `Address \u2013 ${$('intlAddr').value}`,
                    ].map(t => new Paragraph({ children: [new TextRun({ text:t, size:18, font:'Calibri' })] }))
                  }),
                  new TableCell({
                    width: { size: 4505, type: WidthType.DXA },
                    borders: borders(),
                    margins: { top:100, bottom:100, left:160, right:160 },
                    children: [
                      `Transit Number \u2013 ${$('ddTransit').value}`,
                      `Institution Number \u2013 ${$('ddInst').value}`,
                      `Account Number \u2013 ${$('ddAcct').value}`,
                    ].map(t => new Paragraph({ children: [new TextRun({ text:t, size:18, font:'Calibri' })] }))
                  }),
                ]
              }),
            ]
          }),

          new Paragraph({ spacing:{ before:160, after:0 }, children: [
            new TextRun({ text: 'If you have any questions concerning this invoice, Prashant Mishra | +1-(226) 883-1574 | prashant.mishra@synexisbi.com', size: 20, font:'Calibri' })
          ]}),
          new Paragraph({ spacing:{ before:160, after:0 }, children: [
            new TextRun({ text: 'Thank you for your trust in the Synexis BI team.', bold: true, italics: true, size: 20, font:'Calibri' })
          ]}),
        ]
      }]
    });

    const buffer = await Packer.toBuffer(doc);
    const blob   = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
    const url    = URL.createObjectURL(blob);
    const a      = document.createElement('a');
    const safeClient = ($('clientCompany').value.trim().replace(/\s+/g,'_') || 'Client');
    const safeDate   = ($('invoiceDate').value.replace(/-/g,'') || 'DATE');
    a.href     = url;
    a.download = `${safeClient}_Invoice_${safeDate}.docx`;
    a.click();
    URL.revokeObjectURL(url);

  } catch(err) {
    console.error(err);
    alert('Error generating document. Check browser console for details.');
  } finally {
    btn.disabled = false;
    btn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg> Download Invoice (.docx)`;
  }
}

// ── INIT ───────────────────────────────────────────────────
function bindFormInputs() {
  ['invoiceNum','invoiceDate','clientName','clientCompany',
   'wireAcct','wireBank','wireSwift','wireAddr',
   'intlBank','intlSwift','intlAba','intlAddr',
   'ddTransit','ddInst','ddAcct'
  ].forEach(id => {
    const el = $(id);
    if (el) el.addEventListener('input', renderPreview);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  // Set today's date as default
  $('invoiceDate').value = todayISO();

  renderLineItems();
  renderPreview();
  bindFormInputs();

  $('addLine').addEventListener('click', () => {
    lineItems.push({ period: '', description: '', rate: '0', qty: '0' });
    renderLineItems();
    renderPreview();
  });

  $('generateBtn').addEventListener('click', generateDocx);
});

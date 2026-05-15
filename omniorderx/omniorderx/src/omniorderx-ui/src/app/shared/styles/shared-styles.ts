export const SHARED_STYLES = [`
  /* ─── Layout ─── */
  .page { max-width: 1100px; margin: 0 auto; animation: fade-in 0.4s ease-out; }

  /* ─── Page Header ─── */
  .ph, .page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 24px; flex-wrap: wrap; gap: 14px; }
  .pt, .page-title { font-size: 1.75rem; font-weight: 700; color: var(--text); letter-spacing: -0.02em; text-shadow: 0 2px 10px rgba(0,0,0,0.2); }
  .ps, .page-sub { font-size: 0.9rem; color: var(--text-muted); margin-top: 6px; }
  .ib, .id-badge { font-size: 0.85em; color: var(--primary-light); font-weight: 600; background: rgba(244, 244, 249, 0.15); padding: 2px 8px; border-radius: 6px; border: 1px solid rgba(99, 102, 241, 0.3); }

  /* ─── Buttons ─── */
  .bc, .btn-create { display: inline-flex; align-items: center; gap: 8px; padding: 10px 20px; background: linear-gradient(135deg, var(--primary), var(--primary-dark)); border-radius: 10px; color: #ffffff; font-size: 0.9rem; font-weight: 600; text-decoration: none; border: 1px solid rgba(255,255,255,0.1); transition: all 0.25s cubic-bezier(0.4,0,0.2,1); white-space: nowrap; cursor: pointer; box-shadow: 0 4px 12px rgba(99, 102, 241, 0.25); }
  .bc:hover, .btn-create:hover { transform: translateY(-2px); box-shadow: 0 6px 16px rgba(99, 102, 241, 0.4); filter: brightness(1.1); }
  .bg, .btn-ghost { display: inline-flex; align-items: center; padding: 10px 20px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.1); background: rgba(255,255,255,0.03); color: var(--text); font-size: 0.9rem; font-weight: 500; text-decoration: none; transition: all 0.2s; backdrop-filter: blur(8px); }
  .bg:hover, .btn-ghost:hover { background: rgba(255,255,255,0.08); border-color: rgba(255,255,255,0.2); transform: translateY(-1px); }

  /* ─── Cards ─── */
  .cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 20px; }
  .rcard { background: rgba(18, 30, 52, 0.55); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); border: 1px solid rgba(255,255,255,0.07); border-radius: 16px; padding: 24px; transition: all 0.3s cubic-bezier(0.4,0,0.2,1); box-shadow: 0 8px 32px rgba(0,0,0,0.12); position: relative; overflow: hidden; }
  .rcard::before { content: ''; position: absolute; inset: 0; background: linear-gradient(to bottom right, rgba(255,255,255,0.05), transparent); opacity: 0; transition: opacity 0.3s; }
  .rcard:hover { border-color: rgba(255,255,255,0.15); transform: translateY(-4px); box-shadow: 0 12px 40px rgba(0,0,0,0.3); }
  .rcard:hover::before { opacity: 1; }
  .rcard-hdr { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 16px; position: relative; z-index: 1; }
  .rcard-scope { font-size: 1.1rem; font-weight: 700; color: var(--text); }
  .rcard-id { font-size: 0.75rem; color: var(--text-muted); background: rgba(255,255,255,0.05); padding: 4px 8px; border-radius: 6px; font-family: monospace; border: 1px solid rgba(255,255,255,0.05); }
  .rcard-date { font-size: 0.85rem; color: var(--text-muted); margin-bottom: 20px; position: relative; z-index: 1; }
  .rcard-actions { display: flex; gap: 10px; margin-top: 20px; padding-top: 20px; border-top: 1px solid rgba(255,255,255,0.05); position: relative; z-index: 1; }

  /* ─── Metrics ─── */
  .metrics-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; }
  .metric { background: rgba(72, 14, 14, 0.78); border: 1px solid rgba(255,255,255,0.05); border-radius: 10px; padding: 16px; transition: transform 0.2s; }
  .metric:hover { transform: translateY(-2px); background: rgba(255,255,255,0.04); }
  .metric-key { font-size: 0.75rem; font-weight: 600; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 8px; }
  .metric-val { font-size: 1.35rem; font-weight: 800; color: var(--text); text-shadow: 0 2px 4px rgba(0,0,0,0.2); }
  .metric-raw { font-size: 0.8125rem; color: var(--text-dim); font-family: monospace; white-space: pre-wrap; word-break: break-all; background: rgba(0,0,0,0.2); border: 1px solid rgba(255,255,255,0.05); border-radius: 8px; padding: 14px; margin-top: 12px; }

  /* ─── Tables ─── */
  .tc, .table-card { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.05); animation: fade-in-up 0.5s ease-out; }
  .ts, .table-scroll, .tscroll { overflow-x: auto; }
  table { width: 100%; border-collapse: separate; border-spacing: 0; font-size: 0.9rem; }
  thead th { padding: 16px 20px; text-align: left; background: var(--surface-2); font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: var(--text-muted); border-bottom: 1px solid var(--border); white-space: nowrap; }
  tbody tr { transition: all 0.2s; }
  tbody tr td { border-bottom: 1px solid var(--border); }
  tbody tr:last-child td { border-bottom: none; }
  tbody tr:hover { background: var(--surface-2); }
  tbody tr:hover td { color: var(--text); }
  td { padding: 16px 20px; color: var(--text); vertical-align: middle; }

  /* ─── Row Actions ─── */
  .ra, .row-actions, .row-act { display: flex; gap: 8px; align-items: center; opacity: 0.8; transition: opacity 0.2s; }
  tr:hover .ra { opacity: 1; }
  .ae, .action-btn.edit, .abtn-e { padding: 6px 12px; border-radius: 8px; font-size: 0.8rem; font-weight: 600; text-decoration: none; cursor: pointer; border: 1px solid rgba(99, 102, 241, 0.3); background: rgba(99, 102, 241, 0.1); color: var(--primary); transition: all 0.2s; }
  .ae:hover, .action-btn.edit:hover, .abtn-e:hover { background: rgba(99, 102, 241, 0.2); border-color: var(--primary); transform: translateY(-1px); }
  .ad, .action-btn.del { padding: 6px 12px; border-radius: 8px; font-size: 0.8rem; font-weight: 600; text-decoration: none; cursor: pointer; border: 1px solid rgba(239, 68, 68, 0.3); background: rgba(239, 68, 68, 0.1); color: var(--danger); transition: all 0.2s; }
  .ad:hover, .action-btn.del:hover { background: rgba(239, 68, 68, 0.2); border-color: var(--danger); transform: translateY(-1px); }

  /* ─── Status Chips ─── */
  .chip, .status-pill { display: inline-flex; align-items: center; justify-content: center; padding: 4px 12px; border-radius: 9999px; font-size: 0.75rem; font-weight: 700; white-space: nowrap; letter-spacing: 0.02em; border: 1px solid transparent; }
  .chip-pending, [data-s="pending"] { background: rgba(245, 158, 11, 0.15); color: var(--warning); border-color: rgba(245, 158, 11, 0.3); }
  .chip-approved, .chip-paid, .chip-active, .chip-completed, .chip-delivered, .chip-open,
  [data-s="active"], [data-s="paid"], [data-s="completed"], [data-s="delivered"] { background: rgba(34, 197, 94, 0.15); color: var(--success); border-color: rgba(34, 197, 94, 0.3); }
  .chip-initiated, .chip-inprogress, .chip-shipped, .chip-intransit,
  [data-s="shipped"], [data-s="intransit"], [data-s="inprogress"] { background: rgba(56, 189, 248, 0.15); color: var(--info); border-color: rgba(56, 189, 248, 0.3); }
  .chip-rejected, .chip-cancelled, .chip-failed, .chip-closed,
  [data-s="failed"], [data-s="cancelled"], [data-s="rejected"] { background: rgba(239, 68, 68, 0.15); color: var(--danger); border-color: rgba(239, 68, 68, 0.3); }
  .chip-inactive, .chip-released, .chip-refunded, .chip-expired,
  [data-s="released"], [data-s="refunded"], [data-s="inactive"] { background: var(--surface-2); color: var(--text-muted); border-color: var(--border); }

  /* ─── Detail / Info Grid ─── */
  .info-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 20px; }
  .info-item { display: flex; flex-direction: column; gap: 6px; padding: 12px; background: var(--surface-2); border-radius: 8px; border: 1px solid var(--border); transition: background 0.2s; }
  .info-item:hover { border-color: var(--primary); }
  .info-label { font-size: 0.75rem; font-weight: 600; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.08em; }
  .info-val { font-size: 1rem; font-weight: 600; color: var(--text); }

  /* ─── Text Utilities ─── */
  .dim { color: var(--text-muted); }
  .mono, .code { font-family: monospace; color: var(--secondary); background: rgba(255,255,255,0.05); padding: 2px 6px; border-radius: 4px; }

  /* ─── Empty / Loading States ─── */
  .empty, .state-center { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 80px 24px; gap: 16px; background: transparent; border: 2px dashed rgba(255,255,255,0.1); border-radius: 16px; min-height: 300px; animation: fade-in 0.5s ease-out; }
  .spin, .spinner { width: 32px; height: 32px; border: 3px solid rgba(255,255,255,0.1); border-top-color: var(--primary); border-radius: 50%; animation: sp 0.8s cubic-bezier(0.4, 0, 0.2, 1) infinite; }
  .cspin, .center-spin { display: flex; justify-content: center; align-items: center; padding: 100px; }

  /* ─── Modal ─── */
  .mb, .modal-bg { position: fixed; inset: 0; background: rgba(15, 23, 42, 0.7); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); z-index: 200; display: flex; align-items: center; justify-content: center; animation: fade-in 0.2s ease-out; }
  .md, .modal { background: var(--surface); border-radius: 20px; padding: 40px 32px; max-width: 440px; width: 100%; text-align: center; box-shadow: 0 24px 48px rgba(0,0,0,0.4); border: 1px solid rgba(255,255,255,0.1); animation: slide-up 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
  .md h3, .modal h3 { font-size: 1.25rem; font-weight: 700; color: var(--text); margin-bottom: 12px; }
  .mc, .btn-cancel, .mbtn-c { padding: 10px 20px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.1); background: rgba(255,255,255,0.05); color: var(--text); font-size: 0.9rem; font-weight: 600; cursor: pointer; transition: all 0.2s; }
  .mc:hover, .btn-cancel:hover, .mbtn-c:hover { background: rgba(255,255,255,0.1); }
  .mcd, .btn-confirm-del, .mbtn-d { padding: 10px 24px; border-radius: 10px; background: linear-gradient(135deg, var(--danger), #b91c1c); border: 1px solid rgba(255,255,255,0.1); color: #ffffff; font-size: 0.9rem; font-weight: 600; cursor: pointer; transition: all 0.2s; box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3); }
  .mcd:hover:not(:disabled), .btn-confirm-del:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 6px 16px rgba(239, 68, 68, 0.5); filter: brightness(1.1); }
  .mcd:disabled, .btn-confirm-del:disabled, .mbtn-d:disabled { opacity: 0.5; cursor: not-allowed; box-shadow: none; }

  /* ─── Form Sections ─── */
  .sc, .section-card, .scard { background: rgba(30, 41, 59, 0.18); backdrop-filter: blur(12px); border: 1px solid rgba(255,255,255,0.07); border-radius: 16px; padding: 32px; margin-bottom: 24px; box-shadow: 0 8px 32px rgba(0,0,0,0.1); }
  .st, .section-title, .stitle { font-size: 1.15rem; font-weight: 700; color: var(--text); margin-bottom: 24px; padding-bottom: 16px; border-bottom: 1px solid rgba(255,255,255,0.05); }
  .fg, .form-grid, .fgrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 24px; }
  .fi, .field { display: flex; flex-direction: column; gap: 8px; }
  .fi label, .field label { font-size: 0.8rem; font-weight: 600; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.05em; }
  .rq, .req { color: var(--danger); }
  .ctrl { background: var(--surface); border: 1px solid var(--border); border-radius: 10px; color: var(--text); padding: 12px 16px; font-size: 0.95rem; font-family: inherit; width: 100%; box-sizing: border-box; transition: all 0.2s; box-shadow: inset 0 1px 3px rgba(0,0,0,0.05); }
  .ctrl:focus { outline: none; border-color: var(--primary); box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.15); background: var(--bg); }
  .ctrl::placeholder { color: var(--text-dim); }
  .ctrl option { background: var(--surface); color: var(--text); }
  .er, .err { font-size: 0.8rem; color: var(--danger); margin-top: 4px; font-weight: 500; }

  /* ─── Form Actions ─── */
  .fa, .form-actions, .fact { display: flex; justify-content: flex-end; gap: 16px; margin-top: 16px; padding-top: 24px; border-top: 1px solid rgba(255,255,255,0.05); }
  .bcl, .btn-cancel-link { display: inline-flex; align-items: center; padding: 12px 24px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.1); background: rgba(255,255,255,0.03); color: var(--text); font-size: 0.9rem; font-weight: 600; text-decoration: none; transition: all 0.2s; }
  .bcl:hover { background: rgba(255,255,255,0.08); border-color: rgba(255,255,255,0.2); }
  .bsb, .btn-submit, .btn-sub { display: flex; align-items: center; justify-content: center; gap: 10px; padding: 12px 28px; border-radius: 10px; background: linear-gradient(135deg, var(--primary), var(--primary-dark)); border: 1px solid rgba(255,255,255,0.1); color: #ffffff; font-size: 0.9rem; font-weight: 600; cursor: pointer; transition: all 0.2s; min-width: 140px; box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3); }
  .bsb:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 6px 16px rgba(99, 102, 241, 0.5); filter: brightness(1.1); }
  .bsb:disabled { opacity: 0.5; cursor: not-allowed; box-shadow: none; }

  /* ─── Animations ─── */
  @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
  @keyframes fade-in-up { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes slide-up { from { opacity: 0; transform: translateY(20px) scale(0.95); } to { opacity: 1; transform: translateY(0) scale(1); } }
  @keyframes sp { to { transform: rotate(360deg); } }
`];

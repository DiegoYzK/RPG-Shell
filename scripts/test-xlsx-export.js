const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

(async () => {
  const filePath = path.resolve(__dirname, '..', 'index.html');
  const html = fs.readFileSync(filePath, 'utf8');

  const dom = new JSDOM(html, { runScripts: 'dangerously', resources: 'usable' });
  const { window } = dom;
  // Provide a mock XLSX global expected by utils before injecting scripts
  window.XLSX = {
    utils: {
      book_new() { return {}; },
      json_to_sheet(arr) { return { data: arr }; },
      book_append_sheet() {}
    },
    write() { return new Uint8Array([1,2,3]); }
  };

  // Inject scripts manually (ensures correct execution order)
  const loadAndInject = (relPath) => {
    const jsPath = path.resolve(__dirname, '..', relPath);
    const js = fs.readFileSync(jsPath, 'utf8');
    // Evaluate in window context to ensure globals are set
    window.eval(js);
  };

  // Create a lightweight Utils stub with exportToXlsx so app can call it
  window.Utils = {
    exportToXlsx(data, filename, selectedKeys) {
      // no-op for now; real implementation not needed for test
    },
    showNotification() {}
  };
  // Instead of loading the full PlanilhaDND (which depends on DOM), create a lightweight stub
  window.PlanilhaDND = function() {
    this.data = { sessoes: [], jogadores: [], npcs: [], encontros: [], missoes: [], anotacoes: '' };
  };
  window.PlanilhaDND.prototype.renderAll = function() {};
  window.PlanilhaDND.prototype.loadData = function() { return this.data; };
  window.PlanilhaDND.prototype.saveData = function() {};
  window.PlanilhaDND.prototype.handleFileImport = function() {};

  loadAndInject('js/app.js');

  // Dispatch DOMContentLoaded so app.js initialization runs
  window.document.dispatchEvent(new window.Event('DOMContentLoaded'));

  // Wait briefly for any DOMContentLoaded handlers to run
  await new Promise(r => setTimeout(r, 50));

  // Ensure Utils exists
  if (!window.Utils || typeof window.Utils.exportToXlsx !== 'function') {
    console.error('Utils.exportToXlsx not found');
    // debug: list some window keys
    const keys = Object.keys(window).slice(0,200);
    console.error('Window keys sample:', keys.slice(0,50));
    if (window.Utils) console.error('window.Utils type:', typeof window.Utils);
    process.exit(2);
  }

  // Spy on Utils.exportToXlsx
  let called = false;
  let calledWith = null;
  const original = window.Utils.exportToXlsx;
  window.Utils.exportToXlsx = function(data, filename, selectedKeys) {
    called = true;
    calledWith = selectedKeys;
    return original.call(this, data, filename, selectedKeys);
  };

  // Open modal
  const exportBtn = window.document.querySelector('[data-action="exportXlsx"]');
  if (!exportBtn) { console.error('Export button not found'); process.exit(2); }
  exportBtn.click();

  // Wait a bit for modal to appear
  await new Promise(r => setTimeout(r, 20));

  const modal = window.document.getElementById('sheetSelectModal');
  if (!modal) { console.error('Modal not found'); process.exit(2); }

  // Uncheck all, then check only jogadores and npcs
  modal.querySelectorAll('input[type="checkbox"]').forEach(cb => cb.checked = false);
  const cbJog = modal.querySelector('input[data-sheet="jogadores"]');
  const cbNpc = modal.querySelector('input[data-sheet="npcs"]');
  if (!cbJog || !cbNpc) { console.error('Checkboxes not found'); process.exit(2); }
  cbJog.checked = true; cbNpc.checked = true;

  // Click confirm
  const confirm = window.document.getElementById('confirmExportSheets');
  if (!confirm) { console.error('Confirm button not found'); process.exit(2); }
  confirm.click();

  // Wait for potential async
  await new Promise(r => setTimeout(r, 50));

  if (!called) {
    console.error('Utils.exportToXlsx was not called');
    process.exit(1);
  }

  // Normalize order-insensitive comparison
  const expected = ['jogadores','npcs'];
  const got = Array.isArray(calledWith) ? calledWith.slice().sort() : null;
  expected.sort();

  if (!got || expected.join(',') !== got.join(',')) {
    console.error('Called with unexpected keys:', got);
    process.exit(1);
  }

  console.log('TEST PASS');
  process.exit(0);
})();

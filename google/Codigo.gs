// Recibe los pedidos de la página y los anota en esta hoja de Google Sheets.
// 1) Ejecuta "preparar" una sola vez.  2) Implementa como aplicación web.
const HOJA = 'Pedidos';
const COLUMNAS = ['Código', 'Fecha', 'Nombre', 'Dirección', 'Referencia', 'Frecuencia',
  'Regular (kg)', 'Corral (kg)', 'Jumbo (kg)', 'Codorniz (kg)', 'Total S/ (sin codorniz)', 'Estado'];
const ESTADOS = ['Por confirmar', 'Confirmado', 'Entregado', 'Anulado'];

function preparar() {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  libro.setSpreadsheetTimeZone('America/Lima');
  const hoja = libro.getSheetByName(HOJA) || libro.insertSheet(HOJA);
  hoja.getRange(1, 1, 1, COLUMNAS.length).setValues([COLUMNAS])
    .setFontWeight('bold').setBackground('#651015').setFontColor('#ffffff');
  hoja.setFrozenRows(1);
  hoja.getRange('B2:B').setNumberFormat('dd/mm/yyyy hh:mm');
  hoja.getRange('K2:K').setNumberFormat('0.00');
  hoja.getRange('L2:L').setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(ESTADOS, true).build());
}

// El apóstrofo obliga a Sheets a tratarlo como texto, nunca como fórmula o fecha.
function texto(v, max) {
  const t = String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, max);
  return t ? "'" + t : '';
}
function numero(v, max) {
  const n = Number(v);
  return n > 0 && n <= max ? n : 0;
}

function doPost(e) {
  const candado = LockService.getScriptLock();
  try {
    const p = JSON.parse(e.postData.contents);
    const kg = p.kg || {};
    const kilos = ['regular', 'corral', 'jumbo', 'codorniz'].map(id => numero(kg[id], 50));
    if (p.acepta !== true || !/^FC-[A-Z0-9]{6}$/.test(p.codigo) || !texto(p.nombre, 60)
      || !texto(p.direccion, 140) || !kilos.some(n => n)) return respuesta('invalido');

    candado.waitLock(20000);
    const hoja = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(HOJA);
    const ultima = hoja.getRange('A:A').getValues().filter(f => f[0] !== '');
    if (ultima.some(f => f[0] === p.codigo)) return respuesta('repetido');

    const fila = [p.codigo, new Date(), texto(p.nombre, 60), texto(p.direccion, 140), texto(p.referencia, 140),
      p.frecuencia === 'Cada semana' ? 'Cada semana' : 'Solo esta vez', ...kilos, numero(p.total, 5000), ESTADOS[0]];
    hoja.getRange(hoja.getLastRow() + 1, 1, 1, fila.length).setValues([fila]);
    SpreadsheetApp.flush();
    return respuesta('ok');
  } catch (err) {
    console.error(err);
    return respuesta('error');
  } finally {
    candado.releaseLock();
  }
}

// Al abrir el enlace en el navegador debe aparecer este mensaje.
function doGet() { return respuesta('Conexión lista. Familia Cardenas'); }
function respuesta(t) { return ContentService.createTextOutput(t); }

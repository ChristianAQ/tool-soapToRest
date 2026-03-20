#!/usr/bin/env node
/*
  restToSoap.js
  Convierte la descripción de un request REST a un body SOAP básico.
  No usa dependencias externas (solo Node nativo).

  Uso: node restToSoap.js '{"endpoint":"GetCliente","namespace":"http://miempresa.com/soap","params":{"id":123}}'
*/

const input = process.argv[2];

if (!input) {
  console.error('Usage: node restToSoap.js <json-string>');
  console.error('Example: node restToSoap.js "{\\"endpoint\\":\\"GetCliente\\",\\"namespace\\":\\"http://miempresa.com/soap\\",\\"params\\":{\\"id\\":123}}"');
  process.exit(1);
}

let request;
try {
  request = JSON.parse(input);
} catch (e) {
  console.error('JSON inválido:', e.message);
  process.exit(1);
}

function escapeXml(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildSoapBody(endPoint, namespace, params) {
  const ns = namespace || 'http://tempuri.org';
  const action = endPoint || 'Action';

  const open = `<soapenv:Envelope xmlns:soapenv=\"http://schemas.xmlsoap.org/soap/envelope/\" xmlns:ns=\"${escapeXml(ns)}\">`;
  const close = '</soapenv:Envelope>';
  const bodyOpen = '<soapenv:Body>';
  const bodyClose = '</soapenv:Body>';

  const fields = Object.keys(params || {}).map(key => `    <ns:${escapeXml(key)}>${escapeXml(params[key])}</ns:${escapeXml(key)}>`).join('\n');
  const actionOpen = `  <ns:${escapeXml(action)}>`;
  const actionClose = `  </ns:${escapeXml(action)}>`;

  return `${open}\n${bodyOpen}\n${actionOpen}${fields ? '\n' + fields + '\n' : ''}${actionClose}\n${bodyClose}\n${close}`;
}

const soapXml = buildSoapBody(request.endpoint, request.namespace, request.params);

console.log(soapXml);

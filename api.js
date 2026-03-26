#!/usr/bin/env node
/*
  api.js
  REST API that converts REST requests to SOAP bodies.
  No external dependencies (uses only Node.js built-in modules).

  Usage: node api.js [port]
  Default port: 3000
*/

const http = require('http');
const url = require('url');

const port = process.argv[2] || 3000;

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

  const open = `<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:ns="${escapeXml(ns)}">`;
  const close = '</soapenv:Envelope>';
  const bodyOpen = '<soapenv:Body>';
  const bodyClose = '</soapenv:Body>';

  const fields = Object.keys(params || {}).map(key => `    <ns:${escapeXml(key)}>${escapeXml(params[key])}</ns:${escapeXml(key)}>`).join('\n');
  const actionOpen = `  <ns:${escapeXml(action)}>`;
  const actionClose = `  </ns:${escapeXml(action)}>`;

  return `${open}\n${bodyOpen}\n${actionOpen}${fields ? '\n' + fields + '\n' : ''}${actionClose}\n${bodyClose}\n${close}`;
}

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);

  if (req.method === 'POST' && parsedUrl.pathname === '/convert') {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
    });
    req.on('end', () => {
      try {
        const request = JSON.parse(body);
        const soapBody = buildSoapBody(request.endpoint, request.namespace, request.params);
        res.writeHead(200, { 'Content-Type': 'application/xml' });
        res.end(soapBody);
      } catch (e) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid JSON: ' + e.message }));
      }
    });
  } else if (req.method === 'GET' && parsedUrl.pathname === '/') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ message: 'REST to SOAP API', endpoints: ['POST /convert'] }));
  } else {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not Found' }));
  }
});

server.listen(port, () => {
  console.log(`REST to SOAP API listening on port ${port}`);
  console.log(`POST /convert to convert JSON to SOAP`);
});
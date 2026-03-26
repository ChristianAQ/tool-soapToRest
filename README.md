# Tool SOAP a REST

## Descripción

`restToSoap.js` convierte una descripción en JSON de una llamada REST en un payload SOAP básico.

- No usa dependencias externas.
- Funciona con Node.js nativo (`node`).
- Ideal para scripts rápidos o prototipos donde necesitas reusar un payload SOAP.

`api.js` proporciona una API REST que convierte solicitudes REST en cuerpos SOAP.

## Requisitos

- Node.js 12+ (compatible con versiones modernas también)

## Uso

### restToSoap.js (CLI)

```bash
node restToSoap.js '<json-string>'
```

### JSON esperado

- `endpoint`: nombre de la operación SOAP (void si no se pasa)
- `namespace`: namespace SOAP (opcional, por defecto `http://tempuri.org`)
- `params`: objeto de parámetros (opcional)

Ejemplo:

```bash
node restToSoap.js "{\"endpoint\":\"GetCliente\",\"namespace\":\"http://miempresa.com/soap\",\"params\":{\"id\":123,\"nombre\":\"Maria\"}}"
```

Salida:

```xml
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:ns="http://miempresa.com/soap">
  <soapenv:Body>
  <ns:GetCliente>
    <ns:id>123</ns:id>
    <ns:nombre>Maria</ns:nombre>
  </ns:GetCliente>
  </soapenv:Body>
</soapenv:Envelope>
```

### api.js (API REST)

```bash
node api.js [port]
```

Por defecto, el puerto es 3000.

#### Endpoints

- `GET /`: Información sobre la API
- `POST /convert`: Convierte JSON a SOAP

Envía una solicitud POST a `/convert` con el mismo JSON que en el CLI.

Ejemplo con curl:

```bash
curl -X POST http://localhost:3000/convert \
  -H "Content-Type: application/json" \
  -d '{"endpoint":"GetCliente","namespace":"http://miempresa.com/soap","params":{"id":123,"nombre":"Maria"}}'
```

## Detalles

- Ambos scripts validan JSON y devuelven errores si hay parseo inválido.
- Se escapan caracteres XML especiales en valores y nombres (`&, <, >, ", '`).

## Ejemplos

1. Sin `namespace`, con parámetros:

```bash
node restToSoap.js "{\"endpoint\":\"Ping\",\"params\":{\"mensaje\":\"hola mundo\"}}"
```

2. Solo `endpoint`, sin parámetros:

```bash
node restToSoap.js "{\"endpoint\":\"EmptyRequest\"}"
```

## Contacto

- Autor: Script en el repo `Tool_SOAP_to_REST`.
- Ajusta `buildSoapBody` si necesitas namespaces por parámetro o atributos extra en la estructura SOAP.

<p align="center">
  <img src="client/public/assets/brand/city-q.svg" width="82" height="82" alt="Qubit City">
</p>
<h1 align="center">Qubit City</h1>

<p align="center">
  <a href="https://github.com/cgraph-dev/Qubit-Office/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/cgraph-dev/Qubit-Office/actions/workflows/ci.yml/badge.svg?branch=main"></a>
  <img alt="Node.js 22.12+" src="https://img.shields.io/badge/Node.js-22.12%2B-15655b?logo=nodedotjs&amp;logoColor=white">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-22213f?logo=typescript">
  <a href="LICENSE"><img alt="MIT" src="https://img.shields.io/badge/MIT-ffbd58?label=license&amp;labelColor=352246"></a>
</p>

[English](README.md) · [Português](README.pt-BR.md) · [Español](README.es.md) · [Français](README.fr.md)

**Una ciudad para tus agentes**

Empieza en tu escritorio, sigue a un compañero hasta la plaza y vuelve al proyecto cuando llegue una solicitud. La torre, la granja y el teleférico de la montaña comparten el mismo mapa.

![Qubit City · Una ciudad para tus agentes](docs/screenshots/city/live.gif)

## Abre la ciudad

Necesitas Git, Node.js 22.12 o posterior y npm. Puedes explorar sin una cuenta de proveedor.

```sh
git clone https://github.com/cgraph-dev/Qubit-Office.git
cd Qubit-Office
npm ci
npm run build
npm start
```

Abre la [demostración](http://127.0.0.1:4747/?mock=1&city=demo) o el [espacio de trabajo](http://127.0.0.1:4747/). Las imágenes muestran sesiones simuladas.

En **Mapa**, arrastra la vista y pulsa un edificio. Los iconos de cámara permiten ver el conjunto, cambiar el zoom y mostrar nombres. En **Configuración** puedes elegir el clima y la música. Con la lupa del mapa puedes buscar lugares o seguir a un compañero libre.

![Qubit City · Map](docs/screenshots/city/downtown.png)

## Dentro de la sede

La barra lateral agrupa las sesiones por proyecto. Selecciona a alguien para revisar su actividad o una solicitud de aprobación. Las respuestas y los terminales dependen del proveedor. Consulta el registro de actividad para comprobar las acciones reales.

![Qubit City · Dentro de la sede](docs/screenshots/city/office.png)

## Más información

[Manual de uso](docs/manual/es.md) · [Atlas](docs/README.md) · [Qubit](QUBIT-INTEGRATION.md) · [Design](docs/city/GDD.md) · [Changelog](CHANGELOG.md)

[Security](SECURITY.md) · [Contributing](CONTRIBUTING.md) · [MIT](LICENSE) · [Provenance](PROVENANCE.md)

Basado en el trabajo de Márcio Junior y colaboradores bajo licencia MIT.

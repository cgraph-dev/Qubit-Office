# Qubit City

[English](README.md) · [Português](README.pt-BR.md) · [Español](README.es.md) · [Français](README.fr.md)

**Uma cidade para seus agentes**

Comece na mesa de trabalho, acompanhe um colega até a praça e volte ao projeto quando chegar uma solicitação. A torre, a fazenda e o teleférico da serra fazem parte do mesmo mapa.

![Qubit City · Uma cidade para seus agentes](docs/screenshots/city/overview.png)

## Abra a cidade

Use Git, Node.js 22.12 ou superior e npm. A demonstração dispensa conta de provedor.

```sh
git clone https://github.com/cgraph-dev/Qubit-Office.git
cd Qubit-Office
npm ci
npm run build
npm start
```

Abra a [demonstração](http://127.0.0.1:4747/?mock=1&city=demo) ou o [ambiente real](http://127.0.0.1:4747/). As imagens usam sessões simuladas.

Em **Mapa**, arraste a vista e clique em um prédio. Use os ícones da câmera para ver a cidade inteira, ajustar o zoom ou mostrar nomes. Em **Configurações**, escolha o clima e a música da rua. Nas configurações do mapa, procure um lugar ou siga um colega livre.

![Qubit City · Map](docs/screenshots/city/downtown.png)

## Na sede

A barra lateral agrupa sessões por projeto. Selecione uma pessoa para ver a atividade ou um pedido de aprovação. Respostas e terminais dependem do provedor. Confira as ações reais no histórico de atividade.

![Qubit City · Na sede](docs/screenshots/city/office.png)

## Explore a cidade

[Manual de operação](docs/manual/pt-BR.md) · [Atlas](docs/README.md) · [Qubit](QUBIT-INTEGRATION.md) · [Design](docs/city/GDD.md) · [Changelog](CHANGELOG.md)

[Security](SECURITY.md) · [Contributing](CONTRIBUTING.md) · [MIT](LICENSE) · [Provenance](PROVENANCE.md)

Com base no trabalho de Márcio Junior e colaboradores sob licença MIT.

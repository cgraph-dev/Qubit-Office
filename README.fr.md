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

**Une ville pour vos agents**

Partez de votre bureau, suivez un collègue jusqu’à la place et retrouvez votre projet dès qu’une demande arrive. La tour, la ferme et le téléphérique de la montagne partagent la même carte.

![Qubit City · Une ville pour vos agents](docs/screenshots/city/live.gif)

## Ouvrir la ville

Installez Git, Node.js 22.12 ou supérieur et npm. La démo fonctionne sans compte fournisseur.

```sh
git clone https://github.com/cgraph-dev/Qubit-Office.git
cd Qubit-Office
npm ci
npm run build
npm start
```

Ouvrez la [démo](http://127.0.0.1:4747/?mock=1&city=demo) ou votre [espace de travail](http://127.0.0.1:4747/). Les images montrent des sessions simulées.

Dans **Carte**, faites glisser la vue et cliquez sur un bâtiment. Les icônes de caméra règlent la vue générale, le zoom et les noms. Les paramètres proposent la météo et la musique. Avec la loupe de la carte, cherchez un lieu ou suivez un collègue disponible.

![Qubit City · Map](docs/screenshots/city/downtown.png)

## Au siège

La barre latérale regroupe les sessions par projet. Sélectionnez une personne pour consulter son activité ou une demande d’autorisation. Les réponses et le terminal dépendent du fournisseur. Consultez le journal pour vérifier les actions réelles.

![Qubit City · Au siège](docs/screenshots/city/office.png)

## Pour aller plus loin

[Manuel d’utilisation](docs/manual/fr.md) · [Atlas](docs/README.md) · [Qubit](QUBIT-INTEGRATION.md) · [Design](docs/city/GDD.md) · [Changelog](CHANGELOG.md)

[Security](SECURITY.md) · [Contributing](CONTRIBUTING.md) · [MIT](LICENSE) · [Provenance](PROVENANCE.md)

D’après les travaux de Márcio Junior et des contributeurs sous licence MIT.

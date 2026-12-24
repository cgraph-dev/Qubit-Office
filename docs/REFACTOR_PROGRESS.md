# World refactor

Baseline c2bf20bf. Open boxes require further evidence.

- [ ] All world areas follow a unified art direction.
- [ ] Terrain uses a centralized material system.
- [ ] Ground tiles have consistent dimensions and pixel density.
- [ ] Pavement colors are controlled and consistent.
- [ ] Buildings no longer generate arbitrary ground surfaces.
- [ ] Road classes have standardized dimensions.
- [ ] Road intersections connect correctly.
- [ ] Lane markings are continuous.
- [ ] Sidewalks connect correctly.
- [ ] Lots follow standardized placement rules.
- [ ] Downtown has convincing urban density.
- [ ] Commercial areas have coherent street frontage.
- [ ] Residential areas feel like organized neighborhoods.
- [ ] Buildings share consistent rendering standards.
- [ ] Incompatible assets have been replaced or corrected.
- [ ] Decorations follow contextual placement rules.
- [ ] Waterfront areas are properly integrated.
- [ ] Biomes have distinct but compatible visual identities.
- [ ] Camera and rendering behavior are consistent.
- [ ] Depth sorting works correctly.
- [ ] UI labels are visually consistent.
- [ ] The entire existing map has been migrated.
- [ ] Gameplay functionality remains intact.
- [ ] Automated checks pass.
- [ ] The actual rendered game has been inspected.
- [ ] Before-and-after screenshots are available.
- [ ] Documentation reflects the implemented architecture.

Ground pass. Inspected ground/grid.jpg and downtown at 0.7. Identified false turning heads. Scale cache fix pending final comparison.

Street pass. Removed three disconnected paint rings from connected intersections. Inspected streets/junction-0.7.png and commercial-0.7.png. The station approach still needs a marking review.

Block pass. Inspected passages/downtown-0.7.png and 1.65. Narrow detached display bays were widened and the HQ lighting silhouette now follows the terraces. Awaiting final QA.

Rendering pass. Inspected the running compact HQ and airport. First airport capture showed blurred type. After changing cache resolution the gate number was sharp, but local floor scale was still wrong.

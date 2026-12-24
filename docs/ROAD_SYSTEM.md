# Street sections

roadProfiles.ts gives plan widths for the mainland and eastern street unions. Ordinary streets share a 32-unit section. The 40-unit coach route keeps a separate envelope. The eastern shuttle has paired single-lane traces with a filled median. Industrial and airport service lanes use narrower sections.

geography.ts and expansion.ts supply centerlines. The raster union in sidewalks.ts traces exterior curbs once. Junction flares belong in that union. Avoid post-painted circles over through lanes. roadMarkings.ts samples the route tangent and reserves crossing intervals before spacing full-length dashes. districtGround.ts handles the airport divider and parking gaps. Junction lists, turn geometry and east crossing reservations still need authoring when a street moves.

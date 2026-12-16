# Districts

**Design brief** · [Field guide](../../../README.md) · [Walkthroughs](../../GDD.md#milestones)

Open Map from the office and compare the ridge, harbor and downtown at street level. Test a return route across each district boundary.

Open the full map and locate HQ. See the [block review](../../BLOCK.md). Walk south to coffee, east to City Hall, or follow the evening lights from the station to the old quarter.

## Routes and character

- Downtown ring connects HQ, clock square, market, café, post office, hotel, bank and station. Add bakery windows, taxi bays, awnings and a flower cart.
- East tram links apartments, playground, school, hospital, police station, prison, firehouse and courthouse. A parallel riverside cycle path goes to the sports fields.
- West freight line serves warehouses, repair shops, recycling, power plant, port and airport. Pass a loading pallet between forklift, van and store.
- Culture walk runs from the library to a museum, cinema, theatre, recording studio and observatory. A rotating exhibition gives a reason to return.
- North trail joins orchard, cabins, treehouse, zoo, waterfall, mines, caves and snowy ridge. Follow lanterns to the cemetery, haunted castle and dungeon. Provide a surface return at each underground hub.
- South boardwalk links the aquarium, ferries, beach volleyball, lighthouse, carnival and fishing village. Birds, buoys and tide pools move independently.

## Engineering path

Office currently draws an exterior around a building in client/src/world/layout/exterior.ts. Online World mounts separately in client/src/app.ts and client/src/world/city/index.ts. Keep the new scene local. Use the existing camera and path modules where applicable. Cache terrain per visible block, sort props and actors by foot position and draw foliage over them. Preserve office time and selection when changing scenes.

Route between district entrances first, then use local WalkGrid and A* to reach an anchor. Validate reverse routes, blocked doors and alternate paths. Keep vehicle lanes distinct. Extend the horizontal car-following rules in client/src/world/render/traffic.ts with directed turns, crosswalk reservations, braking lights, door frames, route stops and parking. Rotate wheels from distance traveled.

**History** · 2026-12-12 · Initial plan.

# Interiors

**Design brief** · [Field guide](../../../README.md) · [Walkthroughs](../../GDD.md#milestones)

Enter through the map and return to the street. Compare the rooms with HQ. The cave should read as a cavern and the park as a garden with a music pavilion. Check the room occupants when a session resumes.

Selecting a façade routes the visitor to its entrance and opens its paired interior. Each entry remembers its street position. A breadcrumb, Back and Escape return through the previous room and then the original door.

## Room grammar

- Author a walkable floor, walls with portal pairs, furniture footprints, interaction anchors, foreground covers and lighting. Render at the existing 16 px tile scale in client/src/art/api.ts. Select the frontmost visible prop. Provide equivalent named controls.
- Preserve real HQ desks and terminals. Smaller offices share cubicles, paper stacks, dividers, water coolers and whiteboards. Place waiting areas beside the corridor.
- The hospital branches from reception to a curtained ward, staff room and ambulance lift. The market has coolers, shelf aisles and a checkout queue. The restaurant links a tiled kitchen to tables and a pass.
- A museum atrium opens into fossil, butterfly and sculpture galleries. A school has lockers, blackboards and a library. A cinema has a ticket desk, stepped seating and projection booth.
- The haunted library hides a stair behind moving shelves. Castle wings connect a portrait hall, observatory, ballroom and crypt. Include a clear exit before every puzzle.
- Apartments lead to a shared laundry roof and swings in a courtyard. Forest cabins lead to docks and bridges. The zoo has a daytime keeper route and separate visitor paths.

## Acceptance

Check the entry mat, door swing, stair destination and return point. Test at different zoom levels with keyboard, touch and pointer. An occupied seat offers another seat. A missing room returns to the street. Preserve focus when leaving the city.

**History** · 2026-12-12 · Added cutaway room references.

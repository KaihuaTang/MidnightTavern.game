# Six stations at the drawing board

*Early art direction for Station 79.* These were the first visual and engineering targets for the six rooms. For the finished designs, controls and lighting model, see [Building six venues](modelshop.md). The current construction code lives in [stage.js](../../src/scene/stage.js) and [the venue modules](../../src/scene/stops/).

## A silhouette for each room

If a player covers the cards with a hand, they should still know which station this is. A train car draws an almost straight line through the rain. A whale gives the space on the right a slow, broad turn. The main landmark and the second moving object need to be parts of the building itself. The space between the near parapet and the far view makes a small turn of the camera visible.

| Venue | First sketch | Main material |
| --- | --- | --- |
| Rooftop | Two levels of tracks, a lit train, the observatory above a wet city | Blue hard surfaces and rain |
| Ocean | A whale passing an underwater dining car with a glass vault and a mechanical cabin | Curved brass ribs and turquoise glass |
| Fair | A procession at a red drum bridge, a fox mask and blossoms moving past lanterns | Painted timber and vermilion festival paper |
| Station 79 | Lift cage, suspended cables, the black eclipse and a warning iris over an abyss | Concrete, cables and red emergency light |
| Court | Broken islands, a moving astrolabe, wisteria and a reflecting pool under falling stars | Marble and gold |
| Throne | A lion fountain feeding the forge, working chains and a pouring crucible | Gold, hot metal and basalt |

## The first layout

The initial reference was a 1600 × 900 landscape screen, with a table surface at Z = 0. The camera looks from negative Y and the scene uses positive Z for height. The early wide layout reserved the lower 169 units for the hand, the top 94 for controls and the left 134 for the standings. It put two islands of animation on the right. Portrait screens need the same space above and below the rows. [sites.js](../../src/scene/stops/sites.js) has the final coordinates.

We allowed the floor shape to follow the room. Keeping a shared material in world coordinates lets the decoration continue across different pieces of geometry. The seams sit just above that surface, leaving room for the cards. The recesses below it catch light and show depth in photo mode.

## Motion and rendering

We planned for one landmark and a secondary detail to react to clicks. Animation takes absolute time and the ages of the two interactions. Each room also hears arrivals, upgrades and strikes on the table. This gives the replay camera a way to return to the same angle at the same point in an action.

The early budget was 65–120 draw calls per room with merged or instanced geometry. The final frame also includes the cards, their effects and the lighting passes. Performance depends on the device and window size. The light renderer uses separate pre-lit views for each orientation and phase.

To compare a room at play scale and from close range, open it from the hero draft and enter the battle camera with **P**. Look for moving landmarks, occlusion near the first and last cards, and how clearly the attack and health numbers stand out over the brightest part of the floor.

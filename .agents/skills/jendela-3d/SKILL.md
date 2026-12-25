---
name: jendela-3d
description: Builds and fixes 3D objects in the Jendela Dunia (window-of-world) app using real GLB assets. Use for any work on 3D models, vehicles, fruits, animals, anatomy, hotspots, or visual quality of 3D pages.
---

# Jendela 3D

Audience: children under 8. The object must be recognisable at a glance.

## Hard rules
1. A realistic object (vehicle, ship, animal, fruit, organ) comes from a GLB file. Never model it, or "improve" it, with Box/Sphere/Cylinder/Cone geometry. Primitives are only for ground, water, sky, particles and hotspot markers.
2. No GLB for an item? Do not invent one. Report it under "Assets needed" with the expected path and a generation prompt, then stop for that item.
3. Never guess a download URL, author or license. Open the source page, confirm the license, then record file, subject, source, author and license in the folder's CREDITS.json.
4. The model must match its label. A dune buggy is not an 1886 car.
5. One item per task. Do not touch other items, pages, data or dependencies.
6. Never write "done" without screenshots of the running page.

## Workflow
1. Run `python3 .agents/skills/jendela-3d/scripts/audit.py` from the project root.
2. State the one item, the files you will change, and the acceptance checks. Wait for approval.
3. Work on a git branch. If there are uncommitted changes, ask the user to commit first.
4. Put the GLB in `public/models/<group>/<slug>.glb`. Vehicles are registered in `app/lib/three/core/VehicleGlbCatalog.ts`. Reuse the existing loader, with `MeshoptDecoder`.
5. Keep files small: aim under 3 MB (meshopt geometry, WebP textures, `@gltf-transform` is installed).
6. Set scale, rotation and camera so the object fills about 60-70% of the viewer and rests on the ground or waterline with a soft contact shadow.
7. Place hotspots on the real part of this model, then click every one. Remove a hotspot whose part does not exist.
8. Once the GLB works, delete that item's procedural builder if nothing else uses it.

## Asset generation prompt (Tripo or Meshy, the user runs it)
`One <object>, complete, accurate proportions, realistic textures, centered, plain background, no water, no ground, no text`
Prefer image-to-3D from a clear side or three-quarter reference photo.

## Acceptance checks
- Screenshot from the front three-quarter and from the back. Look at both.
- Recognisable without reading the title; no floating, detached or intersecting parts.
- Parts named in the page text are visible (a pinisi has 2 masts and 7 sails).
- No console errors; layout holds at 390 px width.
- `npm run build` passes.

## Report format
Changed files, screenshots, which checks passed, which failed, assets still needed.

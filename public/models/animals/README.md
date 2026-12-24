# Animal specimens

Each GLB is a separate 3D reconstruction of the corresponding studio image
in this project. We used [TripoSR](https://github.com/VAST-AI-Research/TripoSR)
with the [MIT-licensed checkpoint](https://huggingface.co/stabilityai/TripoSR),
extracted a surface with marching cubes, removed isolated fragments, smoothed
and simplified the geometry, and compressed the GLB with gltfpack. These are
educational approximations. Hidden surfaces and fine features such as toes,
antennae and feathers are inferred from one view and can be inaccurate.

The longest axis is 3.05 scene units. The four trait nodes are surface
anchors in specimen hotspot order. COLOR_0 stores inferred linear RGB and
a texture confidence weight in the alpha channel. The model is opaque.
Keep the calibration nodes and vertex attributes when re-exporting.

## Surface reconstruction

We closed open boundary loops, smoothed the occluded surfaces with a
weighted Laplacian filter, and recalculated normals. The baked colors
include a correction for the bright studio background and an estimate
of ambient occlusion from 42 directions. Long-haired species also have
tapered tufts generated from the mesh by the viewer.

For profile views, we fitted a bilateral symmetry plane to each mesh and
compared reflected positions and normals to visible surfaces. Where the
fit was reliable we transferred coat markings and other surface details.
The patterns on the two sides may therefore look alike. In particular,
they cannot be used to identify an individual animal.

The viewer uses TEXCOORD_0 when present. It maps both sides to the catalog
image, with a low-confidence border between regions. Otherwise the scene
nodes named camera, uvScale and uvOffset define the front projection.
Regions with low confidence use the inferred vertex colors.

Revision 3 adjusts back and shoulder contours for selected primates and
bears, and refines opposite-side UVs for 17 other animals. The viewer grows
curved, tapered tufts from low-confidence areas on selected mammals.
Rear views still approximate geometry and markings hidden in the source image.

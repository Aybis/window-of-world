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
a visibility weight in the alpha channel. The scene nodes named camera,
uvScale and uvOffset define the projection of the matching catalog image
onto visible surfaces. The viewer combines fine details from the original
image with the generated colors. Other angles retain the inferred coloring.
The model is opaque. Keep the calibration nodes and vertex attributes
when optimizing or re-exporting.

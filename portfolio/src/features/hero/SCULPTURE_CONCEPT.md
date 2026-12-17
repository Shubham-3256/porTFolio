# Modular Architectural Sculpture Concept (Phase 03 R3F Blueprint)

Original sculptural centerpiece for **Visible Intelligence**, distinct from external references:

- **Geometry**: 5 interlocking bevelled rectangular monoliths (`BoxGeometry` / extruded bevelled prisms) arranged in an asymmetric stepped cantilever:
  1. Base plinth (`[2.8, 0.48, 1.8]`) — matte dark basalt/concrete (`#2E2E2E` / `#BEB9BC`)
  2. Vertical datum pier (`[0.64, 2.2, 1.1]`) — raw cast concrete
  3. Upper cantilevered bridge (`[2.2, 0.56, 1.2]`) — matte warm ceramic (`#EEECE9`)
  4. Recessed computational core seam (`[1.6, 0.04, 0.9]`) — `#0009F2` emissive plane (`emissiveIntensity: 1.4`) inside the central joint
  5. Counterweight block (`[0.9, 1.1, 0.95]`) — brushed anodized slate
- **Entrance (`0ms -> 900ms`)**: Each block starts offset `+0.35` units along its outward normal and settles inward with `cubic-bezier(0.16, 1, 0.3, 1)`.
- **Pointer & Scroll**: Damped root tilt (`±6°` Y, `±4°` X, `lerp` factor `0.06` on fine pointers) and controlled axial separation (`+0.18` units) over `0vh -> 100vh` scroll to reveal the `#0009F2` seam.
- **Fallback**: Renders static `/images/hero-sculpture-fallback.png` when `prefers-reduced-motion: reduce` or WebGL is unavailable.

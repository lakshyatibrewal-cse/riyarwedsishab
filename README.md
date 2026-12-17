# Riya & Rishab • 17–18 January 2027

After building, open dist/index.html in Chrome or Edge. The invitation is self-contained. The normal view uses WebGL2 on desktop and mobile. Append #lite to use the simplified illustrated version. Browsers without WebGL2 switch automatically.

For development use Node 22.12+ and pnpm. Run pnpm install and pnpm dev. Run pnpm build to check TypeScript and produce dist/index.html. The compressed architectural package and WebP maps are included and ready for Vite.

main.tsx contains event information, music, the Rupasi Rupnarayan Kuthi directions link and RSVP. To receive replies replace mailto:? in Reply with mailto:your-address@example.com? using the actual host address. No server collects replies. The music is synthesized locally.

venue.tsx holds the camera spline and the arc-length anchors for both the scene and the map. The map is illustrative and does not provide real-world directions. The final straight approach stops before the mandap. Each preceding ceremony turns the camera toward a side court and rejoins the main axis on departure.

## Asset manifest

- logo.png is the supplied original wedding logo. It is rendered without alteration.

- atelier.glb contains custom modeled fluted pillars, decorative bands, brass lanterns, glazing, carpet posts and a tiered fountain. These are instanced along the route. Meshopt compression requires the decoder bundled in Drei. model.mjs and pack.mjs are authoring utilities. To regenerate the model, run node model.mjs and node pack.mjs after installing the optional packages @gltf-transform/core, @gltf-transform/functions, @gltf-transform/extensions and meshoptimizer. The utilities use a sibling work directory for the intermediate raw GLB.
- door, stone, marble and rug WebP files are original generated texture artwork. Suffixes normal, rough and ao identify surface maps derived from the base artwork. The AO maps estimate fine surface shading. Contact shadows and directional shadows provide additional depth.
- royal, arch, cinema, events and flora are original generated cutouts. The gateway, theatre marquee, festival flowers and tree layers use alpha-tested surfaces at separate locations. passage is mapped around a curved palace perimeter. sky supplies indirect light and the fallback finale.
- jalsa, premiere, vrindavan and vows are original generated cinematic set artwork on curved meshes with a projected ground edge. Their detailed furnishings, figures, reflected scenery and stage lighting are baked into the artwork. They are designed for the specified camera track and are not independently navigable 3D interiors.
- Water uses reflected imagery and an environment texture, not ray tracing. Lights use local additive halos. Mobile reduces distant rendering, shadow cost and resolution. The offline bundle contains all files, with staged scene loading and texture decoding on approach.
- Cormorant Garamond and Great Vibes are included through Fontsource. The site uses local fonts and has no dependency on an external media host.


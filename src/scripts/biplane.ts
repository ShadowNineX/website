import { BoxGeometry, Group, Mesh, MeshBasicMaterial, MeshPhongMaterial, SphereGeometry } from "three";
import { flightPosition } from "@/lib/flight-path";

/** A small enamel biplane seen from above. Its nose points down the page. */
export function makeBiplane() {
  const model = new Group();
  const plane = new Group();
  const propeller = new Group();
  const red = new MeshPhongMaterial({ color: 0xba2213, specular: 0x32140d, shininess: 17 });
  const enamel = new MeshPhongMaterial({ color: 0xfff0b3 });
  const bronze = new MeshPhongMaterial({ color: 0xd99538, specular: 0x975e23 });
  const charcoal = new MeshPhongMaterial({ color: 0x251916 });
  const glass = new MeshPhongMaterial({ color: 0x277391, specular: 0xbaf5ff });
  const shade = new MeshBasicMaterial({ color: 0x341e10, transparent: true, opacity: .24 });
  const round = new SphereGeometry(1, 18, 12);
  const flat = new BoxGeometry(2, 2, 2);
  const part = (material: typeof red | typeof shade, x: number, y: number, z: number,
    rx: number, ry: number, rz: number, shape: typeof round | typeof flat = round, parent = plane) => {
    const mesh = new Mesh(shape, material);
    mesh.scale.set(rx, ry, rz);
    mesh.position.set(x, y, z);
    parent.add(mesh);
  };

  // Shadows sit above the rings, under the aircraft.
  part(shade, 2, -8, 0, 21, 5, .1, round, model);
  part(shade, 2, -2, 0, 5, 16, .1, round, model);
  plane.position.z = 17;
  model.add(plane);
  part(red, 0, 1, 0, 4.7, 16, 4);
  part(red, 0, 14, 0, 9.5, 3.6, 1.1);
  part(enamel, 0, 14, 1, 1.1, 4.6, 2.8);
  part(bronze, 0, 4, 3, 3.5, 4.7, 1.4);
  part(charcoal, 0, 4, 4, 2.7, 3.8, 1);
  part(glass, 0, 2.8, 4.6, 2.5, 2, 1.1);
  part(bronze, 0, -13, 0, 4.2, 2, 3.7);
  part(charcoal, 0, -15.5, 0, 1.9, 2.3, 2);
  propeller.position.y = -16;
  plane.add(propeller);
  part(charcoal, 0, 0, 0, 11, 1, .6, round, propeller);
  part(bronze, 0, 0, 0, 1.8, 1.8, 1.8, round, propeller);
  for (const [span, y, z] of [[18, -1, -3], [22, -6.5, 5]]) {
    part(red, 0, y, z, span - 3, 3.8, 1, flat);
    for (const side of [-1, 1]) {
      part(red, side * (span - 3), y, z, 3, 3.8, 1);
      part(enamel, side * (span - 6), y, z + 1, 1.25, 3.8, .2, flat);
      part(bronze, side * 11, y, z + 1, .95, .95, .4);
    }
  }

  return {
    model,
    fly(scroll: number, range: number, height: number, bank: number) {
      const { along, across, heading } = flightPosition(scroll, range, height);
      model.position.set(across, -along, 24);
      plane.rotation.set(.16, bank, heading - bank * .34);
      propeller.rotation.y = scroll * .06;
    },
    dispose() {
      for (const item of [red, enamel, bronze, charcoal, glass, shade, round, flat]) item.dispose();
    },
  };
}

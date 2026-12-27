const THREE = require('three');
const { OBJLoader } = require('../src/loaders/OBJLoader');

describe('OBJLoader', () => {
  test('loads a simple OBJ mesh with positions and faces', () => {
    const testObj = '# Test OBJ file\n\nv 0.0 0.0 0.0\nv 1.0 0.0 0.0\nv 1.0 1.0 0.0\nv 0.0 1.0 0.0\n\nvt 0.0 0.0\nvt 1.0 0.0\nvt 1.0 1.0\nvt 0.0 1.0\n\nvn 0.0 0.0 1.0\n\nf 1/1/1 2/2/2 3/3/3\nf 1/1/1 3/3/3 4/4/4';

    const loader = new OBJLoader();
    const geometry = loader.parse(testObj, []);

    // Verify geometry has position attribute
    expect(geometry.attributes.position).toBeDefined();
    expect(geometry.attributes.position.count).toBe(4);

    // Verify geometry has normal attribute (computed)
    expect(geometry.attributes.normal).toBeDefined();
    expect(geometry.attributes.normal.count).toBe(4);

    // Verify geometry has UV attribute
    expect(geometry.attributes.uv).toBeDefined();
    expect(geometry.attributes.uv.count).toBe(4);

    // Verify geometry has index attribute (2 triangles = 6 indices)
    expect(geometry.getIndex()).toBeDefined();
    expect(geometry.getIndex().count).toBe(6);
  });

  test('creates mesh from parsed OBJ geometry', () => {
    const testObj = '# Test OBJ file\n\nv 0 0 0\nv 1 0 0\nv 1 1 0\nv 0 1 0\nf 1/1/1 2/2/2 3/3/3\nf 1/1/1 3/3/3 4/4/4';

    const loader = new OBJLoader();
    const geometry = loader.parse(testObj, []);

    // Create a material and mesh
    const material = new THREE.MeshStandardMaterial({ color: 0x00ff00 });
    const mesh = new THREE.Mesh(geometry, material);

    // Mesh should be creatable without errors
    expect(mesh).toBeDefined();
    expect(mesh.geometry).toBe(geometry);

    // Verify mesh has bounding volume
    expect(mesh.boundingSphere).toBeDefined();
  });
});

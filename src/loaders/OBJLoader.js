// OBJLoader - loads .obj mesh files
// Supports: vertices, normals, UVs, faces (triangles and quads)
// Does NOT support: free-form curves, groups, usemtl, mtllib

const THREE = require('three');

class OBJLoader {
  constructor(manager) {
    this.manager = manager !== undefined ? manager : THREE.DefaultLoadingManager;
  }

  load(url, onLoad, onProgress, onError) {
    const scope = this;
    const loader = new THREE.FileLoader(this.manager);
    loader.setPath(this.path);
    loader.setRequestHeader(this.requestHeader);
    loader.setResponseType(this.responseType);
    loader.load(
      url,
      function (text) {
        scope.onload(text, onLoad, onProgress);
      },
      onProgress,
      onError
    );
  }

  setPath(path) {
    this.path = path;
    return this;
  }

  setRequestHeader(header) {
    this.requestHeader = header;
    return this;
  }

  setResponseType(type) {
    this.responseType = type;
    return this;
  }

  onload(text, onLoad, onProgress) {
    const materials = [];
    const geometries = [];
    const geometry = this.parse(text, materials);
    geometries.push(geometry);

    if (onLoad) onLoad(geometries, materials);
  }

  parse(text, onMaterials) {
    // Parse state
    const vertices = [];
    const normals = [];
    const uvs = [];
    const faces = [];

    const lines = text.split('\n');
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (line.length === 0) continue;

      const start = line.slice(0, 2);

      if (start === 'v ') {
        // Vertex position
        const verts = line.slice(2).split(/\s+/).map(parseFloat);
        vertices.push(new THREE.Vector3(verts[0], verts[1], verts[2]));
      } else if (start === 'vn') {
        // Vertex normal
        const norms = line.slice(2).split(/\s+/).map(parseFloat);
        normals.push(new THREE.Vector3(norms[0], norms[1], norms[2]));
      } else if (start === 'vt') {
        // Texture coordinate
        const uvsplit = line.slice(2).split(/\s+/);
        uvs.push(new THREE.Vector2(uvsplit[0], uvsplit[1]));
      } else if (start === 'f ') {
        // Face - parse vertex descriptors
        // Format: v/vt/vn v/vt/vn v/vt/vn (triangle) or v/vt/vn v/vt/vn v/vt/vn v/vt/vn (quad)
        // Each vertex descriptor is like "1/1/1"
        const faceStr = line.slice(2).trim();
        const faceParts = faceStr.split(/\s+/); // splits into vertex descriptors
        
        // Parse each vertex descriptor to get the vertex index (before the first '/')
        const vertexIndices = [];
        for (const part of faceParts) {
          const vi = parseInt(part.split('/')[0], 10) - 1; // OBJ is 1-indexed, convert to 0-indexed
          vertexIndices.push(vi);
        }
        
        // Handle triangle (3 vertices) or quad (4 vertices)
        if (vertexIndices.length === 3) {
          // Triangle face
          faces.push({
            a: vertexIndices[0],
            b: vertexIndices[1],
            c: vertexIndices[2]
          });
        } else if (vertexIndices.length === 4) {
          // Quad face - triangulate into two triangles: (v1,v2,v3) and (v1,v3,v4)
          faces.push({
            a: vertexIndices[0],
            b: vertexIndices[1],
            c: vertexIndices[2]
          });
          faces.push({
            a: vertexIndices[0],
            b: vertexIndices[2],
            c: vertexIndices[3]
          });
        }
        // If more than 4 vertices, we could triangulate further but skip for now
      }
    }

    // Build THREE.BufferGeometry
    const geometry = new THREE.BufferGeometry();
    
    const positions = new Float32Array(vertices.length * 3);
    for (let i = 0; i < vertices.length; i++) {
      positions[i * 3 + 0] = vertices[i].x;
      positions[i * 3 + 1] = vertices[i].y;
      positions[i * 3 + 2] = vertices[i].z;
    }
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    // Normals
    if (normals.length > 0) {
      // Use up to vertices.length normals, cycling if fewer normals than vertices
      const normalCount = vertices.length;
      const normalsData = new Float32Array(normalCount * 3);
      for (let i = 0; i < normalCount; i++) {
        const ni = i % normals.length; // cycle through available normals
        normalsData[i * 3 + 0] = normals[ni].x;
        normalsData[i * 3 + 1] = normals[ni].y;
        normalsData[i * 3 + 2] = normals[ni].z;
      }
      geometry.setAttribute('normal', new THREE.BufferAttribute(normalsData, 3));
    } else {
      // Compute normals from geometry
      geometry.computeVertexNormals();
    }

    // UVs
    if (uvs.length > 0) {
      const uvsData = new Float32Array(uvs.length * 2);
      for (let i = 0; i < uvs.length; i++) {
        uvsData[i * 2 + 0] = uvs[i].u;
        uvsData[i * 2 + 1] = uvs[i].v;
      }
      geometry.setAttribute('uv', new THREE.BufferAttribute(uvsData, 2));
    }

    // Create mesh with face indices
    const indices = new Uint16Array(faces.length * 3);
    for (let i = 0; i < faces.length; i++) {
      indices[i * 3 + 0] = faces[i].a;
      indices[i * 3 + 1] = faces[i].b;
      indices[i * 3 + 2] = faces[i].c;
    }
    if (faces.length > 0) {
      geometry.setIndex(new THREE.BufferAttribute(indices, 1));
    }

    return geometry;
  }
}

module.exports = { OBJLoader: OBJLoader };

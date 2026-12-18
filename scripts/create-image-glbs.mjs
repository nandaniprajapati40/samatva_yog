import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { basename, extname, join } from 'node:path';

const publicDir = new URL('../public/', import.meta.url);
const outputDir = new URL('../public/models/', import.meta.url);
const imageExtensions = new Set(['.jpg', '.jpeg', '.png']);

function imageSize(bytes, extension) {
  if (extension === '.png') {
    return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
  }

  let offset = 2;
  while (offset < bytes.length) {
    if (bytes[offset] !== 0xff) {
      offset += 1;
      continue;
    }
    const marker = bytes[offset + 1];
    const length = bytes.readUInt16BE(offset + 2);
    if ([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf].includes(marker)) {
      return { height: bytes.readUInt16BE(offset + 5), width: bytes.readUInt16BE(offset + 7) };
    }
    offset += 2 + length;
  }
  throw new Error('Could not read JPEG dimensions');
}

function boxGeometry(width, height, depth) {
  const x = width / 2, y = height / 2, z = depth / 2;
  const positions = [
    -x,-y,z, x,-y,z, x,y,z, -x,y,z,  x,-y,-z, -x,-y,-z, -x,y,-z, x,y,-z,
    -x,y,z, x,y,z, x,y,-z, -x,y,-z,  -x,-y,-z, x,-y,-z, x,-y,z, -x,-y,z,
    x,-y,z, x,-y,-z, x,y,-z, x,y,z,  -x,-y,-z, -x,-y,z, -x,y,z, -x,y,-z,
  ];
  const normals = [
    0,0,1, 0,0,1, 0,0,1, 0,0,1, 0,0,-1, 0,0,-1, 0,0,-1, 0,0,-1,
    0,1,0, 0,1,0, 0,1,0, 0,1,0, 0,-1,0, 0,-1,0, 0,-1,0, 0,-1,0,
    1,0,0, 1,0,0, 1,0,0, 1,0,0, -1,0,0, -1,0,0, -1,0,0, -1,0,0,
  ];
  const indices = Array.from({ length: 6 }, (_, i) => [i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3]).flat();
  return { positions, normals, indices };
}

function makeGlb(name, image, extension) {
  const { width: pixelsWide, height: pixelsHigh } = imageSize(image, extension);
  const aspect = pixelsWide / pixelsHigh;
  const width = 2;
  const height = width / aspect;
  const frame = boxGeometry(width + 0.12, height + 0.12, 0.11);
  const photoPositions = [-width / 2, -height / 2, 0.061, width / 2, -height / 2, 0.061, width / 2, height / 2, 0.061, -width / 2, height / 2, 0.061];
  const photoNormals = [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1];
  const photoUvs = [0, 0, 1, 0, 1, 1, 0, 1];
  const photoIndices = [0, 1, 2, 0, 2, 3];
  const chunks = [];
  const views = [];
  let offset = 0;
  const add = (data, target) => {
    const bytes = Buffer.from(data.buffer ?? data, data.byteOffset ?? 0, data.byteLength ?? data.length);
    const padding = (4 - (offset % 4)) % 4;
    if (padding) chunks.push(Buffer.alloc(padding));
    offset += padding;
    const view = { buffer: 0, byteOffset: offset, byteLength: bytes.length, ...(target ? { target } : {}) };
    chunks.push(bytes); offset += bytes.length; views.push(view); return views.length - 1;
  };
  const framePosition = add(new Float32Array(frame.positions), 34962);
  const frameNormal = add(new Float32Array(frame.normals), 34962);
  const frameIndex = add(new Uint16Array(frame.indices), 34963);
  const photoPosition = add(new Float32Array(photoPositions), 34962);
  const photoNormal = add(new Float32Array(photoNormals), 34962);
  const photoUv = add(new Float32Array(photoUvs), 34962);
  const photoIndex = add(new Uint16Array(photoIndices), 34963);
  const imageView = add(image);
  const bin = Buffer.concat(chunks);
  const json = {
    asset: { version: '2.0', generator: 'Samatva image-to-GLB gallery-card exporter' },
    scene: 0, scenes: [{ nodes: [0] }], nodes: [{ mesh: 0, name }],
    meshes: [{ name, primitives: [
      { attributes: { POSITION: 0, NORMAL: 1 }, indices: 2, material: 0 },
      { attributes: { POSITION: 3, NORMAL: 4, TEXCOORD_0: 5 }, indices: 6, material: 1 },
    ] }],
    materials: [
      { name: 'Terracotta frame', pbrMetallicRoughness: { baseColorFactor: [0.31, 0.13, 0.12, 1], metallicFactor: 0.18, roughnessFactor: 0.34 } },
      { name: 'Embedded practice photo', pbrMetallicRoughness: { baseColorTexture: { index: 0 }, metallicFactor: 0, roughnessFactor: 0.75 } },
    ],
    textures: [{ sampler: 0, source: 0 }], samplers: [{ magFilter: 9729, minFilter: 9987, wrapS: 33071, wrapT: 33071 }],
    images: [{ bufferView: 7, mimeType: extension === '.png' ? 'image/png' : 'image/jpeg', name }],
    buffers: [{ byteLength: bin.length }], bufferViews: views,
    accessors: [
      { bufferView: framePosition, componentType: 5126, count: 24, type: 'VEC3' }, { bufferView: frameNormal, componentType: 5126, count: 24, type: 'VEC3' }, { bufferView: frameIndex, componentType: 5123, count: 36, type: 'SCALAR' },
      { bufferView: photoPosition, componentType: 5126, count: 4, type: 'VEC3' }, { bufferView: photoNormal, componentType: 5126, count: 4, type: 'VEC3' }, { bufferView: photoUv, componentType: 5126, count: 4, type: 'VEC2' }, { bufferView: photoIndex, componentType: 5123, count: 6, type: 'SCALAR' },
    ],
  };
  const jsonBuffer = Buffer.from(JSON.stringify(json));
  const jsonPadding = (4 - (jsonBuffer.length % 4)) % 4;
  const paddedJson = Buffer.concat([jsonBuffer, Buffer.alloc(jsonPadding, 0x20)]);
  const binPadding = (4 - (bin.length % 4)) % 4;
  const paddedBin = Buffer.concat([bin, Buffer.alloc(binPadding)]);
  const header = Buffer.alloc(12); header.writeUInt32LE(0x46546c67, 0); header.writeUInt32LE(2, 4); header.writeUInt32LE(12 + 8 + paddedJson.length + 8 + paddedBin.length, 8);
  const jsonHeader = Buffer.alloc(8); jsonHeader.writeUInt32LE(paddedJson.length, 0); jsonHeader.writeUInt32LE(0x4e4f534a, 4);
  const binHeader = Buffer.alloc(8); binHeader.writeUInt32LE(paddedBin.length, 0); binHeader.writeUInt32LE(0x004e4942, 4);
  return Buffer.concat([header, jsonHeader, paddedJson, binHeader, paddedBin]);
}

await mkdir(outputDir, { recursive: true });
const files = (await readdir(publicDir)).filter((file) => imageExtensions.has(extname(file).toLowerCase()));
for (const file of files) {
  const extension = extname(file).toLowerCase();
  const image = await readFile(new URL(file, publicDir));
  const outputName = `${basename(file, extension)}.glb`;
  await writeFile(new URL(outputName, outputDir), makeGlb(basename(file, extension), image, extension));
  console.log(`Created public/models/${outputName}`);
}

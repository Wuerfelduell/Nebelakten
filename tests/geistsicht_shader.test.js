import test from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import WebGLShader from 'phaser/src/renderer/webgl/WebGLShader.js';
import PostPipeline from 'phaser/src/gameobjects/components/PostPipeline.js';
import { WorldSceneSicht } from '../src/world/WorldSceneSicht.js';

test('Geistsicht gibt Shader beim Ausschalten und beim Abbau der aktiven Kamera frei', () => {
  const locations = new Set(), programme = new Set();
  const renderer = { gl: {}, deleteUniformLocation: (u) => locations.delete(u), deleteProgram: (p) => programme.delete(p) };
  const kamera = Object.assign(new EventEmitter(), { postPipelines: [] });
  const szene = { cameras: { main: kamera }, game: { renderer } };
  function effekt(namen) {
    const controller = { saturate() {}, brightness() {} };
    const program = {};
    programme.add(program);
    const uniforms = Object.fromEntries(namen.map((name) => {
      const location = {};
      locations.add(location);
      return [name, { location }];
    }));
    // Echter Shader-Abbau aus der installierten Phaser-Version, ohne WebGL-Kontext.
    const shader = Object.assign(Object.create(WebGLShader.prototype), { renderer, uniforms, program, attributes: [] });
    kamera.postPipelines.push({ shaders: [shader], destroy: () => shader.destroy() });
    return controller;
  }
  kamera.postFX = {
    clear: () => PostPipeline.resetPostPipeline.call(kamera, true),
    addColorMatrix: () => effekt(['uMainSampler']),
    addVignette: () => effekt(['uMainSampler', 'radius', 'strength', 'position']),
  };
  for (const ende of ['ausschalten', 'ausschalten', 'kamerazerstörung']) {
    WorldSceneSicht.prototype.setVisionFx.call(szene, true);
    assert.equal(locations.size, 5);
    kamera.postPipelineData = { aktiv: true };
    if (ende === 'ausschalten') WorldSceneSicht.prototype.setVisionFx.call(szene, false);
    else kamera.emit('cameradestroy', kamera);
    assert.equal(locations.size, 0);
    assert.equal(programme.size, 0);
    assert.equal(kamera.postPipelines.length, 0);
    assert.deepEqual(kamera.postPipelineData, {});
    assert.equal(kamera.listenerCount('cameradestroy'), 0);
  }
});

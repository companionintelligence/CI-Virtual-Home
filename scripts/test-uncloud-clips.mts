// @check-house node-test
// @check-house quick
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkVideo } from './build-uncloud-clips.mts';

function probe(seconds: number) {
  return {
    streams: [
      { codec_type: 'video', codec_name: 'h264', width: 540, height: 960, duration: seconds.toFixed(6),
        avg_frame_rate: '30/1', nb_frames: String(seconds * 30) },
      { codec_type: 'audio', codec_name: 'aac', sample_rate: '48000', channels: 2, duration: String(seconds + 0.01) },
    ],
    format: { duration: String(seconds + 0.01), size: '2200000' },
  };
}

for (const seconds of [12, 18]) {
  test(seconds + 's gallery copy preserves picture, sound and the decimal byte limit', () => {
    const input = probe(seconds);
    assert.equal(checkVideo(input), seconds);
    assert.equal(checkVideo(input, seconds), seconds);
    for (const [index, bad] of [
      [0, { nb_frames: String(seconds * 30 - 1) }], [0, { avg_frame_rate: '30000/1001' }],
      [0, { width: 1080 }], [0, { codec_name: 'hevc' }], [1, { duration: String(seconds - 0.05) }],
      [1, { sample_rate: '44100' }], [1, { channels: 1 }], [1, { codec_name: 'opus' }],
    ] as const) {
      const copy = probe(seconds);
      Object.assign(copy.streams[index], bad);
      assert.throws(() => checkVideo(copy, seconds));
    }
    input.format.size = '2200001';
    assert.throws(() => checkVideo(input, seconds));
  });
}

test('an extended cut cannot silently become a legacy copy', () => {
  assert.throws(() => checkVideo(probe(12), 18));
  assert.throws(() => checkVideo(probe(18), 12));
  assert.throws(() => checkVideo(probe(17)));
});

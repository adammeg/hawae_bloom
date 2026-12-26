-- "Secret Garden" catalogue v2 (reference schema v2, December 2026).
-- An object can belong to several decorative collections, can be part of the
-- starter garden, and can be seasonal (won only in its season).
ALTER TABLE garden_objects
  ADD COLUMN collections text[] NOT NULL DEFAULT '{}',
  ADD COLUMN starter boolean NOT NULL DEFAULT false,
  ADD COLUMN season text CHECK (season IN ('spring', 'summer', 'autumn', 'winter'));

-- The first catalogue is retired: no longer won, but nothing is deleted.
-- Gardens and inventories that own these objects keep them.
UPDATE garden_objects SET active = false WHERE slug IN (
  'young-olive',
  'daisy',
  'lavender',
  'blush-carnation',
  'garden-lantern',
  'poppy-seeds',
  'sunflower-seeds',
  'poppy',
  'sunflower',
  'jasmine',
  'stone-birdbath',
  'garden-bench',
  'damask-rose',
  'peony',
  'fig-tree',
  'butterfly',
  'rabbit',
  'wooden-bridge',
  'flower-arch',
  'bougainvillea',
  'lemon-tree',
  'songbird',
  'garden-pond',
  'gazebo',
  'zellige-fountain',
  'chamomile',
  'climbing-rose',
  'confidence-bench',
  'orange-blossom',
  'golden-lantern',
  'mint',
  'sage',
  'willow',
  'dawn-arch',
  'rosemary',
  'iris',
  'stone-path-bird',
  'ancient-olive'
);

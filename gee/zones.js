// Hadi: build the seagrass slow-down zones for the Marawah area in Google Earth Engine.
// Paste into https://code.earthengine.google.com and press Run.
// Data: Allen Coral Atlas benthic habitat map v2.0 (class 14 = seagrass), MODIS land/water mask,
// WDPA protected-area boundaries.

var box = ee.Geometry.Rectangle([52.55, 24.0, 53.85, 24.95]); // study area around the Marawah reserve

// 1. Seagrass pixels from the Allen Coral Atlas
var sg = ee.Image('ACA/reef_habitat/v2_0').select('benthic').eq(14).unmask(0).clip(box);

// How much seagrass is mapped in the study area (km2)
var seagrassKm2 = sg.selfMask().multiply(ee.Image.pixelArea()).reduceRegion({
  reducer: ee.Reducer.sum(), geometry: box, scale: 30, maxPixels: 1e11
});
print('Seagrass area (m2)', seagrassKm2);

// 2. Slow zones: resample to 60 m, widen by about 180 m so nearby beds join, turn into polygons
var zone = sg.reproject({crs: 'EPSG:32639', scale: 60})
  .focalMax({radius: 180, units: 'meters'}).selfMask();
var zones = zone.reduceToVectors({
  geometry: box, scale: 60, crs: 'EPSG:32639', geometryType: 'polygon',
  eightConnected: true, maxPixels: 1e10, bestEffort: true, tileScale: 4
}).map(function (f) {
  var g = f.geometry().simplify(70);
  return ee.Feature(g, {a: g.area(10).divide(1e6)}); // area in km2
}).filter(ee.Filter.gt('a', 0.2)); // drop patches under 0.2 km2
print('Number of zones', zones.size(), 'Zone area (km2)', zones.aggregate_sum('a'));

// 3. Land, for drawing the map (MODIS water mask, 250 m)
var land = ee.Image('MODIS/006/MOD44W/2015_01_01').select('water_mask').eq(0).selfMask().clip(box)
  .reduceToVectors({geometry: box, scale: 250, geometryType: 'polygon', eightConnected: true, maxPixels: 1e10, bestEffort: true})
  .map(function (f) { return ee.Feature(f.geometry().simplify(150), {}); });

// 4. Marawah Marine Biosphere Reserve boundary (WDPA)
var reserve = ee.FeatureCollection('WCMC/WDPA/current/polygons').filterBounds(box)
  .filter(ee.Filter.stringContains('NAME', 'مروح'))
  .map(function (f) { return ee.Feature(f.geometry().simplify(300).intersection(box, 100), {name: f.get('NAME'), wdpa: f.get('WDPAID')}); });

Map.centerObject(box, 9);
Map.addLayer(land, {color: 'efe4cc'}, 'Land');
Map.addLayer(zones, {color: '2e8b57'}, 'Slow zones');
Map.addLayer(sg.selfMask(), {palette: ['006633']}, 'Seagrass (Allen Coral Atlas)');
Map.addLayer(reserve.style({color: '0b4f6c', fillColor: '00000000'}), {}, 'Marawah reserve');

Export.table.toDrive({collection: zones, description: 'hadi_zones', fileFormat: 'GeoJSON'});

import React, { useEffect, useRef } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { THEMATIC_AREAS } from '@/lib/constants';

const colorMap = Object.fromEntries(THEMATIC_AREAS.map(t => [t.id, t.color]));

function buildFeatures(items) {
  return {
    type: 'FeatureCollection',
    features: items.map(p => ({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: [p.longitude, p.latitude] },
      properties: { id: p.id, color: colorMap[p.thematic_area] || '#888888' },
    })),
  };
}

export default function Map3DSatellite({ items, selectedProject, onSelectProject }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const sourceRef = useRef(null);
  const itemsRef = useRef(items);
  const selectedRef = useRef(selectedProject);
  const onSelectRef = useRef(onSelectProject);

  itemsRef.current = items;
  selectedRef.current = selectedProject;
  onSelectRef.current = onSelectProject;

  // Init map once
  useEffect(() => {
    const map = new maplibregl.Map({
      container: containerRef.current,
      zoom: 7.2,
      center: [75.0, 35.6],
      pitch: 58,
      bearing: -18,
      maxZoom: 18,
      attributionControl: true,
    });
    mapRef.current = map;

    map.on('load', () => {
      // Satellite imagery (Esri World Imagery — free, no key)
      map.addSource('sat', {
        type: 'raster',
        tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],
        tileSize: 256,
        maxzoom: 18,
        attribution: 'Esri World Imagery',
      });
      map.addLayer({ id: 'sat', type: 'raster', source: 'sat' });

      // Terrain elevation (AWS Terrarium DEM — free, no key)
      map.addSource('terrain', {
        type: 'raster-dem',
        tiles: ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],
        encoding: 'terrarium',
        tileSize: 256,
        maxzoom: 15,
      });
      map.setTerrain({ source: 'terrain', exaggeration: 1.5 });

      // Project markers
      map.addSource('projects', { type: 'geojson', data: buildFeatures(itemsRef.current) });
      sourceRef.current = map.getSource('projects');

      map.addLayer({
        id: 'project-markers',
        type: 'circle',
        source: 'projects',
        paint: {
          'circle-radius': ['interpolate', ['linear'], ['zoom'], 6, 3.5, 12, 6, 16, 10],
          'circle-color': ['get', 'color'],
          'circle-stroke-color': '#ffffff',
          'circle-stroke-width': 1.5,
          'circle-opacity': 0.95,
        },
      });

      map.addLayer({
        id: 'project-selected',
        type: 'circle',
        source: 'projects',
        filter: ['==', ['get', 'id'], selectedRef.current?.id || '__none__'],
        paint: {
          'circle-radius': 16,
          'circle-color': '#C9A24B',
          'circle-stroke-color': '#ffffff',
          'circle-stroke-width': 2.5,
          'circle-opacity': 0.4,
        },
      });

      map.on('click', 'project-markers', (e) => {
        const f = e.features[0];
        const p = itemsRef.current.find(x => x.id === f.properties.id);
        if (p) onSelectRef.current(p);
      });
      map.on('mouseenter', 'project-markers', () => { map.getCanvas().style.cursor = 'pointer'; });
      map.on('mouseleave', 'project-markers', () => { map.getCanvas().style.cursor = ''; });
    });

    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true, showZoom: true, showCompass: true }), 'top-right');

    return () => {
      map.remove();
      mapRef.current = null;
      sourceRef.current = null;
    };
  }, []);

  // Update markers when filtered items change
  useEffect(() => {
    if (sourceRef.current) sourceRef.current.setData(buildFeatures(items));
  }, [items]);

  // Update selected highlight + fly to it
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.getLayer('project-selected')) return;
    map.setFilter('project-selected', ['==', ['get', 'id'], selectedProject?.id || '__none__']);
    if (selectedProject) {
      map.flyTo({
        center: [selectedProject.longitude, selectedProject.latitude],
        zoom: Math.max(map.getZoom(), 13),
        pitch: 62,
        duration: 1500,
      });
    }
  }, [selectedProject]);

  return (
    <div className="relative w-full h-full">
      <div ref={containerRef} className="w-full h-full" />
      <div className="absolute bottom-3 left-3 z-[1000] bg-black/45 text-white/85 text-[10px] px-2.5 py-1.5 rounded-lg backdrop-blur pointer-events-none">
        Drag to pan · Right-drag / Ctrl-drag to tilt &amp; rotate · Scroll to zoom
      </div>
    </div>
  );
}
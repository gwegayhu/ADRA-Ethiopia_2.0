import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { RegionData, Language } from '../types';
import { getLocalizedRegion } from '../data/adraData';
import { UI_COPY } from '../data/uiCopy';
import {
  Users,
  Building2,
  Layers,
  Compass,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  MapPin,
  Check,
  Sparkles,
  BarChart3
} from 'lucide-react';

interface ActualGISMapProps {
  regions: RegionData[];
  selectedRegionId: string;
  onSelectRegion: (regionId: string) => void;
  currentLang: Language;
}

const formatMarkerRegionName = (fullName: string, lang: Language): string => {
  if (lang === 'am') return fullName.replace(/^የ/, '').replace(/ ክልል$/, '');
  if (lang === 'om') return fullName.replace(/^Naannoo /, '');
  if (lang === 'ti') return fullName.replace(/^ክልል /, '');
  return fullName.replace(/ Region$/, '');
};

export const ActualGISMap: React.FC<ActualGISMapProps> = ({
  regions,
  selectedRegionId,
  onSelectRegion,
  currentLang
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const layersGroupRef = useRef<L.LayerGroup | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);

  const GIS_API_KEY = (import.meta.env.VITE_GIS_MAP_API_KEY || import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '').trim();

  const [hoveredRegion, setHoveredRegion] = useState<RegionData | null>(null);

  const [basemapType, setBasemapType] = useState<'satellite' | 'terrain' | 'carto' | 'osm'>(
    GIS_API_KEY ? 'satellite' : 'carto'
  );
  const [showLayerMenu, setShowLayerMenu] = useState(false);

  const g = UI_COPY[currentLang].gisMap;

  const activeRegion = hoveredRegion || regions.find((r) => r.id === selectedRegionId) || regions[0];
  const locActiveRegion = getLocalizedRegion(activeRegion, currentLang);

  const ongoingPct =
    activeRegion.activeProjectsCount > 0
      ? Math.round((activeRegion.ongoingProjectsCount / activeRegion.activeProjectsCount) * 100)
      : 0;

  const getTileConfig = (type: 'satellite' | 'terrain' | 'carto' | 'osm') => {
    if (type === 'satellite') {
      const url = GIS_API_KEY
        ? `https://mt{s}.google.com/vt/lyrs=y&x={x}&y={y}&z={z}&key=${GIS_API_KEY}`
        : 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
      return {
        url,
        options: {
          maxZoom: 20,
          subdomains: GIS_API_KEY ? ['0', '1', '2', '3'] : ['a', 'b', 'c']
        }
      };
    }

    if (type === 'terrain') {
      const url = GIS_API_KEY
        ? `https://mt{s}.google.com/vt/lyrs=p&x={x}&y={y}&z={z}&key=${GIS_API_KEY}`
        : 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png';
      return {
        url,
        options: {
          maxZoom: 18,
          subdomains: GIS_API_KEY ? ['0', '1', '2', '3'] : ['a', 'b', 'c']
        }
      };
    }

    if (type === 'osm') {
      return {
        url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
        options: {
          maxZoom: 18,
          subdomains: 'abc'
        }
      };
    }

    return {
      url: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
      options: {
        maxZoom: 19,
        subdomains: 'abcd'
      }
    };
  };

  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    const ethiopiaCenter: [number, number] = [9.145, 40.489];
    const map = L.map(mapContainerRef.current, {
      center: ethiopiaCenter,
      zoom: 6,
      minZoom: 5,
      maxZoom: 18,
      zoomControl: false,
      scrollWheelZoom: true,
      attributionControl: false
    });

    const config = getTileConfig(basemapType);
    const tileLayer = L.tileLayer(config.url, config.options).addTo(map);

    tileLayer.on('tileerror', () => {
      if (basemapType !== 'carto') {
        setBasemapType('carto');
      }
    });

    tileLayerRef.current = tileLayer;

    const layersGroup = L.layerGroup().addTo(map);
    layersGroupRef.current = layersGroup;
    mapInstanceRef.current = map;

    const ethiopiaBounds = L.latLngBounds([3.4, 33.0], [14.9, 48.0]);
    map.fitBounds(ethiopiaBounds, { padding: [30, 30] });

    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 250);

    const handleResize = () => {
      map.invalidateSize();
    };
    window.addEventListener('resize', handleResize);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', handleResize);
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    const config = getTileConfig(basemapType);
    const newTileLayer = L.tileLayer(config.url, config.options).addTo(map);

    newTileLayer.on('tileerror', () => {
      if (basemapType === 'satellite') {
        const fallback = L.tileLayer(
          'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
          { maxZoom: 18 }
        ).addTo(map);
        tileLayerRef.current = fallback;
        fallback.bringToBack();
      }
    });

    tileLayerRef.current = newTileLayer;
    newTileLayer.bringToBack();
  }, [basemapType]);

  const focusRegionOnMap = (region: RegionData) => {
    onSelectRegion(region.id);
    setHoveredRegion(null);
    if (mapInstanceRef.current) {
      const targetZoom = Math.min(Math.max(region.zoomLevel, 6.2), 7.8);
      mapInstanceRef.current.flyTo(region.gisCoordinates, targetZoom, {
        duration: 0.85,
        easeLinearity: 0.25
      });
    }
  };

  useEffect(() => {
    if (!mapInstanceRef.current || !layersGroupRef.current) return;
    const layersGroup = layersGroupRef.current;
    layersGroup.clearLayers();

    // Render regional boundaries first so markers sit cleanly on top
    regions.forEach((region) => {
      const isHighlighted = region.id === activeRegion.id;
      const isSelected = region.id === selectedRegionId;

      if (region.boundary && region.boundary.length >= 3) {
        const polygon = L.polygon(region.boundary, {
          color: isHighlighted ? '#f59e0b' : '#10b981',
          weight: isHighlighted ? 2.5 : 1.2,
          opacity: isHighlighted ? 0.9 : 0.45,
          fillColor: isHighlighted ? '#f59e0b' : '#006643',
          fillOpacity: isHighlighted ? (isSelected ? 0.18 : 0.14) : 0.05,
          dashArray: isHighlighted ? undefined : '4 4'
        });

        polygon.on('mouseover', () => {
          setHoveredRegion(region);
        });

        polygon.on('mouseout', () => {
          setHoveredRegion(null);
        });

        polygon.on('click', () => {
          focusRegionOnMap(region);
        });

        polygon.addTo(layersGroup);
      }
    });

    // Render 7 Regional Hub Markers
    regions.forEach((region) => {
      const isSelected = region.id === activeRegion.id;
      const locR = getLocalizedRegion(region, currentLang);
      const displayName = formatMarkerRegionName(locR.name, currentLang);

      const pointHtml = `
        <div class="smart-point-marker relative group cursor-pointer flex items-center justify-center -translate-x-1/2 -translate-y-1/2 select-none">
          <span class="absolute w-9 h-9 rounded-full ${
            isSelected
              ? 'bg-amber-400/45 animate-ping'
              : 'bg-emerald-400/0 group-hover:bg-amber-400/30 group-hover:animate-ping'
          } pointer-events-none transition-all duration-300"></span>

          <div class="relative w-6 h-6 rounded-full flex items-center justify-center shadow-lg transition-all duration-200 ${
            isSelected
              ? 'bg-[#f59e0b] scale-120 ring-4 ring-amber-300/60 z-30'
              : 'bg-[#006643] group-hover:scale-120 group-hover:bg-[#f59e0b] ring-2 ring-white z-10'
          }">
            <span class="w-2 h-2 rounded-full ${isSelected ? 'bg-stone-950' : 'bg-white group-hover:bg-stone-950'}"></span>
          </div>

          <div class="absolute left-7 pointer-events-none whitespace-nowrap px-2.5 py-1 rounded-md text-[11px] font-bold tracking-tight shadow-md border transition-all duration-200 flex items-center gap-1.5 ${
            isSelected
              ? 'bg-[#073826] text-amber-300 border-[#f59e0b] scale-105 z-30'
              : 'bg-white/95 text-stone-900 border-stone-200/90 group-hover:bg-[#073826] group-hover:text-amber-300 group-hover:border-[#f59e0b] group-hover:scale-105 z-10'
          }">
            <span>${displayName}</span>
            <span class="px-1.5 py-0.2 rounded text-[10px] font-mono ${
              isSelected
                ? 'bg-[#f59e0b] text-stone-950 font-black'
                : 'bg-emerald-100 text-[#006643] group-hover:bg-[#f59e0b] group-hover:text-stone-950'
            }">${region.activeProjectsCount}</span>
          </div>
        </div>
      `;

      const customIcon = L.divIcon({
        html: pointHtml,
        className: 'leaflet-smart-point-icon',
        iconSize: [24, 24],
        iconAnchor: [12, 12]
      });

      const marker = L.marker(region.gisCoordinates, { icon: customIcon });

      marker.on('mouseover', () => {
        setHoveredRegion(region);
      });

      marker.on('mouseout', () => {
        setHoveredRegion(null);
      });

      marker.on('click', () => {
        focusRegionOnMap(region);
      });

      marker.addTo(layersGroup);
    });
  }, [regions, selectedRegionId, activeRegion.id, currentLang]);

  const handleResetView = () => {
    if (!mapInstanceRef.current) return;
    const ethiopiaBounds = L.latLngBounds([3.4, 33.0], [14.9, 48.0]);
    mapInstanceRef.current.fitBounds(ethiopiaBounds, { padding: [30, 30] });
  };

  const handleZoomIn = () => {
    if (mapInstanceRef.current) mapInstanceRef.current.zoomIn();
  };

  const handleZoomOut = () => {
    if (mapInstanceRef.current) mapInstanceRef.current.zoomOut();
  };

  const layerOptions: { id: 'satellite' | 'terrain' | 'carto' | 'osm'; label: string; sub: string }[] = [
    { id: 'satellite', label: g.layers.satellite.label, sub: g.layers.satellite.sub },
    { id: 'terrain', label: g.layers.terrain.label, sub: g.layers.terrain.sub },
    { id: 'carto', label: g.layers.carto.label, sub: g.layers.carto.sub },
    { id: 'osm', label: g.layers.osm.label, sub: g.layers.osm.sub }
  ];

  return (
    <div className="relative w-full rounded-2xl overflow-hidden border border-emerald-900/40 bg-stone-900 shadow-2xl">

      {/* Top HUD Operations Bar */}
      <div className="bg-[#073826] text-white px-4 py-3 border-b border-emerald-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="w-2.5 h-2.5 rounded-full bg-[#f59e0b] animate-pulse"></div>
          <span className="font-bold tracking-wider uppercase text-amber-400 font-sans">
            {g.hudTitle}
          </span>
          <span className="text-emerald-300/80 hidden sm:inline">|</span>

          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-stone-950/60 border border-emerald-700/60 text-[11px] font-bold text-emerald-200">
            <Compass className="w-3 h-3 text-[#f59e0b]" />
            <span>{g.modeRegions}</span>
          </span>
        </div>

        {/* Aggregated National Operational Numbers */}
        <div className="flex items-center gap-4 sm:gap-6 text-[11px] font-mono">
          <div className="flex items-center gap-1.5" title={g.totalProjectsCount}>
            <Building2 className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-white font-bold">{g.totalProjectsCount}</span>
            <span className="text-stone-300 hidden md:inline text-[10px]">{g.activeDoneRatio}</span>
          </div>

          <div className="flex items-center gap-1.5" title={g.beneficiariesShort}>
            <Users className="w-3.5 h-3.5 text-emerald-300" />
            <span className="text-white font-bold">345,000+</span>
            <span className="text-stone-300 hidden md:inline text-[10px]">{g.beneficiariesShort}</span>
          </div>

          <div className="flex items-center gap-1.5" title={g.regionsShort}>
            <MapPin className="w-3.5 h-3.5 text-rose-400" />
            <span className="text-white font-bold">{g.regionsCountLabel}</span>
            <span className="text-stone-300 hidden md:inline text-[10px]">{g.regionsShort}</span>
          </div>
        </div>
      </div>

      {/* Main Workspace: Left Regional Summary Panel + Right GIS Map */}
      <div className="flex flex-col lg:flex-row min-h-[600px] sm:min-h-[640px] bg-stone-900">

        {/* DEDICATED LEFT-SIDE REGIONAL HUB & SUMMARY PANEL */}
        <div className="w-full lg:w-[420px] xl:w-[460px] shrink-0 bg-[#072418] text-white flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-emerald-900/70 p-5 sm:p-6 overflow-y-auto">

          <div className="space-y-4">

            <div className="flex items-center justify-between gap-2 pb-3 border-b border-emerald-900/80">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold border border-emerald-500/30">
                <MapPin className="w-3.5 h-3.5" />
                <span>{g.regionalHubBadge}</span>
              </span>

              <div className="text-[11px] font-mono text-emerald-400/90 bg-emerald-950/80 px-2 py-0.5 rounded-md border border-emerald-800/60">
                {activeRegion.gisCoordinates[0].toFixed(2)}°N, {activeRegion.gisCoordinates[1].toFixed(2)}°E
              </div>
            </div>

            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{locActiveRegion.fieldHub}</span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-bold font-editorial text-white tracking-tight mt-1">
                {locActiveRegion.name}
              </h3>
              <div className="text-xs text-stone-300 flex items-center gap-2 mt-1">
                <span>{g.capitalLabel} <strong className="text-white font-medium">{locActiveRegion.capital}</strong></span>
              </div>
            </div>

            {/* 4-Card Regional Grid */}
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <div className="bg-white/10 border border-white/20 rounded-xl p-3">
                <div className="text-stone-300 text-xs font-semibold">{g.statBeneficiaries}</div>
                <div className="text-lg font-bold font-mono text-white mt-1">{locActiveRegion.beneficiaries}</div>
              </div>

              <div className="bg-white/10 border border-white/20 rounded-xl p-3">
                <div className="text-stone-300 text-xs font-semibold">{g.statProjects}</div>
                <div className="text-lg font-bold font-mono text-amber-300 mt-1">{activeRegion.activeProjectsCount}</div>
                <div className="text-[10px] text-stone-300 font-sans mt-0.5">
                  {activeRegion.ongoingProjectsCount} {g.ongoingLabel} · {activeRegion.completedProjectsCount} {g.completedLabel}
                </div>
              </div>

              <div className="bg-white/10 border border-white/20 rounded-xl p-3">
                <div className="text-stone-300 text-xs font-semibold">{g.statSolarWells}</div>
                <div className="text-lg font-bold font-mono text-sky-300 mt-1">{activeRegion.solarWellsCount}</div>
              </div>

              <div className="bg-white/10 border border-white/20 rounded-xl p-3">
                <div className="text-stone-300 text-xs font-semibold">{g.statWoredas}</div>
                <div className="text-lg font-bold font-mono text-rose-300 mt-1">{activeRegion.woredasCount}</div>
              </div>
            </div>

            {/* Regional Project Summary Block */}
            <div className="p-3.5 rounded-xl bg-emerald-950/80 border border-emerald-800/80 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="text-[11px] font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                  <BarChart3 className="w-3.5 h-3.5 text-amber-400" />
                  <span>{g.regionalProjectSummaryLabel}</span>
                </div>
                <div className="flex items-center gap-1.5 text-[10px] font-mono">
                  <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    {activeRegion.ongoingProjectsCount} {g.ongoingLabel}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-stone-500/20 text-stone-300 border border-stone-500/30">
                    {activeRegion.completedProjectsCount} {g.completedLabel}
                  </span>
                </div>
              </div>

              {/* Proportional Status Bar */}
              <div className="w-full h-1.5 rounded-full bg-stone-700/80 overflow-hidden">
                <div
                  className="h-full bg-emerald-400 transition-all duration-300"
                  style={{ width: `${ongoingPct}%` }}
                />
              </div>

              <p className="text-xs text-stone-200 leading-relaxed font-sans">
                {locActiveRegion.projectSummary}
              </p>

              {/* Active Sectors in Region */}
              <div className="pt-1 space-y-1.5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                  {g.sectorsCoveredLabel}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {locActiveRegion.projectSectors.map((sector, idx) => (
                    <span
                      key={idx}
                      className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-white/10 border border-white/15 text-stone-100"
                    >
                      {sector}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Quick Region Selector */}
            <div className="pt-2 border-t border-emerald-900/80">
              <div className="flex items-center justify-between text-[11px] text-stone-400 mb-2">
                <span className="font-bold uppercase tracking-wider">{g.quickRegionSelectorLabel}</span>
                <span className="text-emerald-400 font-mono">{g.sevenHubsLabel}</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-1.5">
                {regions.map((region) => {
                  const isCur = region.id === activeRegion.id;
                  const locR = getLocalizedRegion(region, currentLang);
                  const shortName = formatMarkerRegionName(locR.name, currentLang);
                  return (
                    <button
                      key={region.id}
                      type="button"
                      onClick={() => focusRegionOnMap(region)}
                      onMouseEnter={() => setHoveredRegion(region)}
                      onMouseLeave={() => setHoveredRegion(null)}
                      className={`py-1.5 px-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-between gap-1.5 border ${
                        isCur
                          ? 'bg-[#f59e0b] text-stone-950 border-amber-300 shadow-md'
                          : 'bg-white/10 hover:bg-white/20 text-stone-200 border-white/10 hover:border-amber-400/50'
                      }`}
                      title={locR.name}
                    >
                      <span className="truncate font-sans">{shortName}</span>
                      <span className={`font-mono text-[10px] px-1.5 py-0.5 rounded ${
                        isCur ? 'bg-stone-950/15 text-stone-950' : 'bg-white/10 text-amber-300'
                      }`}>
                        {region.activeProjectsCount}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

          </div>

          {/* Footer Navigation Strip */}
          <div className="pt-4 mt-4 border-t border-emerald-900/80">
            <div className="flex items-center justify-between gap-2 text-[11px] text-stone-400">
              <span>{g.zoomPrompt}</span>
              <button
                type="button"
                onClick={handleResetView}
                className="text-amber-400 hover:text-amber-300 font-bold underline cursor-pointer shrink-0"
              >
                {g.resetViewBtn}
              </button>
            </div>
          </div>

        </div>

        {/* RIGHT SIDE: REGION-LEVEL GIS MAP CANVAS */}
        <div className="flex-1 relative h-[520px] sm:h-[600px] lg:h-auto min-h-[500px] bg-stone-100">
          <div ref={mapContainerRef} className="w-full h-full z-0" />

          {/* Floating Top-Right: Navigation & Basemap Switcher */}
          <div className="absolute top-3 right-3 z-10 flex flex-col gap-2">

            {/* Zoom Controls */}
            <div className="bg-white/95 backdrop-blur-md rounded-xl shadow-md border border-stone-200 overflow-hidden flex flex-col">
              <button
                type="button"
                onClick={handleZoomIn}
                className="w-11 h-11 flex items-center justify-center hover:bg-stone-100 text-stone-700 transition-colors border-b border-stone-200 cursor-pointer"
                title={g.zoomInAria}
                aria-label={g.zoomInAria}
              >
                <ZoomIn className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={handleZoomOut}
                className="w-11 h-11 flex items-center justify-center hover:bg-stone-100 text-stone-700 transition-colors cursor-pointer"
                title={g.zoomOutAria}
                aria-label={g.zoomOutAria}
              >
                <ZoomOut className="w-5 h-5" />
              </button>
            </div>

            {/* Reset View Button */}
            <button
              type="button"
              onClick={handleResetView}
              className="w-11 h-11 flex items-center justify-center bg-white/95 backdrop-blur-md rounded-xl shadow-md border border-stone-200 hover:bg-stone-100 text-stone-700 transition-colors cursor-pointer"
              title={g.resetMapAria}
              aria-label={g.resetMapAria}
            >
              <RotateCcw className="w-5 h-5" />
            </button>

            {/* Basemap Switcher Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowLayerMenu(!showLayerMenu)}
                className={`w-11 h-11 flex items-center justify-center backdrop-blur-md rounded-xl shadow-md border transition-all cursor-pointer ${
                  showLayerMenu
                    ? 'bg-[#006643] text-white border-[#006643]'
                    : 'bg-white/95 text-stone-700 border-stone-200 hover:bg-stone-100'
                }`}
                title={g.layersMenuAria}
                aria-label={g.layersMenuAria}
              >
                <Layers className="w-5 h-5" />
              </button>

              {showLayerMenu && (
                <div className="absolute right-0 top-12 bg-white/95 backdrop-blur-md rounded-xl shadow-xl border border-stone-200 p-2 min-w-[220px] z-30 space-y-1 text-xs">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-stone-400 px-2 py-1">
                    {g.layersMenuTitle}
                  </div>
                  {layerOptions.map((layer) => (
                    <button
                      key={layer.id}
                      type="button"
                      onClick={() => {
                        setBasemapType(layer.id);
                        setShowLayerMenu(false);
                      }}
                      className={`w-full text-left px-2.5 py-2 rounded-lg transition-colors flex items-center justify-between cursor-pointer ${
                        basemapType === layer.id
                          ? 'bg-[#006643] text-white font-semibold'
                          : 'hover:bg-stone-100 text-stone-800'
                      }`}
                    >
                      <div>
                        <div className="text-[11px] leading-tight font-medium">{layer.label}</div>
                        <div className={`text-[10px] ${basemapType === layer.id ? 'text-emerald-200' : 'text-stone-400'}`}>
                          {layer.sub}
                        </div>
                      </div>
                      {basemapType === layer.id && <Check className="w-4 h-4 shrink-0" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

          </div>

          {/* Floating Bottom-Right: Regional Map Legend */}
          <div className="absolute bottom-3 right-3 z-10 bg-white/95 backdrop-blur-md px-3.5 py-2.5 rounded-xl shadow-md border border-stone-200 text-xs space-y-1.5 max-w-[230px]">
            <div className="font-bold text-stone-900 flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-[#006643]" />
              <span>{g.guideTitle}</span>
            </div>
            <div className="space-y-1 text-[11px] text-stone-600">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#f59e0b] shrink-0"></span>
                <span className="font-medium text-stone-900">{g.activeHubLegend}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#006643] shrink-0"></span>
                <span>{g.baseLegend}</span>
              </div>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};

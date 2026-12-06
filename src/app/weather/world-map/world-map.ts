import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import * as L from 'leaflet';
import {
  clampLatitude,
  formatCoordinates,
  formatLocationName,
  MapCoordinates,
  normalizeLongitude,
  roundCoordinate,
  WeatherLocation,
} from '../../models/weather';

const WORLD_DEFAULT_CENTER: L.LatLngTuple = [20, 0];
const WORLD_DEFAULT_ZOOM = 2;

@Component({
  selector: 'app-world-map',
  styleUrl: './world-map.css',
  templateUrl: './world-map.html',
})
export class WorldMap {
  private readonly destroyRef = inject(DestroyRef);

  readonly selectedLocation = input.required<WeatherLocation>();
  readonly presetLocations = input<readonly WeatherLocation[]>([]);

  readonly pingCoordinates = output<MapCoordinates>();
  readonly selectPreset = output<string>();

  private readonly mapCanvas = viewChild.required<ElementRef<HTMLDivElement>>('mapCanvas');

  protected readonly hoveredCoordinates = signal<MapCoordinates | null>(null);
  protected readonly formattedHoverCoordinates = computed(() => {
    const coords = this.hoveredCoordinates();
    return coords ? formatCoordinates(coords.latitude, coords.longitude) : null;
  });

  private map: L.Map | null = null;
  private activeMarker: L.Marker | null = null;
  private presetLayer: L.LayerGroup | null = null;
  private lastLocalPing: MapCoordinates | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private initFrameId: number | null = null;

  constructor() {
    afterNextRender(() => {
      this.initMap();
    });

    effect(() => {
      const location = this.selectedLocation();
      this.syncSelectedLocation(location);
    });

    effect(() => {
      const presets = this.presetLocations();
      this.syncPresetMarkers(presets);
    });

    this.destroyRef.onDestroy(() => {
      this.destroyMap();
    });
  }

  protected zoomIn(): void {
    this.map?.zoomIn();
  }

  protected zoomOut(): void {
    this.map?.zoomOut();
  }

  protected resetWorldView(): void {
    if (!this.map) {
      return;
    }
    this.map.setView(WORLD_DEFAULT_CENTER, WORLD_DEFAULT_ZOOM, {
      animate: !this.prefersReducedMotion(),
    });
  }

  private initMap(): void {
    const container = this.mapCanvas().nativeElement;
    const initial = this.selectedLocation();

    const map = L.map(container, {
      center: [initial.latitude, initial.longitude],
      zoom: 3,
      minZoom: 2,
      maxZoom: 14,
      zoomControl: false,
      scrollWheelZoom: true,
      worldCopyJump: true,
      maxBounds: [
        [-85, -180],
        [85, 180],
      ],
      maxBoundsViscosity: 0.7,
      attributionControl: true,
    });

    map.attributionControl.setPrefix(false);

    L.tileLayer(
      'https://basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png?key=cb1_5lx4_1_2486ac8c3762c51f77e74757',
      {
        maxZoom: 19,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions" target="_blank" rel="noopener noreferrer">CARTO</a>',
      },
    ).addTo(map);

    this.presetLayer = L.layerGroup().addTo(map);
    this.activeMarker = L.marker([initial.latitude, initial.longitude], {
      icon: this.createPingIcon(),
      interactive: false,
      keyboard: false,
    }).addTo(map);

    map.on('click', (event: L.LeafletMouseEvent) => {
      const coords = this.normalizeEventCoordinates(event.latlng);
      this.lastLocalPing = coords;
      this.updateActiveMarker(coords.latitude, coords.longitude);
      this.pingCoordinates.emit(coords);
    });

    map.on('mousemove', (event: L.LeafletMouseEvent) => {
      this.hoveredCoordinates.set(this.normalizeEventCoordinates(event.latlng));
    });

    map.on('mouseout', () => {
      this.hoveredCoordinates.set(null);
    });

    this.map = map;
    this.syncPresetMarkers(this.presetLocations());

    if (typeof requestAnimationFrame === 'function') {
      this.initFrameId = requestAnimationFrame(() => {
        this.initFrameId = null;
        this.map?.invalidateSize({ animate: false });
      });
    }

    if (typeof ResizeObserver === 'function') {
      this.resizeObserver = new ResizeObserver(() => {
        this.map?.invalidateSize({ animate: false });
      });
      this.resizeObserver.observe(container);
    }
  }

  private syncSelectedLocation(location: WeatherLocation): void {
    if (!this.map) {
      return;
    }

    this.updateActiveMarker(location.latitude, location.longitude);

    const localPing = this.lastLocalPing;
    if (
      localPing &&
      localPing.latitude === roundCoordinate(location.latitude) &&
      localPing.longitude === roundCoordinate(location.longitude)
    ) {
      this.lastLocalPing = null;
      return;
    }

    this.lastLocalPing = null;
    const targetZoom = Math.max(this.map.getZoom(), 5);
    if (this.prefersReducedMotion()) {
      this.map.setView([location.latitude, location.longitude], targetZoom, { animate: false });
    } else {
      this.map.flyTo([location.latitude, location.longitude], targetZoom, { duration: 0.75 });
    }
  }

  private syncPresetMarkers(presets: readonly WeatherLocation[]): void {
    if (!this.presetLayer) {
      return;
    }

    this.presetLayer.clearLayers();
    for (const loc of presets) {
      const marker = L.circleMarker([loc.latitude, loc.longitude], {
        radius: 5,
        color: '#056f36',
        weight: 2,
        fillColor: '#ffffff',
        fillOpacity: 0.95,
      });

      marker.bindTooltip(formatLocationName(loc), { direction: 'top', offset: [0, -4] });
      marker.on('click', (event: L.LeafletMouseEvent) => {
        L.DomEvent.stopPropagation(event);
        this.selectPreset.emit(loc.id);
      });
      marker.addTo(this.presetLayer);
    }
  }

  private updateActiveMarker(latitude: number, longitude: number): void {
    if (!this.activeMarker) {
      return;
    }
    this.activeMarker.setLatLng([latitude, longitude]);
    // Re-applying the icon restarts the CSS pulse animation on each new ping
    this.activeMarker.setIcon(this.createPingIcon());
  }

  private createPingIcon(): L.DivIcon {
    return L.divIcon({
      className: 'wx-map-ping-icon',
      html: '<span class="wx-map-ping-ring"></span><span class="wx-map-ping-dot"></span>',
      iconSize: [24, 24],
      iconAnchor: [12, 12],
    });
  }

  private normalizeEventCoordinates(latlng: L.LatLng): MapCoordinates {
    return {
      latitude: roundCoordinate(clampLatitude(latlng.lat)),
      longitude: roundCoordinate(normalizeLongitude(latlng.lng)),
    };
  }

  private prefersReducedMotion(): boolean {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false;
    }
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  private destroyMap(): void {
    if (this.initFrameId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(this.initFrameId);
      this.initFrameId = null;
    }
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
    if (this.map) {
      this.map.remove();
      this.map = null;
    }
    this.activeMarker = null;
    this.presetLayer = null;
  }
}

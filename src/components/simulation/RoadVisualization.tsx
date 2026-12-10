import { useEffect, useMemo, useRef, useState } from 'react';
import type { WheelEvent } from 'react';
import Konva from 'konva';

import {
  Circle,
  Group,
  Layer,
  Line,
  Rect,
  Stage,
  Text,
} from 'react-konva';

import type {
  SimulationSnapshot,
  ZoneConfig,
  ZoneLightLevel,
  LuxOutput,
} from '../../backend/types';

interface RoadVisualizationProps {
  snapshot: SimulationSnapshot;
}

interface Point {
  x: number;
  y: number;
  lampX: number;
  lampY: number;
  rotation: number;
}

interface SceneSize {
  width: number;
  height: number;
}

interface ThemePalette {
  bg: string;
  surface: string;
  surfaceElevated: string;
  surfaceHover: string;
  surfaceInset: string;
  border: string;
  borderSubtle: string;
  borderStrong: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  textInverse: string;
  primary: string;
  primaryHover: string;
  primaryActive: string;
  primarySubtle: string;
  primaryMuted: string;
  success: string;
  warning: string;
  danger: string;
  info: string;
}

const DARK_FALLBACK: ThemePalette = {
  bg: '#101010',
  surface: '#181810',
  surfaceElevated: '#202018',
  surfaceHover: '#282820',
  surfaceInset: '#080808',
  border: '#403818',
  borderSubtle: '#302818',
  borderStrong: '#66521C',
  text: '#F5F0DC',
  textSecondary: '#B8B19A',
  textMuted: '#827C69',
  textInverse: '#181810',
  primary: '#F8D048',
  primaryHover: '#FFE078',
  primaryActive: '#E5B928',
  primarySubtle: '#302710',
  primaryMuted: '#66521C',
  success: '#A8C78A',
  warning: '#F8D048',
  danger: '#D97868',
  info: '#8BAFC8',
};

const LIGHT_FALLBACK: ThemePalette = {
  bg: '#F8F8F0',
  surface: '#FFFFFF',
  surfaceElevated: '#F0F0E8',
  surfaceHover: '#E8E4D8',
  surfaceInset: '#F0F0E8',
  border: '#E0DED0',
  borderSubtle: '#ECEAE0',
  borderStrong: '#D4CBAA',
  text: '#242018',
  textSecondary: '#777263',
  textMuted: '#999486',
  textInverse: '#FFFFFF',
  primary: '#F8D048',
  primaryHover: '#EAC13A',
  primaryActive: '#D5A920',
  primarySubtle: '#FFF5C9',
  primaryMuted: '#E9D58B',
  success: '#547A3C',
  warning: '#A77A12',
  danger: '#B94F43',
  info: '#477B9C',
};

function readCssVar(styles: CSSStyleDeclaration, name: string, fallback: string): string {
  const value = styles.getPropertyValue(name).trim();
  return value || fallback;
}

function getThemePalette(): ThemePalette {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return DARK_FALLBACK;
  }

  const root = document.documentElement;
  const isLight = root.getAttribute('data-theme') === 'light';
  const fallback = isLight ? LIGHT_FALLBACK : DARK_FALLBACK;
  const styles = getComputedStyle(root);

  return {
    bg: readCssVar(styles, '--color-bg', fallback.bg),
    surface: readCssVar(styles, '--color-surface', fallback.surface),
    surfaceElevated: readCssVar(styles, '--color-surface-elevated', fallback.surfaceElevated),
    surfaceHover: readCssVar(styles, '--color-surface-hover', fallback.surfaceHover),
    surfaceInset: readCssVar(styles, '--color-surface-inset', fallback.surfaceInset),
    border: readCssVar(styles, '--color-border', fallback.border),
    borderSubtle: readCssVar(styles, '--color-border-subtle', fallback.borderSubtle),
    borderStrong: readCssVar(styles, '--color-border-strong', fallback.borderStrong),
    text: readCssVar(styles, '--color-text', fallback.text),
    textSecondary: readCssVar(styles, '--color-text-secondary', fallback.textSecondary),
    textMuted: readCssVar(styles, '--color-text-muted', fallback.textMuted),
    textInverse: readCssVar(styles, '--color-text-inverse', fallback.textInverse),
    primary: readCssVar(styles, '--color-primary', fallback.primary),
    primaryHover: readCssVar(styles, '--color-primary-hover', fallback.primaryHover),
    primaryActive: readCssVar(styles, '--color-primary-active', fallback.primaryActive),
    primarySubtle: readCssVar(styles, '--color-primary-subtle', fallback.primarySubtle),
    primaryMuted: readCssVar(styles, '--color-primary-muted', fallback.primaryMuted),
    success: readCssVar(styles, '--color-success', fallback.success),
    warning: readCssVar(styles, '--color-warning', fallback.warning),
    danger: readCssVar(styles, '--color-danger', fallback.danger),
    info: readCssVar(styles, '--color-info', fallback.info),
  };
}

function useThemePalette(): ThemePalette {
  const [palette, setPalette] = useState<ThemePalette>(() => getThemePalette());

  useEffect(() => {
    const syncPalette = () => setPalette(getThemePalette());
    syncPalette();

    const root = document.documentElement;
    const observer = new MutationObserver(syncPalette);
    observer.observe(root, {
      attributes: true,
      attributeFilter: ['data-theme', 'class', 'style'],
    });

    return () => observer.disconnect();
  }, []);

  return palette;
}

const CAR_COLORS = ['#38bdf8', '#fb923c', '#a78bfa', '#34d399', '#f472b6'];

function getAmbientBackground(luxOutput: LuxOutput, palette: ThemePalette): string {
  // WAIT is the Lux FSM's initial output, before the first sensor classification.
  switch (luxOutput) {
    case 'HIGH':
      return palette.surfaceElevated;
    case 'MED':
      return palette.surfaceHover;
    case 'LOW':
      return palette.surfaceInset;
    case 'WAIT':
    default:
      return palette.surface;
  }
}

function getLightStyles(palette: ThemePalette): Record<
  ZoneLightLevel,
  {
    glow: string;
    core: string;
    intensity: number;
    radius: number;
    spillX: number;
    spillY: number;
  }
> {
  return {
    off: {
      glow: palette.textMuted,
      core: palette.textMuted,
      intensity: 0,
      radius: 0,
      spillX: 0,
      spillY: 0,
    },
    dim: {
      glow: palette.warning,
      core: palette.primarySubtle,
      intensity: 0.15,
      radius: 100,
      spillX: 1.7,
      spillY: 0.82,
    },
    normal: {
      glow: palette.primaryHover,
      core: palette.primarySubtle,
      intensity: 0.25,
      radius: 135,
      spillX: 1.7,
      spillY: 0.82,
    },
    full: {
      glow: palette.primary,
      core: palette.text,
      intensity: 0.5,
      radius: 150,
      spillX: 1.7,
      spillY: 0.82,
    },
  };
}

function Car({
  x,
  y,
  rotation,
  label,
  color,
  zoneId,
  isIntersection,
  zonePositions,
  palette,
  onHover,
}: {
  x: number;
  y: number;
  rotation: number;
  label: string;
  color: string;
  zoneId: string;
  isIntersection: boolean;
  zonePositions: Record<string, Point>;
  palette: ThemePalette;
  onHover: (label: string | null) => void;
}) {
  const groupRef = useRef<Konva.Group | null>(null);
  const previousZoneRef = useRef(zoneId);
  const hasPositioned = useRef(false);

  useEffect(() => {
    const node = groupRef.current;
    if (!node) return;

    if (!hasPositioned.current) {
      node.position({ x, y });
      node.rotation(rotation);
      hasPositioned.current = true;
      previousZoneRef.current = zoneId;
      return;
    }

    const fromZone = previousZoneRef.current;
    previousZoneRef.current = zoneId;
    const start = { x: node.x(), y: node.y() };
    let destination = { x, y };
    let control = {
      x: (start.x + destination.x) / 2,
      y: (start.y + destination.y) / 2,
    };

    if (isIntersection && zoneId === 'CENTER' && fromZone !== 'CENTER') {
      // Stop inside the junction, just beyond the approach line. This keeps
      // the vehicle's position meaningful while it waits for an exit choice.
      const approach = zonePositions[fromZone];
      const center = zonePositions.CENTER;
      if (approach && center) {
        const dx = center.x - approach.x;
        const dy = center.y - approach.y;
        const length = Math.hypot(dx, dy) || 1;
        destination = {
          x: center.x - (dx / length) * 66,
          y: center.y - (dy / length) * 66,
        };
        control = {
          x: (start.x + destination.x) / 2,
          y: (start.y + destination.y) / 2,
        };
      }
    } else if (isIntersection && fromZone === 'CENTER' && zoneId !== 'CENTER') {
      // Use the junction center as the quadratic control point. The car now
      // follows a smooth curved path to the selected exit instead of cutting
      // diagonally across the intersection.
      const center = zonePositions.CENTER;
      if (center) control = { x: center.x, y: center.y };
    }

    const isTurn = isIntersection && fromZone === 'CENTER' && zoneId !== 'CENTER';
    const duration = isTurn ? 1050 : 750;
    let elapsed = 0;
    const layer = node.getLayer();
    if (!layer) {
      node.position(destination);
      node.rotation(rotation);
      return;
    }

    const animation = new Konva.Animation((frame) => {
      elapsed += frame.timeDiff;
      const t = Math.min(1, elapsed / duration);
      const eased = t * t * (3 - 2 * t);
      const inverse = 1 - eased;
      const nextX = inverse * inverse * start.x + 2 * inverse * eased * control.x + eased * eased * destination.x;
      const nextY = inverse * inverse * start.y + 2 * inverse * eased * control.y + eased * eased * destination.y;

      // Derivative of the quadratic curve gives the car's instantaneous heading.
      const tangentX = 2 * inverse * (control.x - start.x) + 2 * eased * (destination.x - control.x);
      const tangentY = 2 * inverse * (control.y - start.y) + 2 * eased * (destination.y - control.y);
      node.position({ x: nextX, y: nextY });
      node.rotation((Math.atan2(tangentY, tangentX) * 180) / Math.PI);

      if (t >= 1) {
        node.position(destination);
        node.rotation(rotation);
        animation.stop();
      }
    }, layer);

    animation.start();
    return () => {
      animation.stop();
    };
  }, [x, y, rotation, zoneId, isIntersection, zonePositions]);

  return (
    <Group
      ref={groupRef}
      onMouseEnter={() => onHover(label)}
      onMouseLeave={() => onHover(null)}
      onTap={() => onHover(label)}
    >
      {/* Wheels */}
      <Rect x={-17} y={-11} width={9} height={5} cornerRadius={2} fill={palette.surfaceInset} />
      <Rect x={8} y={-11} width={9} height={5} cornerRadius={2} fill={palette.surfaceInset} />
      <Rect x={-17} y={6} width={9} height={5} cornerRadius={2} fill={palette.surfaceInset} />
      <Rect x={8} y={6} width={9} height={5} cornerRadius={2} fill={palette.surfaceInset} />
      {/* Body and cabin */}
      <Rect
        x={-20}
        y={-10}
        width={40}
        height={20}
        cornerRadius={7}
        fill={color}
        stroke={palette.text}
        strokeWidth={1.2}
        shadowColor={palette.bg}
        shadowBlur={5}
        shadowOpacity={0.28}
        shadowOffsetY={2}
      />
      <Rect x={-8} y={-7} width={16} height={14} cornerRadius={4} fill={palette.info} opacity={0.85} />
      <Line points={[-1, -7, -1, 7]} stroke={palette.textSecondary} strokeWidth={1} opacity={0.65} />
      <Rect x={17} y={-6} width={3} height={4} cornerRadius={1} fill={palette.primarySubtle} />
      <Rect x={17} y={2} width={3} height={4} cornerRadius={1} fill={palette.primarySubtle} />
      <Rect x={-20} y={-6} width={2.5} height={4} cornerRadius={1} fill={palette.danger} />
      <Rect x={-20} y={2} width={2.5} height={4} cornerRadius={1} fill={palette.danger} />
    </Group>
  );
}

function StreetlightGlow({
  x,
  y,
  level,
  lightStyles,
}: {
  x: number;
  y: number;
  level: ZoneLightLevel;
  lightStyles: ReturnType<typeof getLightStyles>;
}) {
  const style = lightStyles[level];
  if (style.intensity === 0) return null;

  const alpha = style.intensity;

  return (
    <Group x={x} y={y} listening={false}>
      {/* Broad, soft pool of light across the road surface. */}
      <Circle
        radius={style.radius}
        scaleX={style.spillX}
        scaleY={style.spillY}
        fillRadialGradientStartPoint={{ x: 0, y: 0 }}
        fillRadialGradientStartRadius={0}
        fillRadialGradientEndPoint={{ x: 0, y: 0 }}
        fillRadialGradientEndRadius={style.radius}
        fillRadialGradientColorStops={[
          0, `rgba(248, 208, 72, ${alpha * 0.72})`,
          0.25, `rgba(248, 208, 72, ${alpha * 0.52})`,
          0.55, `rgba(229, 185, 40, ${alpha * 0.28})`,
          0.85, `rgba(181, 139, 25, ${alpha * 0.10})`,
          1, 'rgba(181, 139, 25, 0)',
        ]}
      />
      {/* Smaller, warmer center gives the light some depth. */}
      <Circle
        radius={style.radius * 0.58}
        scaleX={1.15}
        scaleY={0.82}
        fillRadialGradientStartPoint={{ x: 0, y: 0 }}
        fillRadialGradientStartRadius={0}
        fillRadialGradientEndPoint={{ x: 0, y: 0 }}
        fillRadialGradientEndRadius={style.radius * 0.58}
        fillRadialGradientColorStops={[
          0, `rgba(255, 245, 201, ${alpha * 0.78})`,
          0.32, `rgba(248, 208, 72, ${alpha * 0.44})`,
          0.7, `rgba(229, 185, 40, ${alpha * 0.16})`,
          1, 'rgba(229, 185, 40, 0)',
        ]}
      />
    </Group>
  );
}

function Streetlight({
  x,
  y,
  level,
  label,
  palette,
  lightStyles,
  onHover,
}: {
  x: number;
  y: number;
  level: ZoneLightLevel;
  label: string;
  palette: ThemePalette;
  lightStyles: ReturnType<typeof getLightStyles>;
  onHover: (label: string | null) => void;
}) {
  const style = lightStyles[level];
  const isOn = level !== 'off';

  return (
    <Group
      x={x}
      y={y}
      onMouseEnter={() => onHover(label)}
      onMouseLeave={() => onHover(null)}
      onTap={() => onHover(label)}
    >
      {/* Pole and lamp housing remain visible at every light level. */}
      <Line points={[0, 8, 0, -5]} stroke={palette.textSecondary} strokeWidth={3} lineCap="round" />
      <Circle y={-8} radius={6.5} fill={palette.surfaceElevated} stroke={palette.textSecondary} strokeWidth={1.2} />
      <Circle
        y={-8}
        radius={3.8}
        fill={style.core}
        shadowColor={style.glow}
        shadowBlur={isOn ? 20 + style.intensity * 24 : 0}
        shadowOpacity={isOn ? 1 : 0}
      />
      <Circle
        y={-8}
        radius={1.8}
        fill={isOn ? palette.primarySubtle : palette.textMuted}
        opacity={isOn ? 0.98 : 0.8}
      />
    </Group>
  );
}

function ZoneMarker({
  x,
  y,
  label,
  palette,
  onHover,
}: {
  x: number;
  y: number;
  label: string;
  palette: ThemePalette;
  onHover: (label: string | null) => void;
}) {
  return (
    <Group
      x={x}
      y={y}
      onMouseEnter={() => onHover(label)}
      onMouseLeave={() => onHover(null)}
      onTap={() => onHover(label)}
    >
      <Circle radius={23} fill={palette.bg} opacity={0.01} />
      <Circle radius={4} fill={palette.text} opacity={0.75} />
    </Group>
  );
}

function ZoneTooltip({
  text,
  x,
  y,
  palette,
}: {
  text: string;
  x: number;
  y: number;
  palette: ThemePalette;
}) {
  const width = Math.max(54, text.length * 7 + 18);
  return (
    <Group x={x - width / 2} y={y - 38} listening={false}>
      <Rect
        width={width}
        height={25}
        cornerRadius={6}
        fill={palette.surfaceElevated}
        stroke={palette.borderStrong}
        strokeWidth={1}
        opacity={0.96}
      />
      <Text
        text={text}
        width={width}
        height={25}
        align="center"
        verticalAlign="middle"
        fontSize={11}
        fontStyle="bold"
        fill={palette.text}
      />
    </Group>
  );
}

function RoadVisualization({ snapshot }: RoadVisualizationProps) {
  const palette = useThemePalette();
  const lightStyles = useMemo(() => getLightStyles(palette), [palette]);

  const road = palette.surfaceHover;
  const roadEdge = palette.borderStrong;
  const marking = palette.textSecondary;

  const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);
  const roadType = snapshot.roadConfig.type;
  const ambientBackground = getAmbientBackground(snapshot.luxOutput, palette);

  // ZOOMING
  const [zoom, setZoom] = useState(1);
  const roadViewportRef = useRef<HTMLDivElement | null>(null);

  const MIN_ZOOM = 0.25;
  const MAX_ZOOM = 2.5;
  const ZOOM_STEP = 0.1;

  const zoomAt = (nextZoom: number, clientX?: number, clientY?: number) => {
    const viewport = roadViewportRef.current;
    if (!viewport) return;

    const clampedZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, nextZoom));
    if (clampedZoom === zoom) return;

    const rect = viewport.getBoundingClientRect();
    const pointerX = clientX === undefined
      ? viewport.clientWidth / 2
      : clientX - rect.left;
    const pointerY = clientY === undefined
      ? viewport.clientHeight / 2
      : clientY - rect.top;

    // Keep the point under the cursor (or viewport center) stationary.
    const contentX = (viewport.scrollLeft + pointerX) / zoom;
    const contentY = (viewport.scrollTop + pointerY) / zoom;

    setZoom(clampedZoom);

    requestAnimationFrame(() => {
      viewport.scrollLeft = contentX * clampedZoom - pointerX;
      viewport.scrollTop = contentY * clampedZoom - pointerY;
    });
  };

  const handleRoadWheel = (event: WheelEvent<HTMLDivElement>) => {
    event.preventDefault();

    const nextZoom = zoom + (event.deltaY < 0 ? ZOOM_STEP : -ZOOM_STEP);
    zoomAt(nextZoom, event.clientX, event.clientY);
  };

  const scene = useMemo(() => {
    const positions: Record<string, Point> = {};
    let size: SceneSize;

    if (roadType === 'single-lane') {
      const width = Math.max(760, snapshot.zones.length * 145 + 120);
      size = { width, height: 350 };
      snapshot.zones.forEach((zone, index) => {
        const x = 90 + index * ((width - 180) / Math.max(1, snapshot.zones.length - 1));
        positions[zone.id] = { x, y: 185, lampX: x, lampY: 92, rotation: 0 };
      });
    } else if (roadType === 'double-lane') {
      const laneZones = snapshot.zones.filter((zone) => zone.lane === 'A');
      const width = Math.max(760, laneZones.length * 145 + 120);
      size = { width, height: 440 };
      const spacing = (width - 180) / Math.max(1, laneZones.length - 1);
      snapshot.zones.forEach((zone) => {
        const index = Number(zone.id.slice(1)) - 1;
        const isLaneA = zone.lane === 'A';
        // Both lanes are laid out left-to-right by zone ID.
        // Lane B's vehicles still travel in reverse (B5 -> B1) via backend nextZones.
        const x = 90 + index * spacing;
        const y = isLaneA ? 155 : 300;
        positions[zone.id] = {
          x,
          y,
          lampX: x,
          lampY: isLaneA ? 76 : 378,
          rotation: isLaneA ? 0 : 180,
        };
      });
    } else {
      size = { width: 900, height: 680 };
      const intersectionPoints: Record<string, Point> = {
        N_IN: { x: 405, y: 112, lampX: 345, lampY: 112, rotation: 90 },
        N_OUT: { x: 495, y: 112, lampX: 555, lampY: 112, rotation: 270 },
        S_IN: { x: 495, y: 568, lampX: 555, lampY: 568, rotation: 270 },
        S_OUT: { x: 405, y: 568, lampX: 345, lampY: 568, rotation: 90 },
        W_IN: { x: 112, y: 405, lampX: 112, lampY: 345, rotation: 0 },
        W_OUT: { x: 112, y: 495, lampX: 112, lampY: 555, rotation: 180 },
        E_IN: { x: 788, y: 495, lampX: 788, lampY: 555, rotation: 180 },
        E_OUT: { x: 788, y: 405, lampX: 788, lampY: 345, rotation: 0 },
        CENTER: { x: 450, y: 450, lampX: 585, lampY: 585, rotation: 0 },
      };
      snapshot.zones.forEach((zone) => {
        positions[zone.id] = intersectionPoints[zone.id] ?? {
          x: 450, y: 450, lampX: 585, lampY: 585, rotation: 0,
        };
      });
    }

    return { size, positions };
  }, [roadType, snapshot.zones]);

  const lightByZone = new Map(snapshot.zoneLights.map((light) => [light.zoneId, light]));
  const tooltipPoint = hoveredLabel?.startsWith('Z:')
    ? scene.positions[hoveredLabel.slice(2)]
    : hoveredLabel?.startsWith('V:')
      ? (() => {
          const vehicle = snapshot.vehicles.find((item) => item.id === hoveredLabel.slice(2));
          return vehicle ? scene.positions[vehicle.zoneId] : undefined;
        })()
      : hoveredLabel?.startsWith('L:')
        ? scene.positions[hoveredLabel.slice(2)]
        : undefined;

  const renderZoneObjects = (zone: ZoneConfig) => {
    const point = scene.positions[zone.id];
    if (!point) return null;
    const light = lightByZone.get(zone.id);

    return (
      <Group key={zone.id}>
        <ZoneMarker
          x={point.x}
          y={point.y}
          label={`Z:${zone.id}`}
          palette={palette}
          onHover={setHoveredLabel}
        />
        <Streetlight
          x={point.lampX}
          y={point.lampY}
          level={light?.level ?? 'off'}
          label={`L:${zone.id}`}
          palette={palette}
          lightStyles={lightStyles}
          onHover={setHoveredLabel}
        />
      </Group>
    );
  };

  const zoneLabel = hoveredLabel?.startsWith('Z:')
    ? hoveredLabel.slice(2)
    : hoveredLabel?.startsWith('V:')
      ? hoveredLabel.slice(2)
      : hoveredLabel?.startsWith('L:')
        ? hoveredLabel.slice(2)
        : null;

  return (
    <div
      className="space-y-4 rounded-xl border p-4 transition-colors duration-300"
      style={{
        backgroundColor: 'var(--color-surface)',
        borderColor: 'var(--color-border)',
        boxShadow: 'var(--shadow-sm)',
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p
            className="text-sm font-semibold"
            style={{ color: 'var(--color-text)' }}
          >
            {roadType === 'single-lane'
              ? 'Single-Lane Road'
              : roadType === 'double-lane'
                ? 'Double-Lane Road'
                : 'Four-Way Intersection'}
          </p>
          <p
            className="text-xs"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            {snapshot.zones.length} monitored zones · {snapshot.vehicles.length} active vehicles
          </p>
        </div>
        <span
          className="rounded-full border px-3 py-1 text-xs font-medium capitalize"
          style={{
            backgroundColor: 'var(--color-primary-subtle)',
            borderColor: 'var(--color-primary-muted)',
            color: 'var(--color-text)',
          }}
        >
          {roadType.replace('-', ' ')}
        </span>
      </div>

      <div
        className="overflow-x-auto rounded-xl border p-2 transition-colors duration-700"
        style={{
          backgroundColor: ambientBackground,
          borderColor: 'var(--color-border)',
        }}
      >
        <div
          className="mb-2 flex items-center justify-between gap-3 rounded-lg border px-3 py-2"
          style={{
            backgroundColor: 'var(--color-surface-elevated)',
            borderColor: 'var(--color-border-subtle)',
          }}
        >
          <p
            className="text-xs"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            Scroll to explore · Use the mouse wheel to zoom
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => zoomAt(zoom - ZOOM_STEP)}
              disabled={zoom <= MIN_ZOOM}
              className="flex h-8 w-8 items-center justify-center rounded-lg border text-lg font-semibold transition disabled:cursor-not-allowed disabled:opacity-40"
              style={{
                backgroundColor: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text)',
              }}
              title="Zoom out"
            >
              −
            </button>

            <span
              className="w-14 text-center text-xs font-semibold tabular-nums"
              style={{ color: 'var(--color-text-secondary)' }}
            >
              {Math.round(zoom * 100)}%
            </span>

            <button
              type="button"
              onClick={() => zoomAt(zoom + ZOOM_STEP)}
              disabled={zoom >= MAX_ZOOM}
              className="flex h-8 w-8 items-center justify-center rounded-lg border text-lg font-semibold transition disabled:cursor-not-allowed disabled:opacity-40"
              style={{
                backgroundColor: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text)',
              }}
              title="Zoom in"
            >
              +
            </button>

            <button
              type="button"
              onClick={() => zoomAt(1)}
              disabled={zoom === 1}
              className="rounded-lg border px-3 py-2 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-40"
              style={{
                backgroundColor: 'var(--color-primary-subtle)',
                borderColor: 'var(--color-primary-muted)',
                color: 'var(--color-text)',
              }}
            >
              Reset
            </button>
          </div>
        </div>

        <div
          ref={roadViewportRef}
          onWheel={handleRoadWheel}
          className="max-h-[520px] overflow-auto rounded-xl border transition-colors duration-700"
          style={{
            backgroundColor: 'var(--color-surface-inset)',
            borderColor: 'var(--color-border-subtle)',
          }}
        >
          <div
            style={{
              width: scene.size.width * zoom,
              height: scene.size.height * zoom,
            }}
          >
            <div
              style={{
                width: scene.size.width,
                height: scene.size.height,
                transform: `scale(${zoom})`,
                transformOrigin: 'top left',
              }}
            >
              <Stage width={scene.size.width} height={scene.size.height}>
                <Layer>
                  <Rect width={scene.size.width} height={scene.size.height} fill={ambientBackground} />
                  {/* Soft roadside shoulders */}
                  {roadType === 'single-lane' && (
                    <>
                      <Rect
                        x={0}
                        y={125}
                        width={scene.size.width}
                        height={120}
                        fill={palette.surfaceElevated}
                        opacity={0.55}
                      />
                      <Rect
                        x={0}
                        y={145}
                        width={scene.size.width}
                        height={80}
                        fill={road}
                        cornerRadius={8}
                        stroke={roadEdge}
                        strokeWidth={3}
                      />
                      <Line points={[0, 153, scene.size.width, 153]} stroke={marking} strokeWidth={2} opacity={0.8} />
                      <Line points={[0, 217, scene.size.width, 217]} stroke={marking} strokeWidth={2} opacity={0.8} />
                      <Line points={[0, 185, scene.size.width, 185]} stroke={palette.text} strokeWidth={2} dash={[18, 16]} opacity={0.75} />
                      {snapshot.zones.slice(1).map((zone) => {
                        const point = scene.positions[zone.id];
                        return point ? (
                          <Line
                            key={zone.id}
                            points={[point.x - 72, 148, point.x - 72, 222]}
                            stroke={palette.textMuted}
                            strokeWidth={1}
                            dash={[4, 5]}
                            opacity={0.7}
                          />
                        ) : null;
                      })}
                    </>
                  )}

                  {roadType === 'double-lane' && (
                    <>
                      <Rect
                        x={0}
                        y={90}
                        width={scene.size.width}
                        height={300}
                        fill={palette.surfaceElevated}
                        opacity={0.55}
                      />
                      <Rect
                        x={0}
                        y={105}
                        width={scene.size.width}
                        height={285}
                        fill={road}
                        cornerRadius={8}
                        stroke={roadEdge}
                        strokeWidth={3}
                      />
                      <Line points={[0, 113, scene.size.width, 113]} stroke={marking} strokeWidth={2} opacity={0.8} />
                      <Line points={[0, 382, scene.size.width, 382]} stroke={marking} strokeWidth={2} opacity={0.8} />
                      <Line points={[0, 247, scene.size.width, 247]} stroke={palette.text} strokeWidth={2} dash={[18, 16]} opacity={0.8} />
                      <Text x={18} y={132} text="LANE A  →" fontSize={11} fontStyle="bold" fill={palette.textSecondary} />
                      <Text x={18} y={355} text="←  LANE B" fontSize={11} fontStyle="bold" fill={palette.textSecondary} />
                    </>
                  )}

                  {roadType === 'intersection' && (
                    <>
                      <Rect
                        x={0}
                        y={0}
                        width={scene.size.width}
                        height={scene.size.height}
                        fill={palette.surfaceElevated}
                        opacity={0.55}
                      />
                      <Rect x={340} y={0} width={220} height={scene.size.height} fill={road} stroke={roadEdge} strokeWidth={3} />
                      <Rect x={0} y={340} width={scene.size.width} height={220} fill={road} stroke={roadEdge} strokeWidth={3} />
                      <Line points={[450, 0, 450, 330]} stroke={palette.text} strokeWidth={2} dash={[18, 16]} opacity={0.75} />
                      <Line points={[450, 570, 450, 680]} stroke={palette.text} strokeWidth={2} dash={[18, 16]} opacity={0.75} />
                      <Line points={[0, 450, 330, 450]} stroke={palette.text} strokeWidth={2} dash={[18, 16]} opacity={0.75} />
                      <Line points={[570, 450, 900, 450]} stroke={palette.text} strokeWidth={2} dash={[18, 16]} opacity={0.75} />
                      <Rect x={340} y={340} width={220} height={220} fill={road} stroke={palette.textMuted} strokeWidth={1} />
                      {[360, 380, 520, 540].map((x) => (
                        <Line key={`v${x}`} points={[x, 345, x, 555]} stroke={palette.textMuted} strokeWidth={1} dash={[5, 7]} opacity={0.55} />
                      ))}
                      {[360, 380, 520, 540].map((y) => (
                        <Line key={`h${y}`} points={[345, y, 555, y]} stroke={palette.textMuted} strokeWidth={1} dash={[5, 7]} opacity={0.55} />
                      ))}
                      <Text
                        x={410}
                        y={426}
                        width={80}
                        text="JUNCTION"
                        align="center"
                        fontSize={10}
                        fontStyle="bold"
                        fill={palette.textSecondary}
                        opacity={0.65}
                      />
                    </>
                  )}

                  {/* Ground illumination is drawn after the road base but before
                      streetlight fixtures and vehicles, so the light feels embedded
                      in the scene rather than floating above the cars. */}
                  {snapshot.zones.map((zone) => {
                    const point = scene.positions[zone.id];
                    const light = lightByZone.get(zone.id);
                    if (!point || !light || light.level === 'off') return null;

                    // Bias the pool toward the monitored road zone, away from the pole.
                    const glowX = point.lampX + (point.x - point.lampX) * 0.68;
                    const glowY = point.lampY + (point.y - point.lampY) * 0.68;

                    return (
                      <StreetlightGlow
                        key={`glow-${zone.id}`}
                        x={glowX}
                        y={glowY}
                        level={light.level}
                        lightStyles={lightStyles}
                      />
                    );
                  })}

                  {snapshot.zones.map(renderZoneObjects)}

                  {/* Render vehicles in one stable list so React keeps each car mounted
                      while its zoneId changes. That is what makes the tween continuous. */}
                  {snapshot.vehicles.map((vehicle) => {
                    const point = scene.positions[vehicle.zoneId];
                    if (!point) return null;

                    const vehiclesInZone = snapshot.vehicles.filter(
                      (item) => item.zoneId === vehicle.zoneId
                    );
                    const vehicleIndex = vehiclesInZone.findIndex(
                      (item) => item.id === vehicle.id
                    );
                    const offset = (vehicleIndex - (vehiclesInZone.length - 1) / 2) * 34;

                    return (
                      <Car
                        key={vehicle.id}
                        x={point.x + (roadType === 'intersection' ? offset : offset)}
                        y={point.y + (roadType === 'double-lane' ? (snapshot.zones.find((zone) => zone.id === vehicle.zoneId)?.lane === 'A' ? 24 : -24) : 24)}
                        rotation={point.rotation}
                        zoneId={vehicle.zoneId}
                        isIntersection={roadType === 'intersection'}
                        zonePositions={scene.positions}
                        label={`V:${vehicle.id}`}
                        color={CAR_COLORS[(Number(vehicle.id.replace('V', '')) - 1) % CAR_COLORS.length]}
                        palette={palette}
                        onHover={setHoveredLabel}
                      />
                    );
                  })}

                  {hoveredLabel && tooltipPoint && (
                    <ZoneTooltip
                      text={zoneLabel ?? hoveredLabel}
                      x={tooltipPoint.x}
                      y={tooltipPoint.y - (hoveredLabel.startsWith('L:') ? 10 : 0)}
                      palette={palette}
                    />
                  )}
                </Layer>
              </Stage>
            </div>
          </div>
        </div>
      </div>

      <div
        className="flex flex-wrap gap-x-5 gap-y-2 text-xs"
        style={{ color: 'var(--color-text-secondary)' }}
      >
        <span className="flex items-center gap-2">
          <span
            className="h-3 w-3 rounded-full"
            style={{ backgroundColor: 'var(--color-text-muted)' }}
          />
          Lights off
        </span>
        <span className="flex items-center gap-2">
          <span
            className="h-3 w-3 rounded-full"
            style={{ backgroundColor: 'var(--color-warning)' }}
          />
          Dim
        </span>
        <span className="flex items-center gap-2">
          <span
            className="h-3 w-3 rounded-full"
            style={{ backgroundColor: 'var(--color-primary)' }}
          />
          Normal
        </span>
        <span className="flex items-center gap-2">
          <span
            className="h-3 w-3 rounded-full ring-1"
            style={{
              backgroundColor: 'var(--color-primary-hover)',
              borderColor: 'var(--color-primary-muted)',
            }}
          />
          Full
        </span>
        <span className="flex items-center gap-2">
          <span
            className="h-3 w-3 rounded-sm"
            style={{ backgroundColor: 'var(--color-info)' }}
          />
          Vehicle
        </span>
        <span style={{ color: 'var(--color-text-muted)' }}>
          Hover over a car, zone marker, or streetlight to reveal its ID.
        </span>
      </div>
    </div>
  );
}

export default RoadVisualization;
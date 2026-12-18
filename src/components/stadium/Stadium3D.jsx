import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { Eye, RotateCcw, Tag, Armchair, DoorOpen, ChevronLeft, Crosshair } from 'lucide-react';
import { getTierMeta } from '../../data/stadiums';
import {
  MAX_SEATS_PER_BOOKING,
  getDemoUnitPrice,
  generateEnclosureSeating,
} from '../../utils/seatingGenerator';
import { computeSegments, deg2rad } from '../../utils/layout';

/*
 * Interactive 3D stadium bowl with sculpted, clearly separated stadium bucket seats,
 * stepped concrete stairway aisles with handrails, seat-anchored hover tooltips
 * (Velmora-Park style), seat-level pitch perspective, and maintained camera view.
 */

const FIELD_R = 76;
const ROPE_R = 70;
const LOWER = { rStart: 79, rows: 14, dr: 1, dh: 0.55 };
const UPPER = { rows: 10, dr: 1, dh: 0.65 };
const SEAT_GREEN = '#15994E';
const SEAT_WHITE = '#F1F5F9';
const GAP_DEG = 0.35;

const OVERVIEW = { pos: new THREE.Vector3(0, 150, 190), target: new THREE.Vector3(0, 0, 0) };

function polar3(r, deg, y = 0) {
  const a = deg2rad(deg);
  return new THREE.Vector3(r * Math.cos(a), y, r * Math.sin(a));
}

function stepProfile(rStart, h0, rows, dr, dh) {
  const pts = [new THREE.Vector2(rStart, 0), new THREE.Vector2(rStart, h0)];
  let r = rStart;
  let h = h0;
  for (let i = 0; i < rows; i += 1) {
    h += dh;
    pts.push(new THREE.Vector2(r, h));
    r += dr;
    pts.push(new THREE.Vector2(r, h));
  }
  pts.push(new THREE.Vector2(r, 0));
  return { pts, rEnd: r, hEnd: h };
}

function rimProfile(rStart, hBase) {
  return [
    new THREE.Vector2(rStart, hBase),
    new THREE.Vector2(rStart, hBase + 1.3),
    new THREE.Vector2(rStart + 1.4, hBase + 1.3),
    new THREE.Vector2(rStart + 1.4, 0),
    new THREE.Vector2(rStart, 0),
  ];
}

function latheFor(profile, startDeg, endDeg) {
  const s = startDeg + GAP_DEG;
  const e = endDeg - GAP_DEG;
  const phiStart = deg2rad(90 - e);
  const phiLength = deg2rad(e - s);
  const segments = Math.max(4, Math.round((e - s) / 1.5));
  return new THREE.LatheGeometry(profile, segments, phiStart, phiLength);
}

const lowerProfile = stepProfile(LOWER.rStart, 0, LOWER.rows, LOWER.dr, LOWER.dh);
const upperProfile = stepProfile(lowerProfile.rEnd, lowerProfile.hEnd, UPPER.rows, UPPER.dr, UPPER.dh);
const STAND_TOP = upperProfile.hEnd;
const STAND_BACK = upperProfile.rEnd;
const parapetProfile = rimProfile(STAND_BACK, STAND_TOP);

// Curved arched canopy profile for Multan Cricket Stadium's signature teal-green stand roofs
const canopyProfile = [
  new THREE.Vector2(lowerProfile.rEnd - 1.5, STAND_TOP + 5.2),
  new THREE.Vector2(lowerProfile.rEnd + 3.2, STAND_TOP + 7.4),
  new THREE.Vector2(STAND_BACK - 2.0, STAND_TOP + 7.6),
  new THREE.Vector2(STAND_BACK + 1.8, STAND_TOP + 4.8),
  new THREE.Vector2(STAND_BACK + 1.5, STAND_TOP + 4.1),
  new THREE.Vector2(STAND_BACK - 2.0, STAND_TOP + 6.9),
  new THREE.Vector2(lowerProfile.rEnd + 3.2, STAND_TOP + 6.7),
  new THREE.Vector2(lowerProfile.rEnd - 1.5, STAND_TOP + 4.6),
];

function isPavilionBuildingSegment(seg, stadiumId) {
  if (!seg) return false;
  if (seg.id === 'main-pavilion' || seg.id === 'far-end-pavilion') return true;
  if (stadiumId === 'multan-cricket-stadium' && seg.id === 'waqar-younis') return true;
  if (stadiumId === 'rawalpindi-cricket-stadium' && seg.id === 'shell-end-pavilion') return true;
  return false;
}

// Shared geometries for sculpted rounded stadium bucket chairs
const CHAIR_PEDESTAL_GEO = new THREE.BoxGeometry(0.36, 0.24, 0.34);
const CHAIR_CUSHION_GEO = new THREE.BoxGeometry(0.74, 0.22, 0.56);
const CHAIR_BACK_GEO = new THREE.BoxGeometry(0.76, 0.64, 0.16);
const CHAIR_TOP_CAP_GEO = new THREE.CylinderGeometry(0.08, 0.08, 0.76, 10);
const CHAIR_ARM_GEO = new THREE.BoxGeometry(0.08, 0.28, 0.48);

/**
 * Computes 3D world positions & rotations for every individual seat inside `seg`,
 * leaving clear separation between adjacent seats, stepped rows, and concrete aisles.
 */
function computeStandSeatPlacements(seg, seating, stadiumId) {
  if (!seg || !seating?.sections?.length) return [];

  const placements = [];
  const isMainPavilion = seg.id === 'main-pavilion';
  const isFarEndPavilion = seg.id === 'far-end-pavilion';
  const isBowlPavilion =
    isMainPavilion ||
    (stadiumId === 'multan-cricket-stadium' && seg.id === 'waqar-younis') ||
    (stadiumId === 'rawalpindi-cricket-stadium' && seg.id === 'shell-end-pavilion');
  const isKarachi = stadiumId === 'national-stadium-karachi';
  const isPindi = stadiumId === 'rawalpindi-cricket-stadium';

  if (isBowlPavilion || isFarEndPavilion) {
    const pavWidth = isFarEndPavilion
      ? isKarachi
        ? 36
        : 44
      : isKarachi
        ? 34
        : isPindi && isMainPavilion
          ? 42
          : 28;
    const frontR = isFarEndPavilion ? STAND_BACK + 1.4 : LOWER.rStart + 4.3;
    const rotY = -deg2rad(seg.mid) - Math.PI / 2;
    const center = polar3(frontR, seg.mid, 0);
    const rad = deg2rad(seg.mid);
    const tx = -Math.sin(rad);
    const tz = Math.cos(rad);
    const ox = Math.cos(rad);
    const oz = Math.sin(rad);

    seating.sections.forEach((section, secIdx) => {
      const floorBaseY = isFarEndPavilion
        ? seating.sections.length > 1
          ? secIdx === 0
            ? 14.5
            : 9.2
          : 12.2
        : seating.sections.length > 1
          ? secIdx === 0
            ? isKarachi
              ? 18.2
              : 16.5
            : isKarachi
              ? 11.8
              : 10.5
          : 13.5;

      const rowCount = section.rows.length;
      section.rows.forEach((row, rowIdx) => {
        const depthOffset = (rowCount - 1 - rowIdx) * 1.05;
        const elevOffset = (rowCount - 1 - rowIdx) * 0.45;
        const nSide = row.seatsPerSide;
        const aisleHalf = 1.45;
        const halfUsable = pavWidth / 2 - 1.2;

        row.seats.forEach((seat) => {
          const isLeft = seat.side === 'left';
          const idxInSide = isLeft ? seat.number - 1 : seat.number - nSide - 1;
          const tFrac = nSide > 1 ? idxInSide / (nSide - 1) : 0.5;
          const lateral = isLeft
            ? -halfUsable + tFrac * (halfUsable - aisleHalf)
            : aisleHalf + tFrac * (halfUsable - aisleHalf);

          const x = center.x + tx * lateral + ox * depthOffset;
          const z = center.z + tz * lateral + oz * depthOffset;
          const y = floorBaseY + elevOffset;

          placements.push({
            seat,
            position: [x, y, z],
            rotationY: rotY,
            scale: 0.96,
            angleDeg: seg.mid,
            radius: frontR + depthOffset,
          });
        });
      });
    });

    return placements;
  }

  // Curved stepped stadium bowl with wide central concrete stairway aisle & clear side aisles
  const padDeg = Math.min(1.6, seg.sweep * 0.09);
  const startDeg = seg.start + padDeg;
  const endDeg = seg.end - padDeg;
  const usableSweep = Math.max(2, endDeg - startDeg);
  const aisleDeg = Math.min(2.1, usableSweep * 0.13);
  const halfSweep = (usableSweep - aisleDeg) / 2;

  const isMultiSection = seating.sections.length >= 2;

  seating.sections.forEach((section, secIdx) => {
    const rowCount = section.rows.length;

    let rMin = LOWER.rStart + 1.1;
    let rMax = lowerProfile.rEnd - 0.9;
    let hMin = 0.7;
    let hMax = lowerProfile.hEnd - 0.25;

    if (isMultiSection) {
      if (secIdx === 0) {
        rMin = lowerProfile.rEnd + 1.0;
        rMax = STAND_BACK - 0.8;
        hMin = lowerProfile.hEnd + 0.6;
        hMax = STAND_TOP - 0.12;
      }
    } else {
      rMin = LOWER.rStart + 2.2;
      rMax = STAND_BACK - 2.0;
      hMin = 1.4;
      hMax = STAND_TOP - 0.8;
    }

    section.rows.forEach((row, rowIdx) => {
      const fracFromFront = rowCount > 1 ? (rowCount - 1 - rowIdx) / (rowCount - 1) : 0.5;
      const r = rMin + fracFromFront * (rMax - rMin);
      const y = hMin + fracFromFront * (hMax - hMin);
      const nSide = row.seatsPerSide;

      // Clear visible gap (~38% of each slot) between neighbouring bucket seats
      const slotArcM = (r * deg2rad(halfSweep)) / Math.max(1, nSide);
      const seatScale = Math.min(1.06, Math.max(0.5, (slotArcM * 0.62) / 0.86));

      row.seats.forEach((seat) => {
        const isLeft = seat.side === 'left';
        const idxInSide = isLeft ? seat.number - 1 : seat.number - nSide - 1;
        const fracInBlock = (idxInSide + 0.5) / nSide;

        const angleDeg = isLeft
          ? startDeg + fracInBlock * halfSweep
          : startDeg + halfSweep + aisleDeg + fracInBlock * halfSweep;

        const pos = polar3(r, angleDeg, y);
        const rotationY = -deg2rad(angleDeg) - Math.PI / 2;

        placements.push({
          seat,
          position: [pos.x, pos.y, pos.z],
          rotationY,
          scale: seatScale,
          angleDeg,
          radius: r,
        });
      });
    });
  });

  return placements;
}

/**
 * Concrete stepped stairway aisle with a metallic handrail running down the
 * center of the focused stand (matching the stadium seat reference photos).
 */
function StandStairwayAisle({ seg, stadiumId }) {
  if (!seg || isPavilionBuildingSegment(seg, stadiumId)) return null;

  const steps = useMemo(() => {
    const list = [];
    const totalSteps = 18;
    for (let i = 0; i < totalSteps; i += 1) {
      const t = i / (totalSteps - 1);
      const r = LOWER.rStart + 0.8 + t * (STAND_BACK - LOWER.rStart - 1.4);
      const y = 0.45 + t * (STAND_TOP - 0.5);
      const pos = polar3(r, seg.mid, y);
      list.push({ i, pos });
    }
    return list;
  }, [seg]);

  const rotY = -deg2rad(seg.mid) - Math.PI / 2;
  const railStart = polar3(LOWER.rStart + 1.2, seg.mid, 1.4);
  const railEnd = polar3(STAND_BACK - 0.8, seg.mid, STAND_TOP + 0.9);
  const railMid = railStart.clone().add(railEnd).multiplyScalar(0.5);
  const railLen = railStart.distanceTo(railEnd);
  const railSlope = Math.atan2(railEnd.y - railStart.y, STAND_BACK - LOWER.rStart - 2.0);

  return (
    <group pointerEvents="none">
      {/* Stepped concrete stairway treads */}
      {steps.map(({ i, pos }) => (
        <mesh key={i} position={[pos.x, pos.y, pos.z]} rotation={[0, rotY, 0]}>
          <boxGeometry args={[2.1, 0.35, 1.35]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.85} />
        </mesh>
      ))}
      {/* Center metallic handrail hugging the stepped concrete aisle */}
      <mesh position={[railMid.x, railMid.y, railMid.z]} rotation={[0, rotY, 0]}>
        <group rotation={[railSlope, 0, 0]}>
          <mesh>
            <boxGeometry args={[0.1, 0.1, railLen]} />
            <meshStandardMaterial color="#E2E8F0" metalness={0.6} roughness={0.3} />
          </mesh>
        </group>
      </mesh>
    </group>
  );
}

const LONG_PRESS_MS = 360;
const TOUCH_MOVE_TOLERANCE_PX = 10;

/**
 * Enables mobile tap-and-hold (long-press) to inspect an enclosure or seat,
 * while keeping quick-tap to open/select and drag/pinch for 3D camera rotation.
 * Desktop mouse hover and click remain completely unchanged.
 */
function useTouchLongPress(onLongPress, disabled = false) {
  const timerRef = useRef(null);
  const startPosRef = useRef(null);
  const didLongPressRef = useRef(false);

  const clearTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => clearTimer, []);

  return {
    onPointerDown: (e) => {
      if (disabled || e.pointerType !== 'touch') return;
      didLongPressRef.current = false;
      startPosRef.current = { x: e.clientX, y: e.clientY };
      clearTimer();
      timerRef.current = setTimeout(() => {
        didLongPressRef.current = true;
        onLongPress?.();
        if (typeof navigator !== 'undefined' && navigator.vibrate) {
          navigator.vibrate(15);
        }
      }, LONG_PRESS_MS);
    },
    onPointerMove: (e) => {
      if (e.pointerType !== 'touch' || !startPosRef.current || !timerRef.current) return;
      const dx = e.clientX - startPosRef.current.x;
      const dy = e.clientY - startPosRef.current.y;
      if (Math.hypot(dx, dy) > TOUCH_MOVE_TOLERANCE_PX) {
        clearTimer();
      }
    },
    onPointerUp: (e) => {
      if (e.pointerType !== 'touch') return;
      clearTimer();
      startPosRef.current = null;
    },
    onPointerCancel: () => {
      clearTimer();
      startPosRef.current = null;
    },
    consumeLongPress: () => {
      if (didLongPressRef.current) {
        didLongPressRef.current = false;
        return true;
      }
      return false;
    },
  };
}

function Chair3D({ placement, isSelected, isHovered, atLimit, onToggleSeat, onHoverSeat }) {
  const { seat, position, rotationY, scale } = placement;
  const effectiveStatus = isSelected ? 'selected' : seat.status;
  const canBook = seat.status === 'available' && (!atLimit || isSelected);
  const groupRef = useRef();
  const prevSelectedRef = useRef(isSelected);
  const popProgressRef = useRef(1);

  const touchGesture = useTouchLongPress(() => {
    onHoverSeat?.(seat, placement);
  });

  // Animation #4: 150ms +15% scale pop on select/deselect (booked/unavailable seats stay static)
  useEffect(() => {
    if (prevSelectedRef.current !== isSelected && seat.status === 'available') {
      prevSelectedRef.current = isSelected;
      popProgressRef.current = 0;
    }
  }, [isSelected, seat.status]);

  useFrame((_, dt) => {
    if (!groupRef.current) return;
    if (popProgressRef.current < 1) {
      popProgressRef.current = Math.min(1, popProgressRef.current + dt / 0.15);
      const boost = 1 + 0.15 * Math.sin(popProgressRef.current * Math.PI);
      groupRef.current.scale.setScalar(scale * boost);
    } else if (Math.abs(groupRef.current.scale.x - scale) > 0.001) {
      groupRef.current.scale.setScalar(scale);
    }
  });

  let mainColor = '#16A34A'; // Green = Available
  let emissive = '#000000';
  let emissiveIntensity = 0;

  if (effectiveStatus === 'selected') {
    mainColor = '#FACC15'; // Yellow = Selected
    emissive = '#FACC15';
    emissiveIntensity = 0.5;
  } else if (effectiveStatus === 'booked') {
    mainColor = '#475569'; // Grey = Booked
  } else if (effectiveStatus === 'unavailable') {
    mainColor = '#DC2626'; // Red = Temporarily Unavailable
  } else if (!canBook) {
    mainColor = '#15803D';
  }

  if (isHovered && seat.status === 'available') {
    mainColor = effectiveStatus === 'available' ? '#FACC15' : mainColor;
    emissive = '#FDE047';
    emissiveIntensity = 0.65;
  }

  const liftY = isHovered && seat.status === 'available' ? 0.36 : isSelected ? 0.16 : 0;

  return (
    <group
      ref={groupRef}
      position={[position[0], position[1] + liftY, position[2]]}
      rotation={[0, rotationY, 0]}
      scale={[scale, scale, scale]}
      onPointerDown={(e) => {
        e.stopPropagation();
        touchGesture.onPointerDown(e);
      }}
      onPointerMove={touchGesture.onPointerMove}
      onPointerUp={touchGesture.onPointerUp}
      onPointerCancel={touchGesture.onPointerCancel}
      onClick={(e) => {
        e.stopPropagation();
        if (touchGesture.consumeLongPress()) return;
        onHoverSeat?.(seat, placement);
        if (canBook) {
          onToggleSeat?.(seat);
        }
      }}
      onPointerOver={(e) => {
        if (e.pointerType === 'touch') return;
        e.stopPropagation();
        onHoverSeat?.(seat, placement);
        document.body.style.cursor = canBook ? 'pointer' : 'not-allowed';
      }}
      onPointerOut={(e) => {
        if (e.pointerType === 'touch') return;
        e.stopPropagation();
        onHoverSeat?.(null, null, seat.uid);
        document.body.style.cursor = '';
      }}
    >
      {/* Dark pedestal creating crisp shadow separation from concrete terrace */}
      <mesh geometry={CHAIR_PEDESTAL_GEO} position={[0, 0.12, 0]}>
        <meshStandardMaterial color="#020617" roughness={0.85} />
      </mesh>
      {/* Bucket seat cushion */}
      <mesh geometry={CHAIR_CUSHION_GEO} position={[0, 0.35, 0.05]}>
        <meshStandardMaterial
          color={mainColor}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
          roughness={0.35}
        />
      </mesh>
      {/* Sculpted curved backrest */}
      <mesh geometry={CHAIR_BACK_GEO} position={[0, 0.72, -0.22]} rotation={[-0.14, 0, 0]}>
        <meshStandardMaterial
          color={mainColor}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
          roughness={0.32}
        />
      </mesh>
      {/* Rounded bucket top rim */}
      <mesh
        geometry={CHAIR_TOP_CAP_GEO}
        position={[0, 1.04, -0.26]}
        rotation={[0, 0, Math.PI / 2]}
      >
        <meshStandardMaterial
          color={mainColor}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
          roughness={0.3}
        />
      </mesh>
      {/* Left & right armrests */}
      <mesh geometry={CHAIR_ARM_GEO} position={[-0.41, 0.49, 0.02]}>
        <meshStandardMaterial color="#0F172A" roughness={0.65} />
      </mesh>
      <mesh geometry={CHAIR_ARM_GEO} position={[0.41, 0.49, 0.02]}>
        <meshStandardMaterial color="#0F172A" roughness={0.65} />
      </mesh>
    </group>
  );
}

function StandSeats3D({
  seg,
  stadiumId,
  placements,
  selectedSeatUids,
  hoveredSeatUid,
  atLimit,
  onToggleSeat,
  onHoverSeat,
}) {
  return (
    <group name="stand-seats-3d">
      <StandStairwayAisle seg={seg} stadiumId={stadiumId} />
      {placements.map((placement) => (
        <Chair3D
          key={placement.seat.uid}
          placement={placement}
          isSelected={selectedSeatUids.has(placement.seat.uid)}
          isHovered={hoveredSeatUid === placement.seat.uid}
          atLimit={atLimit}
          onToggleSeat={onToggleSeat}
          onHoverSeat={onHoverSeat}
        />
      ))}
    </group>
  );
}

function SeatMaterial({ color, dimmed, highlightMode }) {
  const emissive =
    highlightMode === 'hover'
      ? '#FACC15'
      : highlightMode === 'selected'
        ? '#10B981'
        : '#000000';
  const emissiveIntensity =
    highlightMode === 'hover' ? 0.42 : highlightMode === 'selected' ? 0.22 : 0;

  return (
    <meshStandardMaterial
      color={color}
      flatShading
      side={THREE.DoubleSide}
      transparent={dimmed}
      opacity={dimmed ? 0.2 : 1}
      emissive={emissive}
      emissiveIntensity={emissiveIntensity}
    />
  );
}

function Stand({
  seg,
  isTwoTone,
  modelConfig,
  dimmed,
  isSelected,
  isHovered,
  showingIndividualSeats,
  onSelect,
  onHover,
}) {
  const isMultan = modelConfig?.colorScheme === 'multanCanopy';
  const isPindi = modelConfig?.colorScheme === 'pindiGreenWhite';
  const hasCanopy = Boolean(modelConfig?.hasCurvedCanopy);

  const lowerGeo = useMemo(() => latheFor(lowerProfile.pts, seg.start, seg.end), [seg]);
  const upperGeo = useMemo(() => latheFor(upperProfile.pts, seg.start, seg.end), [seg]);
  const rimGeo = useMemo(() => latheFor(parapetProfile, seg.start, seg.end), [seg]);
  const canopyGeo = useMemo(
    () => (hasCanopy ? latheFor(canopyProfile, seg.start, seg.end) : null),
    [seg, hasCanopy]
  );

  useEffect(
    () => () => {
      lowerGeo.dispose();
      upperGeo.dispose();
      rimGeo.dispose();
      canopyGeo?.dispose();
    },
    [lowerGeo, upperGeo, rimGeo, canopyGeo]
  );

  const isGallery = seg.tier === 'pavilion';
  const lowerColor = showingIndividualSeats
    ? '#1E293B'
    : isGallery
      ? '#CBD5E1'
      : isMultan
        ? modelConfig?.lowerSeatColor || '#F8FAFC'
        : isPindi
          ? modelConfig?.lowerSeatColor || '#0E5A36'
          : isTwoTone
            ? SEAT_GREEN
            : seg.seatColor || SEAT_GREEN;
  const upperColor = showingIndividualSeats
    ? '#334155'
    : isGallery
      ? '#E2E8F0'
      : isMultan
        ? modelConfig?.upperSeatColor || '#D99B26'
        : isPindi
          ? modelConfig?.upperSeatColor || '#147A4B'
          : isTwoTone
            ? SEAT_WHITE
            : seg.seatColor || SEAT_WHITE;

  const highlightMode = showingIndividualSeats
    ? null
    : isHovered
      ? 'hover'
      : isSelected
        ? 'selected'
        : null;
  const rimColor =
    isHovered && !showingIndividualSeats
      ? '#FACC15'
      : isSelected
        ? '#10B981'
        : isMultan
          ? modelConfig?.brickColor || '#9A523B'
          : '#E2E8F0';

  const touchGesture = useTouchLongPress(
    () => onHover(seg.id),
    showingIndividualSeats
  );

  const handlers = {
    onPointerDown: (e) => {
      if (showingIndividualSeats) return;
      e.stopPropagation();
      touchGesture.onPointerDown(e);
    },
    onPointerMove: touchGesture.onPointerMove,
    onPointerUp: touchGesture.onPointerUp,
    onPointerCancel: touchGesture.onPointerCancel,
    onClick: (e) => {
      e.stopPropagation();
      // Do NOT reset camera or re-focus when user clicks a tiny gap between seats on the already-open stand
      if (showingIndividualSeats) return;
      if (touchGesture.consumeLongPress()) return;
      onSelect?.(seg);
    },
    onPointerOver: (e) => {
      if (e.pointerType === 'touch') return;
      e.stopPropagation();
      if (showingIndividualSeats) return;
      onHover(seg.id);
      document.body.style.cursor = 'pointer';
    },
    onPointerOut: (e) => {
      if (e.pointerType === 'touch') return;
      e.stopPropagation();
      onHover((prev) => (prev === seg.id ? null : prev));
      document.body.style.cursor = '';
    },
  };

  return (
    <group {...handlers}>
      <mesh geometry={lowerGeo}>
        <SeatMaterial color={lowerColor} dimmed={dimmed} highlightMode={highlightMode} />
      </mesh>
      <mesh geometry={upperGeo}>
        <SeatMaterial color={upperColor} dimmed={dimmed} highlightMode={highlightMode} />
      </mesh>
      <mesh geometry={rimGeo}>
        <SeatMaterial color={rimColor} dimmed={dimmed} highlightMode={highlightMode} />
      </mesh>
      {canopyGeo && !showingIndividualSeats && (
        <mesh geometry={canopyGeo}>
          <SeatMaterial
            color={modelConfig?.canopyColor || '#2F6F62'}
            dimmed={dimmed}
            highlightMode={highlightMode}
          />
        </mesh>
      )}
    </group>
  );
}

function MainPavilion({
  seg,
  style = 'gaddafi',
  dimmed,
  isSelected,
  isHovered,
  showingIndividualSeats,
  onSelect,
  onHover,
}) {
  const isKarachi = style === 'karachi';
  const isMultan = style === 'multan' || style === 'multan-north';
  const isMultanMain = style === 'multan';
  const isPindiMain = style === 'rawalpindi';
  const isPindiShell = style === 'rawalpindi-shell';
  const depth = isKarachi ? 22 : isPindiMain ? 20 : isPindiShell ? 16 : isMultan ? 20 : 24;
  const width = isKarachi ? 38 : isPindiMain ? 48 : isPindiShell ? 30 : isMultan ? 34 : 30;
  const height = isKarachi ? 28 : isPindiMain ? 20 : isPindiShell ? 22 : isMultan ? 22 : 26;
  const rMid = LOWER.rStart + 5 + depth / 2;
  const pos = polar3(rMid, seg.mid, 0);
  const rotY = -deg2rad(seg.mid) + Math.PI / 2;
  const mat = { transparent: dimmed, opacity: dimmed ? 0.2 : 1 };

  const bodyColor = isMultan ? '#9A523B' : '#F1F5F9';

  const emissive =
    !showingIndividualSeats && isHovered ? '#FACC15' : isSelected ? '#10B981' : '#000000';
  const emissiveIntensity = !showingIndividualSeats && isHovered ? 0.35 : isSelected ? 0.18 : 0;

  const touchGesture = useTouchLongPress(
    () => onHover(seg.id),
    showingIndividualSeats
  );

  return (
    <group
      position={pos}
      rotation={[0, rotY, 0]}
      onPointerDown={(e) => {
        if (showingIndividualSeats) return;
        e.stopPropagation();
        touchGesture.onPointerDown(e);
      }}
      onPointerMove={touchGesture.onPointerMove}
      onPointerUp={touchGesture.onPointerUp}
      onPointerCancel={touchGesture.onPointerCancel}
      onClick={(e) => {
        e.stopPropagation();
        if (showingIndividualSeats) return;
        if (touchGesture.consumeLongPress()) return;
        onSelect?.(seg);
      }}
      onPointerOver={(e) => {
        if (e.pointerType === 'touch') return;
        e.stopPropagation();
        if (showingIndividualSeats) return;
        onHover(seg.id);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={(e) => {
        if (e.pointerType === 'touch') return;
        e.stopPropagation();
        onHover((prev) => (prev === seg.id ? null : prev));
        document.body.style.cursor = '';
      }}
    >
      <mesh position={[0, height / 2, 0]}>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial
          color={bodyColor}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
          {...mat}
        />
      </mesh>

      {(isHovered || isSelected) && (
        <mesh position={[0, height + (isMultan ? 4.4 : 0.6), 0]}>
          <boxGeometry args={[width + 1.4, 1.1, depth + 1.4]} />
          <meshStandardMaterial
            color={isHovered && !showingIndividualSeats ? '#FACC15' : '#10B981'}
            emissive={isHovered && !showingIndividualSeats ? '#FACC15' : '#10B981'}
            emissiveIntensity={0.65}
          />
        </mesh>
      )}

      {(isKarachi ? [5, 11, 17, 23] : isMultan ? [5, 11, 17] : [5, 10, 15, 19]).map((y, idx) => (
        <mesh key={y} position={[0, y, -depth / 2 - 0.06]}>
          <planeGeometry args={[width - 2.5, 2.8]} />
          <meshStandardMaterial
            color={
              isMultan
                ? idx >= 1
                  ? '#15803D'
                  : '#1E293B'
                : isPindiMain
                  ? idx === 1
                    ? '#C81E2B'
                    : idx === 2
                      ? '#1E3A8A'
                      : '#1E293B'
                  : isKarachi && (idx === 1 || idx === 2)
                    ? '#0F172A'
                    : '#1E293B'
            }
            emissive={isKarachi && (idx === 1 || idx === 2) ? '#38BDF8' : '#000000'}
            emissiveIntensity={isKarachi && (idx === 1 || idx === 2) ? 0.25 : 0}
            side={THREE.DoubleSide}
            {...mat}
          />
        </mesh>
      ))}

      {isKarachi ? (
        <>
          {[-width / 2 + 3.5, width / 2 - 3.5].map((x) => (
            <group key={x}>
              <mesh position={[x, height / 2, depth / 2 + 0.35]}>
                <boxGeometry args={[6.5, height - 1, 0.7]} />
                <meshStandardMaterial color="#1D4ED8" metalness={0.2} roughness={0.45} {...mat} />
              </mesh>
              <mesh position={[x, height * 0.62, depth / 2 + 0.75]}>
                <boxGeometry args={[3.5, height * 0.45, 0.3]} />
                <meshStandardMaterial color="#38BDF8" metalness={0.15} roughness={0.4} {...mat} />
              </mesh>
            </group>
          ))}
          {[-width / 2 - 0.3, width / 2 + 0.3].map((x) => (
            <mesh key={`side-${x}`} position={[x, height / 2, 0]}>
              <boxGeometry args={[0.6, height - 1, depth - 2]} />
              <meshStandardMaterial color="#1E40AF" metalness={0.2} roughness={0.5} {...mat} />
            </mesh>
          ))}
        </>
      ) : isMultan ? (
        <>
          {/* Signature Multan curved teal-green raised pavilion roof canopy */}
          {!showingIndividualSeats && (
            <mesh position={[0, height + 2.4, -1]} rotation={[0.14, 0, 0]}>
              <boxGeometry args={[width + 2, 1.4, depth + 2]} />
              <meshStandardMaterial color="#2F6F62" roughness={0.45} {...mat} />
            </mesh>
          )}
          {/* Multani domed brick entrance turrets on Main Pavilion exterior */}
          {isMultanMain &&
            [-width / 2 + 4.5, width / 2 - 4.5].map((x) => (
              <group key={x} position={[x, 0, depth / 2 + 1.4]}>
                <mesh position={[0, height * 0.42, 0]}>
                  <cylinderGeometry args={[2.3, 2.5, height * 0.84, 14]} />
                  <meshStandardMaterial color="#8A4530" roughness={0.75} {...mat} />
                </mesh>
                <mesh position={[0, height * 0.84, 0]}>
                  <sphereGeometry args={[2.35, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
                  <meshStandardMaterial color="#2F6F62" roughness={0.4} {...mat} />
                </mesh>
              </group>
            ))}
        </>
      ) : isPindiMain ? (
        <>
          {/* Renovated Pindi Main Pavilion crimson & royal-blue exterior trim */}
          <mesh position={[0, height * 0.72, depth / 2 + 0.3]}>
            <boxGeometry args={[width - 2, 3.2, 0.6]} />
            <meshStandardMaterial color="#1E3A8A" roughness={0.45} {...mat} />
          </mesh>
          <mesh position={[0, height * 0.38, depth / 2 + 0.3]}>
            <boxGeometry args={[width - 2, 2.4, 0.6]} />
            <meshStandardMaterial color="#C81E2B" roughness={0.45} {...mat} />
          </mesh>
        </>
      ) : isPindiShell ? (
        <mesh position={[0, height - 1.2, 0]}>
          <boxGeometry args={[width + 0.8, 1.6, depth + 0.8]} />
          <meshStandardMaterial color="#0E5A36" roughness={0.5} {...mat} />
        </mesh>
      ) : (
        [-width / 2 + 3, width / 2 - 3].map((x) => (
          <mesh key={x} position={[x, height / 2, depth / 2 + 0.3]}>
            <boxGeometry args={[4, height - 2, 0.6]} />
            <meshStandardMaterial color="#C69214" metalness={0.3} roughness={0.5} {...mat} />
          </mesh>
        ))
      )}
    </group>
  );
}

function FarEndPavilion({
  seg,
  angle,
  width = 50,
  height = 22,
  depth = 12,
  isSelected,
  isHovered,
  showingIndividualSeats,
  onSelect,
  onHover,
}) {
  const pos = polar3(STAND_BACK + 8, angle, 0);
  const rotY = -deg2rad(angle) + Math.PI / 2;
  const emissive =
    !showingIndividualSeats && isHovered ? '#FACC15' : isSelected ? '#10B981' : '#000000';
  const emissiveIntensity = !showingIndividualSeats && isHovered ? 0.35 : isSelected ? 0.18 : 0;

  const touchGesture = useTouchLongPress(
    () => seg && onHover?.(seg.id),
    showingIndividualSeats || !seg
  );

  return (
    <group
      position={pos}
      rotation={[0, rotY, 0]}
      onPointerDown={(e) => {
        if (!seg || showingIndividualSeats) return;
        e.stopPropagation();
        touchGesture.onPointerDown(e);
      }}
      onPointerMove={touchGesture.onPointerMove}
      onPointerUp={touchGesture.onPointerUp}
      onPointerCancel={touchGesture.onPointerCancel}
      onClick={(e) => {
        if (!seg) return;
        e.stopPropagation();
        if (showingIndividualSeats) return;
        if (touchGesture.consumeLongPress()) return;
        onSelect?.(seg);
      }}
      onPointerOver={(e) => {
        if (!seg || e.pointerType === 'touch' || showingIndividualSeats) return;
        e.stopPropagation();
        onHover?.(seg.id);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={(e) => {
        if (!seg || e.pointerType === 'touch') return;
        e.stopPropagation();
        onHover?.((prev) => (prev === seg.id ? null : prev));
        document.body.style.cursor = '';
      }}
    >
      <mesh position={[0, height / 2, 0]}>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial
          color="#E2E8F0"
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
        />
      </mesh>
      {(isHovered || isSelected) && (
        <mesh position={[0, height + 0.6, 0]}>
          <boxGeometry args={[width + 1.4, 1.1, depth + 1.4]} />
          <meshStandardMaterial
            color={isHovered && !showingIndividualSeats ? '#FACC15' : '#10B981'}
            emissive={isHovered && !showingIndividualSeats ? '#FACC15' : '#10B981'}
            emissiveIntensity={0.65}
          />
        </mesh>
      )}
      {[height * 0.28, height * 0.56, height * 0.84].map((y) => (
        <mesh key={y} position={[0, y, -depth / 2 - 0.05]}>
          <planeGeometry args={[width - 4, 2.4]} />
          <meshStandardMaterial color="#1E293B" side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
}

function DigitalScreen({ screen }) {
  const headRef = useRef();
  const base = polar3(STAND_BACK + 5, screen.angle, 0);

  useEffect(() => {
    headRef.current?.lookAt(0, screen.elevation, 0);
  }, [screen.elevation]);

  const pillarOffset = Math.max(2.5, screen.width * 0.32);

  return (
    <group position={base}>
      <group ref={headRef} position={[0, screen.elevation, 0]}>
        {[-pillarOffset, pillarOffset].map((x) => (
          <mesh key={x} position={[x, -screen.elevation / 2, -0.4]}>
            <cylinderGeometry args={[0.45, 0.55, screen.elevation, 8]} />
            <meshStandardMaterial color="#475569" />
          </mesh>
        ))}
        <mesh>
          <boxGeometry args={[screen.width + 1.2, screen.height + 1.2, 1]} />
          <meshStandardMaterial color="#0F172A" />
        </mesh>
        <mesh position={[0, 0, 0.55]}>
          <planeGeometry args={[screen.width, screen.height]} />
          <meshStandardMaterial color="#0284C7" emissive="#0EA5E9" emissiveIntensity={0.45} />
        </mesh>
      </group>
    </group>
  );
}

function Floodlight({ angle }) {
  const headRef = useRef();
  const base = polar3(STAND_BACK + 14, angle, 0);
  useEffect(() => {
    headRef.current?.lookAt(0, 0, 0);
  }, []);
  return (
    <group position={base}>
      <mesh position={[0, 30, 0]}>
        <cylinderGeometry args={[0.6, 1, 60, 8]} />
        <meshStandardMaterial color="#94A3B8" />
      </mesh>
      <group ref={headRef} position={[0, 61, 0]}>
        <mesh>
          <boxGeometry args={[10, 6, 1]} />
          <meshStandardMaterial color="#F8FAFC" emissive="#FFFBEB" emissiveIntensity={0.6} />
        </mesh>
      </group>
    </group>
  );
}

function Field() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]}>
        <circleGeometry args={[STAND_BACK + 30, 96]} />
        <meshStandardMaterial color="#1E293B" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <circleGeometry args={[FIELD_R + 2, 96]} />
        <meshStandardMaterial color="#2F8A3B" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <ringGeometry args={[ROPE_R, ROPE_R + 0.5, 128]} />
        <meshBasicMaterial color="#FFFFFF" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <ringGeometry args={[27.4, 27.7, 128]} />
        <meshBasicMaterial color="#FFFFFF" transparent opacity={0.45} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
        <planeGeometry args={[3.05, 20.12]} />
        <meshStandardMaterial color="#C9B27C" />
      </mesh>
    </group>
  );
}

function CameraRig({ view }) {
  const { camera, controls } = useThree();
  const goal = useRef(null);

  useEffect(() => {
    goal.current = view;
  }, [view]);

  useEffect(() => {
    if (!controls) return undefined;
    const cancel = () => {
      goal.current = null;
    };
    controls.addEventListener('start', cancel);
    return () => controls.removeEventListener('start', cancel);
  }, [controls]);

  useFrame((_, dt) => {
    if (!goal.current) return;
    const k = 1 - Math.pow(0.002, dt);
    camera.position.lerp(goal.current.pos, k);
    if (controls) {
      controls.target.lerp(goal.current.target, k);
      controls.update();
    }
    if (camera.position.distanceTo(goal.current.pos) < 0.25) goal.current = null;
  });

  return null;
}

/**
 * Projects stand labels, screen labels, AND the active hovered 3D seat tooltip
 * directly above its exact 3D world position (matching seat hover1.jpeg!).
 */
function LabelProjector({ segments, screens, labelRefs, hoveredSeatPos, seatTooltipRef }) {
  const anchors = useMemo(
    () => [
      ...segments.map((seg) => ({
        id: seg.id,
        pos: polar3(92, seg.mid, STAND_TOP + (seg.id === 'main-pavilion' ? 18 : 4)),
      })),
      ...screens.map((scr) => ({
        id: scr.id,
        pos: polar3(STAND_BACK + 5, scr.angle, scr.elevation + scr.height / 2 + 4),
      })),
    ],
    [segments, screens]
  );
  const v = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ camera, size }) => {
    const placed = [];
    anchors.forEach(({ id, pos }) => {
      const el = labelRefs.current[id];
      if (!el) return;
      v.copy(pos).project(camera);
      const visible = v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1;
      if (!visible || el.style.opacity === '0' || el.classList.contains('opacity-0')) {
        el.style.visibility = visible ? 'visible' : 'hidden';
        if (visible) {
          const x0 = ((v.x + 1) / 2) * size.width;
          const y0 = ((1 - v.y) / 2) * size.height;
          el.style.transform = `translate(-50%, -50%) translate(${x0}px, ${y0}px)`;
        }
        return;
      }
      const x = ((v.x + 1) / 2) * size.width;
      let y = ((1 - v.y) / 2) * size.height;
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      for (let tries = 0; tries < 5; tries += 1) {
        const hit = placed.some(
          (p) => Math.abs(p.x - x) < (p.w + w) / 2 + 2 && Math.abs(p.y - y) < (p.h + h) / 2 + 1
        );
        if (!hit) break;
        y -= h + 2;
      }
      placed.push({ x, y, w, h });
      el.style.visibility = 'visible';
      el.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px)`;
    });

    // Anchor floating 3D seat tooltip directly above the exact hovered 3D chair
    const tipEl = seatTooltipRef?.current;
    if (tipEl && hoveredSeatPos) {
      v.set(hoveredSeatPos[0], hoveredSeatPos[1] + 1.9, hoveredSeatPos[2]).project(camera);
      if (v.z < 1) {
        const rawX = ((v.x + 1) / 2) * size.width;
        const rawY = ((1 - v.y) / 2) * size.height;
        const clampedX = Math.max(105, Math.min(size.width - 105, rawX));
        const clampedY = Math.max(82, Math.min(size.height - 95, rawY));
        tipEl.style.visibility = 'visible';
        tipEl.style.transform = `translate(-50%, -100%) translate(${clampedX}px, ${clampedY}px)`;
      } else {
        tipEl.style.visibility = 'hidden';
      }
    }
  });

  return null;
}

function Scene({
  stadiumId,
  segments,
  farEndSeg,
  modelConfig,
  selectedId,
  hoverId,
  setHoverId,
  highlightTier,
  onSelect,
  view,
  labelRefs,
  showLabels,
  seatPlacements,
  showStandSeats,
  selectedSeatUids,
  hoveredSeatUid,
  hoveredSeatPos,
  seatTooltipRef,
  atLimit,
  onToggleSeat,
  onHoverSeat,
}) {
  const floodlightAngles = modelConfig?.floodlightAngles || [45, 135, 225, 315];
  const screens = modelConfig?.screens || [];
  const farEndBuilding = modelConfig?.farEndBuilding || null;
  const pavilionStyle = modelConfig?.pavilionStyle || 'gaddafi';
  const isTwoTone = modelConfig?.colorScheme === 'twoToneGreenWhite';

  const selectedSeg = segments.find((s) => s.id === selectedId) || null;

  return (
    <>
      <color attach="background" args={['#020617']} />
      <ambientLight intensity={0.75} />
      <directionalLight position={[80, 160, 60]} intensity={1.35} />
      <directionalLight position={[-100, 80, -80]} intensity={0.45} />

      <Field />

      {segments.map((seg) => {
        const isSelected = seg.id === selectedId;
        const isHovered = seg.id === hoverId;
        const showingIndividualSeats = Boolean(
          showStandSeats && isSelected && seatPlacements.length > 0
        );
        const matchesTier =
          !highlightTier ||
          (Array.isArray(highlightTier)
            ? highlightTier.includes(seg.tier)
            : highlightTier === seg.tier);
        // When zoomed into individual seats of one stand, dim non-selected neighboring stands
        // (matching seat hover1.jpeg) so the active stand's chairs pop dramatically!
        const dimmed = showStandSeats
          ? !isSelected && !isHovered
          : !isSelected && !isHovered && !matchesTier;

        if (seg.id === 'main-pavilion') {
          return (
            <MainPavilion
              key={seg.id}
              seg={seg}
              style={pavilionStyle}
              dimmed={dimmed}
              isSelected={isSelected}
              isHovered={isHovered}
              showingIndividualSeats={showingIndividualSeats}
              onSelect={onSelect}
              onHover={setHoverId}
            />
          );
        }
        if (pavilionStyle === 'multan' && seg.id === 'waqar-younis') {
          return (
            <MainPavilion
              key={seg.id}
              seg={seg}
              style="multan-north"
              dimmed={dimmed}
              isSelected={isSelected}
              isHovered={isHovered}
              showingIndividualSeats={showingIndividualSeats}
              onSelect={onSelect}
              onHover={setHoverId}
            />
          );
        }
        if (pavilionStyle === 'rawalpindi' && seg.id === 'shell-end-pavilion') {
          return (
            <MainPavilion
              key={seg.id}
              seg={seg}
              style="rawalpindi-shell"
              dimmed={dimmed}
              isSelected={isSelected}
              isHovered={isHovered}
              showingIndividualSeats={showingIndividualSeats}
              onSelect={onSelect}
              onHover={setHoverId}
            />
          );
        }
        return (
          <Stand
            key={seg.id}
            seg={seg}
            isTwoTone={isTwoTone}
            modelConfig={modelConfig}
            dimmed={dimmed}
            isSelected={isSelected}
            isHovered={isHovered}
            showingIndividualSeats={showingIndividualSeats}
            onSelect={onSelect}
            onHover={setHoverId}
          />
        );
      })}

      {showStandSeats && selectedSeg && seatPlacements.length > 0 && (
        <StandSeats3D
          seg={selectedSeg}
          stadiumId={stadiumId}
          placements={seatPlacements}
          selectedSeatUids={selectedSeatUids}
          hoveredSeatUid={hoveredSeatUid}
          atLimit={atLimit}
          onToggleSeat={onToggleSeat}
          onHoverSeat={onHoverSeat}
        />
      )}

      {farEndBuilding && (
        <FarEndPavilion
          seg={farEndSeg}
          angle={farEndBuilding.angle}
          width={farEndBuilding.width}
          height={farEndBuilding.height}
          depth={farEndBuilding.depth}
          isSelected={selectedId === 'far-end-pavilion'}
          isHovered={hoverId === 'far-end-pavilion'}
          showingIndividualSeats={Boolean(
            showStandSeats && selectedId === 'far-end-pavilion' && seatPlacements.length > 0
          )}
          onSelect={onSelect}
          onHover={setHoverId}
        />
      )}

      {screens.map((scr) => (
        <DigitalScreen key={scr.id} screen={scr} />
      ))}

      {floodlightAngles.map((a) => (
        <Floodlight key={a} angle={a} />
      ))}

      <LabelProjector
        segments={showLabels ? segments : []}
        screens={showLabels ? screens : []}
        labelRefs={labelRefs}
        hoveredSeatPos={hoveredSeatPos}
        seatTooltipRef={seatTooltipRef}
      />

      <OrbitControls
        makeDefault
        enableDamping
        target={[0, 0, 0]}
        minDistance={8}
        maxDistance={420}
        maxPolarAngle={Math.PI / 2.05}
      />
      <CameraRig view={view} />
    </>
  );
}

export default function Stadium3D({
  stadium,
  selectedId,
  onSelect,
  highlightTier,
  height = 500,
  onExploreSeats,
  seating: externalSeating,
  selectedSeats: externalSelectedSeats,
  maxSeats = MAX_SEATS_PER_BOOKING,
  onToggleSeat: externalToggleSeat,
  onHoverSeat,
}) {
  const segments = useMemo(() => computeSegments(stadium.layout), [stadium]);
  const farEndSeg = useMemo(() => {
    const fb = stadium.modelConfig?.farEndBuilding;
    if (!fb) return null;
    const isKarachi = stadium.id === 'national-stadium-karachi';
    return {
      id: 'far-end-pavilion',
      name: isKarachi ? 'Opposite Pavilion' : 'Far End Pavilion',
      tier: 'pavilion',
      mid: fb.angle,
      start: fb.angle - 14,
      end: fb.angle + 14,
      sweep: 28,
      gate: null,
      note: isKarachi
        ? 'Opposite pavilion building at the Scoreboard / Media End.'
        : 'Far End Pavilion (Far End Box/Seat) between Entrance A and Entrance B.',
    };
  }, [stadium]);
  const screens = stadium.modelConfig?.screens || [];
  const [showLabels, setShowLabels] = useState(true);
  const [view, setView] = useState(null);
  const [hoverId, setHoverId] = useState(null);
  const [hoveredSeatState, setHoveredSeatState] = useState(null); // { seat, placement }
  const [lastInteractedPlacement, setLastInteractedPlacement] = useState(null);
  const [standSeatsVisible, setStandSeatsVisible] = useState(
    () => Boolean(selectedId && Array.isArray(externalSelectedSeats) && externalSelectedSeats.length > 0)
  );
  const [internalSelectedSeats, setInternalSelectedSeats] = useState([]);
  const labelRefs = useRef({});
  const seatTooltipRef = useRef(null);

  const selectedSeg =
    segments.find((s) => s.id === selectedId) ||
    (farEndSeg && farEndSeg.id === selectedId ? farEndSeg : null);
  const hoveredSeg =
    segments.find((s) => s.id === hoverId) ||
    (farEndSeg && farEndSeg.id === hoverId ? farEndSeg : null);
  const hoveredTierMeta = hoveredSeg ? getTierMeta(stadium.id, hoveredSeg.tier) : null;

  // Always have seating data ready even when Stadium3D is rendered on Homepage (/) or /stadiums
  const fallbackSeating = useMemo(() => {
    if (externalSeating || !selectedSeg) return null;
    return generateEnclosureSeating({
      stadium,
      segment: selectedSeg,
      matchId: 'preview',
      tierKey: selectedSeg.tier,
    });
  }, [externalSeating, stadium, selectedSeg]);

  const activeSeating = externalSeating || fallbackSeating;
  const activeSelectedSeats = externalSelectedSeats ?? internalSelectedSeats;
  const selectedSeatUids = useMemo(
    () => new Set(activeSelectedSeats.map((s) => s.uid)),
    [activeSelectedSeats]
  );
  const atLimit = activeSelectedSeats.length >= maxSeats;

  const seatPlacements = useMemo(
    () => computeStandSeatPlacements(selectedSeg, activeSeating, stadium.id),
    [selectedSeg, activeSeating, stadium.id]
  );

  const prevStadiumIdRef = useRef(stadium.id);

  useEffect(() => {
    if (prevStadiumIdRef.current !== stadium.id) {
      prevStadiumIdRef.current = stadium.id;
      setView({ ...OVERVIEW, key: Date.now() });
      setHoverId(null);
      setHoveredSeatState(null);
      setLastInteractedPlacement(null);
      setStandSeatsVisible(false);
      setInternalSelectedSeats([]);
    } else if (selectedSeg && standSeatsVisible) {
      focusOnStand(selectedSeg);
    } else {
      setView({ ...OVERVIEW, key: Date.now() });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stadium.id]);

  useEffect(() => {
    setHoveredSeatState(null);
    setLastInteractedPlacement(null);
    if (!externalSelectedSeats) {
      setInternalSelectedSeats([]);
    }
    // Only reset when the selected stand changes (not when seats are toggled)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  // Smoothly zoom camera right onto the clicked stand so every separated 3D bucket seat is large & clear
  const focusOnStand = (seg) => {
    if (!seg) return;
    if (
      seg.id === 'main-pavilion' ||
      (stadium.id === 'multan-cricket-stadium' && seg.id === 'waqar-younis') ||
      (stadium.id === 'rawalpindi-cricket-stadium' && seg.id === 'shell-end-pavilion')
    ) {
      setView({
        pos: polar3(48, seg.mid, 22),
        target: polar3(84, seg.mid, 14),
        key: Date.now(),
      });
      return;
    }
    if (seg.id === 'far-end-pavilion') {
      setView({
        pos: polar3(60, seg.mid, 24),
        target: polar3(STAND_BACK + 4, seg.mid, 13),
        key: Date.now(),
      });
      return;
    }
    setView({
      pos: polar3(52, seg.mid, 27),
      target: polar3(90, seg.mid, 7.5),
      key: Date.now(),
    });
  };

  const handleStandSelect = (seg) => {
    onSelect?.(seg);
    setHoverId(null);
    setHoveredSeatState(null);
    setStandSeatsVisible(true);
    focusOnStand(seg);
  };

  const handleSeatHover = (seat, placement, leftUid) => {
    if (seat) {
      setHoveredSeatState({ seat, placement });
      if (placement) setLastInteractedPlacement(placement);
      onHoverSeat?.(seat);
    } else if (!leftUid || hoveredSeatState?.seat?.uid === leftUid) {
      setHoveredSeatState(null);
    }
  };

  const handleSeatToggle = (seat) => {
    // Clicking a 3D seat selects/deselects it while MAINTAINING your current 3D camera view
    if (externalToggleSeat) {
      externalToggleSeat(seat);
      return;
    }
    if (seat.status !== 'available') return;
    setInternalSelectedSeats((prev) => {
      const exists = prev.some((s) => s.uid === seat.uid);
      if (exists) return prev.filter((s) => s.uid !== seat.uid);
      if (prev.length >= maxSeats) return prev;
      return [...prev, seat];
    });
  };

  // Camera sits just behind the chosen seat inside the stand looking out over the
  // foreground rows & concrete stairway onto the cricket pitch (matching stadium seat.jpg!)
  const viewFromSeatOrStand = () => {
    const isPav = isPavilionBuildingSegment(selectedSeg, stadium.id);
    if (lastInteractedPlacement && selectedSeg && !isPav) {
      const [sx, sy, sz] = lastInteractedPlacement.position;
      const seatR = Math.hypot(sx, sz);
      const eyeR = Math.min(seatR + 3.2, STAND_BACK - 0.6);
      const terraceY =
        eyeR <= lowerProfile.rEnd
          ? Math.max(0, eyeR - LOWER.rStart) * LOWER.dh
          : lowerProfile.hEnd + Math.max(0, eyeR - lowerProfile.rEnd) * UPPER.dh;
      const eyeY = Math.max(sy + 2.2, terraceY + 1.85);
      const eyePos = polar3(eyeR, lastInteractedPlacement.angleDeg, eyeY);
      const lookTarget = polar3(46, selectedSeg.mid, -7.5);
      setView({
        pos: eyePos,
        target: lookTarget,
        key: Date.now(),
      });
      return;
    }
    if (!selectedSeg) return;
    if (isPav) {
      setView({
        pos: polar3(LOWER.rStart + 1, selectedSeg.mid, 15),
        target: new THREE.Vector3(0, 0, 0),
        key: Date.now(),
      });
      return;
    }
    const r = LOWER.rStart + 10;
    setView({
      pos: polar3(r, selectedSeg.mid, 10 * LOWER.dh + 1.8),
      target: new THREE.Vector3(0, 0, 0),
      key: Date.now(),
    });
  };

  const backToAllSections = () => {
    setStandSeatsVisible(false);
    setHoveredSeatState(null);
    setView({ ...OVERVIEW, key: Date.now() });
  };

  useEffect(
    () => () => {
      document.body.style.cursor = '';
    },
    []
  );

  const hoveredSeat = hoveredSeatState?.seat || null;
  const hoveredSeatPos = hoveredSeatState?.placement?.position || null;
  const hoveredSeatStatus = hoveredSeat
    ? selectedSeatUids.has(hoveredSeat.uid)
      ? 'selected'
      : hoveredSeat.status
    : null;

  return (
    <div
      className="relative select-none overflow-hidden rounded-2xl border border-slate-800 bg-slate-950"
      style={{ height, touchAction: 'none', WebkitTouchCallout: 'none' }}
      onContextMenu={(e) => e.preventDefault()}
      data-testid="stadium-3d-container"
      data-3d-seats-active={standSeatsVisible && seatPlacements.length > 0}
    >
      <Canvas
        camera={{ position: [0, 150, 190], fov: 45, near: 0.5, far: 2000 }}
        dpr={[1, 2]}
        onPointerLeave={() => {
          setHoverId(null);
          setHoveredSeatState(null);
          document.body.style.cursor = '';
        }}
      >
        <Scene
          stadiumId={stadium.id}
          segments={segments}
          farEndSeg={farEndSeg}
          modelConfig={stadium.modelConfig}
          showLabels={showLabels}
          selectedId={selectedId}
          hoverId={hoverId}
          setHoverId={setHoverId}
          highlightTier={highlightTier}
          onSelect={handleStandSelect}
          view={view}
          labelRefs={labelRefs}
          seatPlacements={seatPlacements}
          showStandSeats={standSeatsVisible}
          selectedSeatUids={selectedSeatUids}
          hoveredSeatUid={hoveredSeat?.uid || null}
          hoveredSeatPos={hoveredSeatPos}
          seatTooltipRef={seatTooltipRef}
          atLimit={atLimit}
          onToggleSeat={handleSeatToggle}
          onHoverSeat={handleSeatHover}
        />
      </Canvas>

      {/* Enclosure & digital screen labels */}
      {showLabels && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {segments.map((seg) => {
            const isSelected = seg.id === selectedId;
            const isHovered = seg.id === hoverId;
            const isNarrow = seg.sweep < 10;
            const shortDisplay =
              seg.name === 'Shahid Afridi / Saeed Anwar'
                ? 'Afridi / S. Anwar'
                : seg.name === 'Main Pavilion Building'
                  ? 'Main Pavilion (24 Boxes)'
                  : seg.name;

            let pillClass = 'bg-slate-900/80 text-slate-100';
            if (isHovered) {
              pillClass = 'z-20 bg-yellow-400 text-slate-950 ring-2 ring-white';
            } else if (isSelected) {
              pillClass = 'z-10 bg-white text-slate-900 ring-2 ring-emerald-400';
            }

            return (
              <div
                key={seg.id}
                ref={(el) => {
                  labelRefs.current[seg.id] = el;
                }}
                className={`absolute left-0 top-0 whitespace-nowrap rounded px-1.5 py-0.5 text-[10px] font-semibold shadow ${pillClass} ${
                  isNarrow && !isSelected && !isHovered ? 'opacity-0' : ''
                }`}
                style={{ visibility: 'hidden' }}
              >
                {shortDisplay}
                {seg.gate ? ` · G${seg.gate}` : ''}
              </div>
            );
          })}

          {screens.map((scr) => (
            <div
              key={scr.id}
              ref={(el) => {
                labelRefs.current[scr.id] = el;
              }}
              className="absolute left-0 top-0 whitespace-nowrap rounded border border-sky-400/50 bg-sky-950/90 px-1.5 py-0.5 text-[9.5px] font-semibold text-sky-200 shadow"
              style={{ visibility: 'hidden' }}
            >
              {scr.label}
            </div>
          ))}
        </div>
      )}

      {/* Seat-Anchored Floating Hover Callout (positioned directly above the hovered 3D chair!) */}
      {hoveredSeat && (
        <div
          ref={seatTooltipRef}
          data-testid="stadium3d-seat-tooltip"
          className="pointer-events-none absolute left-0 top-0 z-30 min-w-[175px] rounded-xl border border-yellow-400/70 bg-slate-950/95 px-3 py-2 text-center shadow-2xl backdrop-blur-md"
          style={{ visibility: 'hidden' }}
        >
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-300">
            ROW {hoveredSeat.row} · SEAT {hoveredSeat.number}
          </p>
          <p className="mt-0.5 font-display text-lg font-extrabold leading-tight text-white">
            PKR {hoveredSeat.unitPrice.toLocaleString()}
          </p>
          <div className="mt-1 flex items-center justify-center gap-1.5 text-[10px] font-semibold">
            <span
              className={`h-2 w-2 rounded-full ${
                hoveredSeatStatus === 'selected'
                  ? 'bg-yellow-400'
                  : hoveredSeatStatus === 'booked'
                    ? 'bg-slate-400'
                    : hoveredSeatStatus === 'unavailable'
                      ? 'bg-red-500'
                      : 'bg-green-400'
              }`}
            />
            <span
              className={
                hoveredSeatStatus === 'selected'
                  ? 'text-yellow-300'
                  : hoveredSeatStatus === 'booked'
                    ? 'text-slate-400'
                    : hoveredSeatStatus === 'unavailable'
                      ? 'text-red-300'
                      : 'text-emerald-300'
              }
            >
              {hoveredSeatStatus === 'selected'
                ? 'Selected · Click to remove'
                : hoveredSeatStatus === 'booked'
                  ? 'Booked'
                  : hoveredSeatStatus === 'unavailable'
                    ? 'Temporarily Unavailable'
                    : 'Available · Click to select'}
            </span>
          </div>
          <p className="mt-0.5 text-[9.5px] text-slate-400">
            {hoveredSeat.enclosureName} · {hoveredSeat.id} (Demo)
          </p>
        </div>
      )}

      {/* Stand Hover Tooltip (shown when hovering a stand in bowl overview) */}
      {!hoveredSeat && hoveredSeg && hoveredTierMeta && (
        <div
          data-testid="stadium3d-hover-tooltip"
          className="pointer-events-none absolute left-1/2 top-14 z-30 w-64 -translate-x-1/2 rounded-xl border border-yellow-400/50 bg-slate-950/95 px-3.5 py-2.5 shadow-2xl backdrop-blur-md"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-yellow-300">
              <span
                className="h-2.5 w-2.5 rounded-sm border border-white/25"
                style={{ backgroundColor: hoveredSeg.seatColor || hoveredTierMeta.hex }}
              />
              {hoveredTierMeta.label}
            </span>
            <span className="text-[10px] font-semibold text-emerald-300">
              PKR {getDemoUnitPrice(stadium.id, hoveredSeg.tier).toLocaleString()} (Demo)
            </span>
          </div>
          <p className="mt-1 font-display text-sm font-bold text-white">{hoveredSeg.name}</p>
          <div className="mt-1 flex items-center justify-between text-[11px] text-slate-300">
            <span className="inline-flex items-center gap-1">
              <DoorOpen className="h-3 w-3 text-emerald-400" />
              {hoveredSeg.gate
                ? `Gate ${hoveredSeg.gate}`
                : hoveredSeg.id === 'main-pavilion'
                  ? 'Pavilion / Boxes'
                  : 'Gate TBA'}
            </span>
            <span className="text-[10px] text-slate-400">Click to open 3D seats</span>
          </div>
        </div>
      )}

      {/* Top Overlay Controls */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-wrap items-start justify-between gap-2 p-3">
        <div className="pointer-events-auto flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setShowLabels((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/90 px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 hover:text-white"
          >
            <Tag className="h-3.5 w-3.5 text-emerald-400" />
            {showLabels ? 'Hide labels' : 'Show labels'}
          </button>

          {selectedSeg && (
            <button
              type="button"
              onClick={() => {
                setStandSeatsVisible(true);
                focusOnStand(selectedSeg);
              }}
              data-testid="stadium3d-focus-seats-btn"
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/50 bg-emerald-950/90 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-900 hover:text-white"
            >
              <Crosshair className="h-3.5 w-3.5 text-emerald-400" />
              Focus Stand Seats
            </button>
          )}
        </div>

        <div className="pointer-events-auto flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={viewFromSeatOrStand}
            disabled={!selectedSeg}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-2.5 py-1.5 text-[11px] font-semibold text-slate-950 hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
          >
            <Eye className="h-3.5 w-3.5" />
            {lastInteractedPlacement
              ? `View from Seat ${lastInteractedPlacement.seat.id}`
              : 'View from stand'}
          </button>
          <button
            type="button"
            onClick={backToAllSections}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/90 px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5 text-emerald-400" />
            Overview
          </button>
        </div>
      </div>

      {/* Bottom Velmora-Park Style HUD Bar */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950 via-slate-950/92 to-transparent px-3 pb-2.5 pt-8">
        {selectedSeg && (
          <div className="pointer-events-auto mb-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-700/80 bg-slate-900/95 px-3 py-2 shadow-lg backdrop-blur-md">
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              {standSeatsVisible && (
                <button
                  type="button"
                  onClick={backToAllSections}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-[11px] font-semibold text-slate-300 hover:border-slate-500 hover:text-white"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  All sections
                </button>
              )}
              <div>
                <p className="font-display text-xs font-bold text-white">
                  {selectedSeg.name}
                  <span className="ml-1.5 font-sans text-[11px] font-normal text-slate-400">
                    {getTierMeta(stadium.id, selectedSeg.tier).label}
                    {selectedSeg.gate ? ` · Gate ${selectedSeg.gate}` : ''}
                  </span>
                </p>
                {activeSeating && (
                  <p className="text-[10px] text-slate-400">
                    {Math.max(0, activeSeating.availableSeats - activeSelectedSeats.length)} demo
                    seats open from PKR {activeSeating.unitPrice.toLocaleString()}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {standSeatsVisible ? (
                <span className="inline-flex items-center gap-2 text-[10px] text-slate-300">
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-xs bg-green-500" />
                    Open
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-xs bg-yellow-400" />
                    Selected ({activeSelectedSeats.length})
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-xs bg-slate-500" />
                    Booked
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-xs bg-red-500" />
                    Unavail.
                  </span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-300">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  Click any stand to inspect seats
                </span>
              )}

              {onExploreSeats && (
                <button
                  type="button"
                  onClick={onExploreSeats}
                  data-testid="stadium3d-explore-seats-btn"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-[11px] font-bold text-slate-950 transition hover:bg-emerald-400"
                >
                  <Armchair className="h-3.5 w-3.5" />
                  Explore Seats
                </button>
              )}
            </div>
          </div>
        )}

        <p className="text-[10px] leading-snug text-slate-400">
          {standSeatsVisible
            ? 'Hover (or hold on mobile) any seat for details · Click/tap green seats to select · Drag to rotate.'
            : 'Hover (or tap & hold on mobile) any stand for info · Click/tap a stand to open 3D seats · Drag to rotate.'}
        </p>
      </div>
    </div>
  );
}

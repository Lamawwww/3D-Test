import React, { useRef, useState, useCallback, useEffect } from 'react';
import { Canvas, useThree, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, ContactShadows, Text, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

// ===== Draggable wrapper — raycasts against the floor plane =====
function DraggableFurniture({ item, isSelected, onClick, onDrag, children, orbitRef }) {
  const groupRef = useRef();
  const { camera, raycaster, gl } = useThree();
  const [dragging, setDragging] = useState(false);
  const [hovered, setHovered] = useState(false);
  const floorPlane = useRef(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0));
  const offset = useRef(new THREE.Vector3());
  const intersection = useRef(new THREE.Vector3());

  const rotation = (item.rotation || 0) * Math.PI / 180;

  const onPointerDown = useCallback((e) => {
    e.stopPropagation();
    onClick(item);

    // Compute offset between object position and pointer hit on floor
    raycaster.ray.intersectPlane(floorPlane.current, intersection.current);
    offset.current.set(
      intersection.current.x - item.x,
      0,
      intersection.current.z - item.y
    );
    setDragging(true);

    // Disable orbit controls while dragging
    if (orbitRef.current) orbitRef.current.enabled = false;
    gl.domElement.style.cursor = 'grabbing';
  }, [item, onClick, raycaster, gl, orbitRef]);

  const onPointerUp = useCallback(() => {
    if (dragging) {
      setDragging(false);
      if (orbitRef.current) orbitRef.current.enabled = true;
      gl.domElement.style.cursor = 'auto';
    }
  }, [dragging, gl, orbitRef]);

  useFrame(() => {
    if (!dragging) return;
    raycaster.ray.intersectPlane(floorPlane.current, intersection.current);
    const newX = Math.round((intersection.current.x - offset.current.x) * 4) / 4;
    const newY = Math.round((intersection.current.z - offset.current.z) * 4) / 4;
    if (Math.abs(newX - item.x) > 0.01 || Math.abs(newY - item.y) > 0.01) {
      onDrag(item.id, { x: newX, y: newY });
    }
  });

  // Listen for global pointer-up to end drag even if pointer leaves the object
  useEffect(() => {
    const handleUp = () => {
      if (dragging) {
        setDragging(false);
        if (orbitRef.current) orbitRef.current.enabled = true;
        gl.domElement.style.cursor = 'auto';
      }
    };
    gl.domElement.addEventListener('pointerup', handleUp);
    return () => gl.domElement.removeEventListener('pointerup', handleUp);
  }, [dragging, gl, orbitRef]);

  return (
    <group
      ref={groupRef}
      position={[item.x, 0, item.y]}
      rotation={[0, -rotation, 0]}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerOver={(e) => { e.stopPropagation(); setHovered(true); gl.domElement.style.cursor = 'grab'; }}
      onPointerOut={() => { setHovered(false); if (!dragging) gl.domElement.style.cursor = 'auto'; }}
    >
      {children}

      {/* Selection / hover highlight ring on floor */}
      {(isSelected || hovered) && (
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[
            Math.max(item.width, item.depth) * 0.55,
            Math.max(item.width, item.depth) * 0.62,
            32
          ]} />
          <meshBasicMaterial color={isSelected ? '#3b82f6' : '#60a5fa'} transparent opacity={0.6} side={THREE.DoubleSide} />
        </mesh>
      )}

      {/* Selection box outline */}
      {isSelected && (
        <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[item.width + 0.15, item.depth + 0.15]} />
          <meshBasicMaterial color="#3b82f6" transparent opacity={0.12} />
        </mesh>
      )}

      {/* Label */}
      {(isSelected || hovered) && (
        <Text
          position={[0, item.height + 0.35, 0]}
          fontSize={0.18}
          color="#fff"
          anchorX="center"
          anchorY="bottom"
          outlineWidth={0.015}
          outlineColor="#000"
          font={undefined}
        >
          {item.name}
        </Text>
      )}
    </group>
  );
}

// ================================================================
// REALISTIC 3D FURNITURE MODELS
// ================================================================

function SofaModel({ w, h, d, color }) {
  const cushionColor = adjustColor(color, 10);
  const legColor = '#3d3225';
  const legH = 0.08;
  return (
    <group>
      {/* Legs */}
      {[[-1,-1],[1,-1],[-1,1],[1,1]].map(([lx,lz],i) => (
        <mesh key={i} position={[lx*(w/2-0.08), legH/2, lz*(d/2-0.08)]} castShadow>
          <cylinderGeometry args={[0.025, 0.03, legH, 8]} />
          <meshStandardMaterial color={legColor} roughness={0.4} metalness={0.2} />
        </mesh>
      ))}
      {/* Base frame */}
      <RoundedBox args={[w - 0.04, 0.12, d * 0.82]} radius={0.03} position={[0, legH + 0.06, 0.04]} castShadow>
        <meshStandardMaterial color={color} roughness={0.88} />
      </RoundedBox>
      {/* Backrest */}
      <RoundedBox args={[w - 0.02, h * 0.55, 0.18]} radius={0.04} position={[0, legH + 0.12 + h*0.275, -d/2 + 0.11]} castShadow>
        <meshStandardMaterial color={color} roughness={0.85} />
      </RoundedBox>
      {/* Left armrest */}
      <RoundedBox args={[0.14, h * 0.38, d * 0.75]} radius={0.035} position={[-w/2 + 0.09, legH + 0.12 + h*0.19, 0.02]} castShadow>
        <meshStandardMaterial color={color} roughness={0.85} />
      </RoundedBox>
      {/* Right armrest */}
      <RoundedBox args={[0.14, h * 0.38, d * 0.75]} radius={0.035} position={[w/2 - 0.09, legH + 0.12 + h*0.19, 0.02]} castShadow>
        <meshStandardMaterial color={color} roughness={0.85} />
      </RoundedBox>
      {/* Seat cushions */}
      {[-1, 1].map((side, i) => (
        <RoundedBox key={i} args={[(w/2 - 0.22), 0.14, d * 0.55]} radius={0.04} position={[side * (w/4 - 0.02), legH + 0.19, 0.06]} castShadow>
          <meshStandardMaterial color={cushionColor} roughness={0.92} />
        </RoundedBox>
      ))}
      {/* Back cushions */}
      {[-1, 1].map((side, i) => (
        <RoundedBox key={`bc${i}`} args={[(w/2 - 0.24), h * 0.32, 0.14]} radius={0.04} position={[side * (w/4 - 0.02), legH + 0.32, -d/2 + 0.2]} castShadow>
          <meshStandardMaterial color={cushionColor} roughness={0.92} />
        </RoundedBox>
      ))}
    </group>
  );
}

function ArmchairModel({ w, h, d, color }) {
  const legColor = '#3d3225';
  const legH = 0.08;
  return (
    <group>
      {[[-1,-1],[1,-1],[-1,1],[1,1]].map(([lx,lz],i) => (
        <mesh key={i} position={[lx*(w/2-0.07), legH/2, lz*(d/2-0.07)]} castShadow>
          <cylinderGeometry args={[0.022, 0.028, legH, 8]} />
          <meshStandardMaterial color={legColor} roughness={0.4} metalness={0.2} />
        </mesh>
      ))}
      <RoundedBox args={[w - 0.04, 0.1, d * 0.8]} radius={0.03} position={[0, legH + 0.05, 0.02]} castShadow>
        <meshStandardMaterial color={color} roughness={0.88} />
      </RoundedBox>
      <RoundedBox args={[w - 0.02, h * 0.52, 0.16]} radius={0.04} position={[0, legH + 0.1 + h*0.26, -d/2 + 0.1]} castShadow>
        <meshStandardMaterial color={color} roughness={0.85} />
      </RoundedBox>
      <RoundedBox args={[0.12, h * 0.35, d * 0.7]} radius={0.03} position={[-w/2 + 0.08, legH + 0.1 + h*0.175, 0.02]} castShadow>
        <meshStandardMaterial color={color} roughness={0.85} />
      </RoundedBox>
      <RoundedBox args={[0.12, h * 0.35, d * 0.7]} radius={0.03} position={[w/2 - 0.08, legH + 0.1 + h*0.175, 0.02]} castShadow>
        <meshStandardMaterial color={color} roughness={0.85} />
      </RoundedBox>
      {/* Seat cushion */}
      <RoundedBox args={[w - 0.26, 0.13, d * 0.55]} radius={0.04} position={[0, legH + 0.16, 0.04]} castShadow>
        <meshStandardMaterial color={adjustColor(color, 8)} roughness={0.92} />
      </RoundedBox>
      {/* Back cushion */}
      <RoundedBox args={[w - 0.28, h * 0.3, 0.12]} radius={0.04} position={[0, legH + 0.28, -d/2 + 0.18]} castShadow>
        <meshStandardMaterial color={adjustColor(color, 8)} roughness={0.92} />
      </RoundedBox>
    </group>
  );
}

function BedModel({ w, h, d, color }) {
  const sheetColor = '#f0ece4';
  const pillowColor = '#ffffff';
  const blanketColor = '#c4b5a2';
  return (
    <group>
      {/* Frame base */}
      <RoundedBox args={[w + 0.06, 0.22, d + 0.06]} radius={0.02} position={[0, 0.11, 0]} castShadow>
        <meshStandardMaterial color={color} roughness={0.55} />
      </RoundedBox>
      {/* Slats */}
      <mesh position={[0, 0.22, 0]} castShadow>
        <boxGeometry args={[w - 0.04, 0.04, d - 0.04]} />
        <meshStandardMaterial color={adjustColor(color, -15)} roughness={0.6} />
      </mesh>
      {/* Mattress */}
      <RoundedBox args={[w - 0.04, 0.2, d - 0.08]} radius={0.06} position={[0, 0.34, 0.01]} castShadow>
        <meshStandardMaterial color={sheetColor} roughness={0.95} />
      </RoundedBox>
      {/* Sheet / blanket */}
      <RoundedBox args={[w - 0.06, 0.04, d * 0.55]} radius={0.015} position={[0, 0.46, d * 0.15]} castShadow>
        <meshStandardMaterial color={blanketColor} roughness={0.9} />
      </RoundedBox>
      {/* Headboard */}
      <RoundedBox args={[w + 0.06, h * 0.85, 0.08]} radius={0.02} position={[0, h * 0.42 + 0.05, -d/2 + 0.02]} castShadow>
        <meshStandardMaterial color={color} roughness={0.45} />
      </RoundedBox>
      {/* Pillows */}
      {w > 1.2 ? (
        <>
          <RoundedBox args={[w * 0.35, 0.1, 0.3]} radius={0.04} position={[-w/4, 0.5, -d/3]} castShadow>
            <meshStandardMaterial color={pillowColor} roughness={0.95} />
          </RoundedBox>
          <RoundedBox args={[w * 0.35, 0.1, 0.3]} radius={0.04} position={[w/4, 0.5, -d/3]} castShadow>
            <meshStandardMaterial color={pillowColor} roughness={0.95} />
          </RoundedBox>
        </>
      ) : (
        <RoundedBox args={[w * 0.6, 0.1, 0.3]} radius={0.04} position={[0, 0.5, -d/3]} castShadow>
          <meshStandardMaterial color={pillowColor} roughness={0.95} />
        </RoundedBox>
      )}
    </group>
  );
}

function TableModel({ w, h, d, color }) {
  const legColor = adjustColor(color, -20);
  const topThick = 0.045;
  return (
    <group>
      <RoundedBox args={[w, topThick, d]} radius={0.012} position={[0, h - topThick/2, 0]} castShadow>
        <meshStandardMaterial color={color} roughness={0.35} metalness={0.05} />
      </RoundedBox>
      <mesh position={[0, h - topThick - 0.04, 0]} castShadow>
        <boxGeometry args={[w - 0.12, 0.06, d - 0.12]} />
        <meshStandardMaterial color={legColor} roughness={0.5} />
      </mesh>
      {[[-1,-1],[1,-1],[-1,1],[1,1]].map(([lx,lz],i) => (
        <mesh key={i} position={[lx*(w/2-0.06), (h - topThick - 0.04)/2, lz*(d/2-0.06)]} castShadow>
          <cylinderGeometry args={[0.025, 0.035, h - topThick - 0.04, 8]} />
          <meshStandardMaterial color={legColor} roughness={0.45} />
        </mesh>
      ))}
    </group>
  );
}

function CoffeeTableModel({ w, h, d, color }) {
  const topThick = 0.035;
  return (
    <group>
      <RoundedBox args={[w, topThick, d]} radius={0.01} position={[0, h - topThick/2, 0]} castShadow>
        <meshStandardMaterial color={color} roughness={0.3} metalness={0.05} />
      </RoundedBox>
      <mesh position={[0, h * 0.3, 0]} castShadow>
        <boxGeometry args={[w - 0.08, 0.02, d - 0.08]} />
        <meshStandardMaterial color={color} roughness={0.4} />
      </mesh>
      {[[-1,-1],[1,-1],[-1,1],[1,1]].map(([lx,lz],i) => (
        <mesh key={i} position={[lx*(w/2-0.05), h/2, lz*(d/2-0.05)]} castShadow>
          <cylinderGeometry args={[0.015, 0.015, h, 8]} />
          <meshStandardMaterial color="#444" metalness={0.7} roughness={0.25} />
        </mesh>
      ))}
    </group>
  );
}

function ChairModel({ w, h, d, color }) {
  const seatH = h * 0.48;
  const legColor = adjustColor(color, -25);
  return (
    <group>
      {[[-1,-1],[1,-1],[-1,1],[1,1]].map(([lx,lz],i) => (
        <mesh key={i} position={[lx*(w/2-0.05), seatH/2, lz*(d/2-0.05)]} castShadow>
          <cylinderGeometry args={[0.018, 0.022, seatH, 8]} />
          <meshStandardMaterial color={legColor} roughness={0.4} />
        </mesh>
      ))}
      <RoundedBox args={[w * 0.88, 0.04, d * 0.85]} radius={0.015} position={[0, seatH, 0.01]} castShadow>
        <meshStandardMaterial color={color} roughness={0.7} />
      </RoundedBox>
      <RoundedBox args={[w * 0.78, 0.035, d * 0.7]} radius={0.015} position={[0, seatH + 0.035, 0.02]} castShadow>
        <meshStandardMaterial color={adjustColor(color, 12)} roughness={0.92} />
      </RoundedBox>
      <mesh position={[-w/2 + 0.06, (seatH + h)/2, -d/2 + 0.04]} castShadow>
        <cylinderGeometry args={[0.015, 0.018, h - seatH, 8]} />
        <meshStandardMaterial color={legColor} roughness={0.4} />
      </mesh>
      <mesh position={[w/2 - 0.06, (seatH + h)/2, -d/2 + 0.04]} castShadow>
        <cylinderGeometry args={[0.015, 0.018, h - seatH, 8]} />
        <meshStandardMaterial color={legColor} roughness={0.4} />
      </mesh>
      <RoundedBox args={[w * 0.82, h * 0.35, 0.035]} radius={0.012} position={[0, seatH + (h - seatH) * 0.55, -d/2 + 0.04]} castShadow>
        <meshStandardMaterial color={color} roughness={0.65} />
      </RoundedBox>
    </group>
  );
}

function OfficeChairModel({ w, h, d, color }) {
  const seatH = h * 0.45;
  return (
    <group>
      {[0, 72, 144, 216, 288].map((angle, i) => {
        const rad = angle * Math.PI / 180;
        return (
          <mesh key={i} position={[Math.sin(rad) * 0.22, 0.025, Math.cos(rad) * 0.22]} rotation={[0, rad, Math.PI/2]} castShadow>
            <cylinderGeometry args={[0.012, 0.012, 0.44, 6]} />
            <meshStandardMaterial color="#333" metalness={0.7} roughness={0.3} />
          </mesh>
        );
      })}
      {[0, 72, 144, 216, 288].map((angle, i) => {
        const rad = angle * Math.PI / 180;
        return (
          <mesh key={`c${i}`} position={[Math.sin(rad) * 0.22, 0.015, Math.cos(rad) * 0.22]}>
            <sphereGeometry args={[0.018, 8, 8]} />
            <meshStandardMaterial color="#222" metalness={0.5} roughness={0.3} />
          </mesh>
        );
      })}
      <mesh position={[0, seatH * 0.4, 0]} castShadow>
        <cylinderGeometry args={[0.025, 0.03, seatH * 0.65, 12]} />
        <meshStandardMaterial color="#444" metalness={0.6} roughness={0.3} />
      </mesh>
      <RoundedBox args={[w * 0.92, 0.08, d * 0.85]} radius={0.025} position={[0, seatH, 0.02]} castShadow>
        <meshStandardMaterial color={color} roughness={0.88} />
      </RoundedBox>
      <RoundedBox args={[w * 0.85, h * 0.42, 0.06]} radius={0.025} position={[0, seatH + h * 0.28, -d/2 + 0.06]} castShadow>
        <meshStandardMaterial color={color} roughness={0.85} />
      </RoundedBox>
      <mesh position={[-w/2 + 0.06, seatH + 0.12, 0]} castShadow>
        <boxGeometry args={[0.04, 0.03, d * 0.5]} />
        <meshStandardMaterial color="#444" metalness={0.4} roughness={0.4} />
      </mesh>
      <mesh position={[w/2 - 0.06, seatH + 0.12, 0]} castShadow>
        <boxGeometry args={[0.04, 0.03, d * 0.5]} />
        <meshStandardMaterial color="#444" metalness={0.4} roughness={0.4} />
      </mesh>
    </group>
  );
}

function WardrobeModel({ w, h, d, color }) {
  return (
    <group>
      <RoundedBox args={[w, h, d]} radius={0.015} position={[0, h/2, 0]} castShadow>
        <meshStandardMaterial color={color} roughness={0.55} />
      </RoundedBox>
      <mesh position={[0, h/2, d/2 + 0.003]}>
        <boxGeometry args={[0.008, h * 0.92, 0.002]} />
        <meshStandardMaterial color={adjustColor(color, -30)} />
      </mesh>
      <mesh position={[-w/4, h/2, d/2 + 0.004]}>
        <boxGeometry args={[w/2 - 0.08, h - 0.12, 0.004]} />
        <meshStandardMaterial color={adjustColor(color, 5)} roughness={0.5} />
      </mesh>
      <mesh position={[w/4, h/2, d/2 + 0.004]}>
        <boxGeometry args={[w/2 - 0.08, h - 0.12, 0.004]} />
        <meshStandardMaterial color={adjustColor(color, 5)} roughness={0.5} />
      </mesh>
      <mesh position={[-0.04, h/2, d/2 + 0.02]} castShadow>
        <cylinderGeometry args={[0.008, 0.008, 0.1, 8]} />
        <meshStandardMaterial color="#aaa" metalness={0.85} roughness={0.15} />
      </mesh>
      <mesh position={[0.04, h/2, d/2 + 0.02]} castShadow>
        <cylinderGeometry args={[0.008, 0.008, 0.1, 8]} />
        <meshStandardMaterial color="#aaa" metalness={0.85} roughness={0.15} />
      </mesh>
      <mesh position={[0, h + 0.015, 0]} castShadow>
        <boxGeometry args={[w + 0.04, 0.03, d + 0.02]} />
        <meshStandardMaterial color={adjustColor(color, -10)} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.03, 0]} castShadow>
        <boxGeometry args={[w + 0.02, 0.06, d + 0.01]} />
        <meshStandardMaterial color={adjustColor(color, -15)} roughness={0.5} />
      </mesh>
    </group>
  );
}

function BookshelfModel({ w, h, d, color }) {
  const shelves = 4;
  const bookColors = ['#8B4513', '#2F4F4F', '#800020', '#1a3a5c', '#4a6741', '#6b3a3a'];
  return (
    <group>
      <mesh position={[-w/2 + 0.015, h/2, 0]} castShadow>
        <boxGeometry args={[0.03, h, d]} />
        <meshStandardMaterial color={color} roughness={0.55} />
      </mesh>
      <mesh position={[w/2 - 0.015, h/2, 0]} castShadow>
        <boxGeometry args={[0.03, h, d]} />
        <meshStandardMaterial color={color} roughness={0.55} />
      </mesh>
      <mesh position={[0, h/2, -d/2 + 0.008]}>
        <boxGeometry args={[w - 0.06, h, 0.015]} />
        <meshStandardMaterial color={adjustColor(color, -10)} roughness={0.6} />
      </mesh>
      {Array.from({ length: shelves + 1 }).map((_, i) => {
        const sy = (h / shelves) * i;
        return (
          <mesh key={i} position={[0, sy + 0.01, 0]} castShadow>
            <boxGeometry args={[w - 0.06, 0.025, d - 0.01]} />
            <meshStandardMaterial color={color} roughness={0.55} />
          </mesh>
        );
      })}
      {Array.from({ length: shelves }).map((_, i) => {
        const numBooks = 3 + (i % 3);
        return (
          <group key={`books${i}`}>
            {Array.from({ length: numBooks }).map((_, j) => {
              const bw = 0.03 + (j % 3) * 0.015;
              const bh = (h / shelves) * 0.5 + ((j * 13 + i * 7) % 5) * (h / shelves) * 0.05;
              const xPos = -w/2 + 0.06 + j * 0.07;
              if (xPos > w/2 - 0.08) return null;
              return (
                <mesh key={`b${i}${j}`} position={[xPos, (h/shelves) * i + bh/2 + 0.025, 0]}>
                  <boxGeometry args={[bw, bh, d * 0.7]} />
                  <meshStandardMaterial color={bookColors[(i + j) % bookColors.length]} roughness={0.8} />
                </mesh>
              );
            })}
          </group>
        );
      })}
    </group>
  );
}

function DresserModel({ w, h, d, color }) {
  const drawers = 3;
  return (
    <group>
      <RoundedBox args={[w, h, d]} radius={0.01} position={[0, h/2, 0]} castShadow>
        <meshStandardMaterial color={color} roughness={0.5} />
      </RoundedBox>
      {Array.from({ length: drawers }).map((_, i) => {
        const drawerH = (h - 0.08) / drawers;
        const yPos = 0.04 + drawerH * i + drawerH / 2;
        return (
          <group key={i}>
            <mesh position={[0, yPos, d/2 + 0.005]}>
              <boxGeometry args={[w - 0.06, drawerH - 0.02, 0.008]} />
              <meshStandardMaterial color={adjustColor(color, 8)} roughness={0.45} />
            </mesh>
            <mesh position={[0, yPos, d/2 + 0.018]} castShadow>
              <boxGeometry args={[0.08, 0.015, 0.015]} />
              <meshStandardMaterial color="#aaa" metalness={0.8} roughness={0.2} />
            </mesh>
          </group>
        );
      })}
      {[[-1,-1],[1,-1],[-1,1],[1,1]].map(([lx,lz],i) => (
        <mesh key={i} position={[lx*(w/2-0.05), 0.015, lz*(d/2-0.05)]}>
          <boxGeometry args={[0.04, 0.03, 0.04]} />
          <meshStandardMaterial color={adjustColor(color, -20)} roughness={0.4} />
        </mesh>
      ))}
    </group>
  );
}

function NightstandModel({ w, h, d, color }) {
  return (
    <group>
      <RoundedBox args={[w, h, d]} radius={0.01} position={[0, h/2, 0]} castShadow>
        <meshStandardMaterial color={color} roughness={0.5} />
      </RoundedBox>
      <mesh position={[0, h + 0.005, 0]}>
        <boxGeometry args={[w + 0.02, 0.01, d + 0.02]} />
        <meshStandardMaterial color={adjustColor(color, -5)} roughness={0.35} />
      </mesh>
      <mesh position={[0, h * 0.65, d/2 + 0.004]}>
        <boxGeometry args={[w - 0.06, h * 0.3, 0.006]} />
        <meshStandardMaterial color={adjustColor(color, 8)} roughness={0.45} />
      </mesh>
      <mesh position={[0, h * 0.65, d/2 + 0.015]} castShadow>
        <boxGeometry args={[0.06, 0.012, 0.012]} />
        <meshStandardMaterial color="#aaa" metalness={0.8} roughness={0.2} />
      </mesh>
      <mesh position={[0, h * 0.25, d/2 + 0.004]}>
        <boxGeometry args={[w - 0.06, h * 0.4, 0.006]} />
        <meshStandardMaterial color={adjustColor(color, 5)} roughness={0.45} />
      </mesh>
      <mesh position={[0, h * 0.25, d/2 + 0.015]} castShadow>
        <sphereGeometry args={[0.01, 8, 8]} />
        <meshStandardMaterial color="#aaa" metalness={0.8} roughness={0.2} />
      </mesh>
      {[[-1,-1],[1,-1],[-1,1],[1,1]].map(([lx,lz],i) => (
        <mesh key={i} position={[lx*(w/2-0.03), 0.02, lz*(d/2-0.03)]}>
          <boxGeometry args={[0.03, 0.04, 0.03]} />
          <meshStandardMaterial color={adjustColor(color, -20)} roughness={0.4} />
        </mesh>
      ))}
    </group>
  );
}

function TVStandModel({ w, h, d, color }) {
  return (
    <group>
      <RoundedBox args={[w, h, d]} radius={0.012} position={[0, h/2, 0]} castShadow>
        <meshStandardMaterial color={color} roughness={0.4} metalness={0.1} />
      </RoundedBox>
      <mesh position={[0, h + 0.008, 0]}>
        <boxGeometry args={[w + 0.02, 0.015, d + 0.02]} />
        <meshStandardMaterial color={adjustColor(color, -8)} roughness={0.3} />
      </mesh>
      <mesh position={[-w/4, h/2, d/2 + 0.004]}>
        <boxGeometry args={[w/2 - 0.06, h - 0.08, 0.006]} />
        <meshStandardMaterial color={adjustColor(color, 10)} roughness={0.35} />
      </mesh>
      <mesh position={[w/4, h/2, d/2 + 0.004]}>
        <boxGeometry args={[w/2 - 0.06, h - 0.08, 0.006]} />
        <meshStandardMaterial color={adjustColor(color, 10)} roughness={0.35} />
      </mesh>
      {/* TV screen */}
      <mesh position={[0, h + 0.35, -d/4]} castShadow>
        <boxGeometry args={[w * 0.85, 0.5, 0.03]} />
        <meshStandardMaterial color="#111" roughness={0.1} metalness={0.3} />
      </mesh>
      <mesh position={[0, h + 0.06, -d/4]}>
        <boxGeometry args={[0.08, 0.12, 0.04]} />
        <meshStandardMaterial color="#333" metalness={0.5} roughness={0.3} />
      </mesh>
      <mesh position={[0, h + 0.015, -d/4]}>
        <boxGeometry args={[0.25, 0.015, 0.15]} />
        <meshStandardMaterial color="#333" metalness={0.5} roughness={0.3} />
      </mesh>
    </group>
  );
}

function RefrigeratorModel({ w, h, d, color }) {
  return (
    <group>
      <RoundedBox args={[w, h, d]} radius={0.02} position={[0, h/2, 0]} castShadow>
        <meshStandardMaterial color={color} roughness={0.25} metalness={0.65} />
      </RoundedBox>
      <mesh position={[0, h * 0.72, d/2 + 0.003]}>
        <boxGeometry args={[w - 0.04, 0.008, 0.002]} />
        <meshStandardMaterial color={adjustColor(color, -20)} />
      </mesh>
      <group position={[w/2 - 0.06, h * 0.5, d/2 + 0.025]}>
        <mesh>
          <boxGeometry args={[0.02, 0.25, 0.02]} />
          <meshStandardMaterial color="#ccc" metalness={0.9} roughness={0.1} />
        </mesh>
      </group>
      <group position={[w/2 - 0.06, h * 0.85, d/2 + 0.025]}>
        <mesh>
          <boxGeometry args={[0.02, 0.12, 0.02]} />
          <meshStandardMaterial color="#ccc" metalness={0.9} roughness={0.1} />
        </mesh>
      </group>
      <mesh position={[0, h * 0.78, d/2 + 0.006]}>
        <boxGeometry args={[0.08, 0.015, 0.001]} />
        <meshStandardMaterial color="#ddd" metalness={0.8} roughness={0.2} />
      </mesh>
    </group>
  );
}

function KitchenCounterModel({ w, h, d, color }) {
  return (
    <group>
      <mesh position={[0, h/2 - 0.015, 0]} castShadow>
        <boxGeometry args={[w, h - 0.03, d]} />
        <meshStandardMaterial color={color} roughness={0.5} />
      </mesh>
      <RoundedBox args={[w + 0.04, 0.05, d + 0.03]} radius={0.008} position={[0, h - 0.01, 0.015]} castShadow>
        <meshStandardMaterial color="#e8e4e0" roughness={0.2} metalness={0.05} />
      </RoundedBox>
      {Array.from({ length: Math.floor(w / 0.5) }).map((_, i) => {
        const xPos = -w/2 + 0.25 + i * 0.5;
        if (xPos > w/2 - 0.15) return null;
        return (
          <group key={i}>
            <mesh position={[xPos, h/2 - 0.05, d/2 + 0.004]}>
              <boxGeometry args={[0.42, h - 0.12, 0.006]} />
              <meshStandardMaterial color={adjustColor(color, 8)} roughness={0.45} />
            </mesh>
            <mesh position={[xPos, h/2 - 0.05, d/2 + 0.015]} castShadow>
              <boxGeometry args={[0.06, 0.015, 0.012]} />
              <meshStandardMaterial color="#aaa" metalness={0.8} roughness={0.2} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

function StoveModel({ w, h, d, color }) {
  return (
    <group>
      <RoundedBox args={[w, h, d]} radius={0.01} position={[0, h/2, 0]} castShadow>
        <meshStandardMaterial color={color} roughness={0.3} metalness={0.4} />
      </RoundedBox>
      <mesh position={[0, h + 0.005, 0]}>
        <boxGeometry args={[w - 0.02, 0.01, d - 0.02]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.1} metalness={0.3} />
      </mesh>
      {[[-1,-1],[1,-1],[-1,1],[1,1]].map(([bx,bz],i) => (
        <mesh key={i} position={[bx * w * 0.22, h + 0.012, bz * d * 0.22]} rotation={[-Math.PI/2, 0, 0]}>
          <ringGeometry args={[0.04, 0.06, 16]} />
          <meshStandardMaterial color="#333" metalness={0.6} roughness={0.3} />
        </mesh>
      ))}
      <mesh position={[0, h * 0.4, d/2 + 0.004]}>
        <boxGeometry args={[w - 0.06, h * 0.55, 0.006]} />
        <meshStandardMaterial color="#222" roughness={0.15} metalness={0.3} />
      </mesh>
      <mesh position={[0, h * 0.45, d/2 + 0.007]}>
        <boxGeometry args={[w * 0.6, h * 0.3, 0.003]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.05} metalness={0.1} transparent opacity={0.7} />
      </mesh>
      <mesh position={[0, h * 0.7, d/2 + 0.025]} castShadow>
        <boxGeometry args={[w * 0.6, 0.02, 0.02]} />
        <meshStandardMaterial color="#ccc" metalness={0.85} roughness={0.15} />
      </mesh>
    </group>
  );
}

function SinkModel({ w, h, d, color }) {
  return (
    <group>
      <mesh position={[0, h/2 - 0.02, 0]} castShadow>
        <boxGeometry args={[w, h - 0.04, d]} />
        <meshStandardMaterial color="#666" roughness={0.5} />
      </mesh>
      <mesh position={[0, h - 0.015, 0]} castShadow>
        <boxGeometry args={[w + 0.02, 0.04, d + 0.02]} />
        <meshStandardMaterial color="#ddd" roughness={0.2} metalness={0.1} />
      </mesh>
      <mesh position={[0, h - 0.01, 0.02]}>
        <boxGeometry args={[w * 0.65, 0.18, d * 0.55]} />
        <meshStandardMaterial color={color} roughness={0.15} metalness={0.3} />
      </mesh>
      <mesh position={[0, h + 0.08, -d/3]} castShadow>
        <cylinderGeometry args={[0.015, 0.02, 0.16, 8]} />
        <meshStandardMaterial color="#ccc" metalness={0.9} roughness={0.1} />
      </mesh>
      <mesh position={[0, h + 0.16, -d/6]} rotation={[0.3, 0, 0]} castShadow>
        <cylinderGeometry args={[0.01, 0.01, 0.15, 8]} />
        <meshStandardMaterial color="#ccc" metalness={0.9} roughness={0.1} />
      </mesh>
    </group>
  );
}

function BathtubModel({ w, h, d, color }) {
  return (
    <group>
      <RoundedBox args={[w, h, d]} radius={0.04} position={[0, h/2, 0]} castShadow>
        <meshStandardMaterial color={color} roughness={0.15} metalness={0.05} />
      </RoundedBox>
      <RoundedBox args={[w - 0.1, h - 0.06, d - 0.1]} radius={0.04} position={[0, h/2 + 0.04, 0]}>
        <meshStandardMaterial color="#e8f4fd" roughness={0.08} metalness={0.05} />
      </RoundedBox>
      <mesh position={[0, h, 0]}>
        <boxGeometry args={[w + 0.02, 0.03, d + 0.02]} />
        <meshStandardMaterial color={color} roughness={0.12} />
      </mesh>
      <mesh position={[0, h + 0.1, -d/2 + 0.1]} castShadow>
        <cylinderGeometry args={[0.02, 0.02, 0.2, 8]} />
        <meshStandardMaterial color="#ccc" metalness={0.9} roughness={0.1} />
      </mesh>
      {[[-1,-1],[1,-1],[-1,1],[1,1]].map(([lx,lz],i) => (
        <mesh key={i} position={[lx*(w/2-0.06), 0.025, lz*(d/2-0.08)]}>
          <sphereGeometry args={[0.035, 8, 8]} />
          <meshStandardMaterial color="#bbb" metalness={0.7} roughness={0.2} />
        </mesh>
      ))}
    </group>
  );
}

function ToiletModel({ w, h, d, color }) {
  return (
    <group>
      <mesh position={[0, 0.12, 0.04]} castShadow>
        <cylinderGeometry args={[w*0.42, w*0.38, 0.24, 20]} />
        <meshStandardMaterial color={color} roughness={0.15} />
      </mesh>
      <mesh position={[0, 0.28, 0.06]} castShadow>
        <sphereGeometry args={[w * 0.38, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color={color} roughness={0.12} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.32, 0.04]} rotation={[-Math.PI/2, 0, 0]}>
        <ringGeometry args={[w * 0.2, w * 0.38, 20]} />
        <meshStandardMaterial color="#f5f5f5" roughness={0.15} side={THREE.DoubleSide} />
      </mesh>
      <RoundedBox args={[w * 0.8, h * 0.65, 0.2]} radius={0.03} position={[0, h * 0.4, -d/2 + 0.1]} castShadow>
        <meshStandardMaterial color={color} roughness={0.15} />
      </RoundedBox>
      <RoundedBox args={[w * 0.82, 0.03, 0.22]} radius={0.01} position={[0, h * 0.73, -d/2 + 0.1]} castShadow>
        <meshStandardMaterial color={color} roughness={0.12} />
      </RoundedBox>
      <mesh position={[0, h * 0.75, -d/2 + 0.1]} castShadow>
        <cylinderGeometry args={[0.025, 0.025, 0.015, 12]} />
        <meshStandardMaterial color="#ddd" metalness={0.7} roughness={0.2} />
      </mesh>
    </group>
  );
}

function BathroomSinkModel({ w, h, d, color }) {
  return (
    <group>
      <mesh position={[0, h * 0.35, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.1, h * 0.7, 12]} />
        <meshStandardMaterial color={color} roughness={0.15} />
      </mesh>
      <RoundedBox args={[w, 0.12, d]} radius={0.04} position={[0, h - 0.06, 0]} castShadow>
        <meshStandardMaterial color={color} roughness={0.12} />
      </RoundedBox>
      <mesh position={[0, h - 0.02, 0]}>
        <cylinderGeometry args={[w * 0.3, w * 0.25, 0.08, 16]} />
        <meshStandardMaterial color="#e8f4fd" roughness={0.08} />
      </mesh>
      <mesh position={[0, h + 0.06, -d/3]} castShadow>
        <cylinderGeometry args={[0.012, 0.015, 0.12, 8]} />
        <meshStandardMaterial color="#ccc" metalness={0.9} roughness={0.1} />
      </mesh>
      <mesh position={[0, h + 0.12, -d/5]} rotation={[0.4, 0, 0]} castShadow>
        <cylinderGeometry args={[0.008, 0.008, 0.1, 8]} />
        <meshStandardMaterial color="#ccc" metalness={0.9} roughness={0.1} />
      </mesh>
    </group>
  );
}

function ShowerModel({ w, h, d, color }) {
  return (
    <group>
      <RoundedBox args={[w, 0.06, d]} radius={0.02} position={[0, 0.03, 0]} castShadow>
        <meshStandardMaterial color={color} roughness={0.1} />
      </RoundedBox>
      <mesh position={[-w/2 + 0.015, h/2, 0]}>
        <boxGeometry args={[0.02, h, d]} />
        <meshStandardMaterial color="#c8e6f0" transparent opacity={0.2} roughness={0.05} />
      </mesh>
      <mesh position={[0, h/2, -d/2 + 0.015]}>
        <boxGeometry args={[w, h, 0.02]} />
        <meshStandardMaterial color="#c8e6f0" transparent opacity={0.2} roughness={0.05} />
      </mesh>
      <mesh position={[-w/2 + 0.01, h, 0]}>
        <boxGeometry args={[0.02, 0.02, d]} />
        <meshStandardMaterial color="#ccc" metalness={0.8} roughness={0.2} />
      </mesh>
      <mesh position={[0, h, -d/2 + 0.01]}>
        <boxGeometry args={[w, 0.02, 0.02]} />
        <meshStandardMaterial color="#ccc" metalness={0.8} roughness={0.2} />
      </mesh>
      <mesh position={[0, h * 0.6, -d/2 + 0.06]} castShadow>
        <cylinderGeometry args={[0.012, 0.012, h * 0.8, 8]} />
        <meshStandardMaterial color="#ccc" metalness={0.85} roughness={0.15} />
      </mesh>
      <mesh position={[0, h * 0.95, -d/2 + 0.12]} rotation={[0.4, 0, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.04, 0.03, 12]} />
        <meshStandardMaterial color="#ddd" metalness={0.8} roughness={0.2} />
      </mesh>
    </group>
  );
}

function FloorLampModel({ w, h, d, color }) {
  return (
    <group>
      <mesh position={[0, 0.015, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.16, 0.03, 20]} />
        <meshStandardMaterial color="#2a2a2a" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh position={[0, h * 0.45, 0]} castShadow>
        <cylinderGeometry args={[0.012, 0.015, h * 0.87, 8]} />
        <meshStandardMaterial color="#444" metalness={0.7} roughness={0.25} />
      </mesh>
      <mesh position={[0, h * 0.88, 0]}>
        <cylinderGeometry args={[0.06, 0.14, 0.22, 20, 1, true]} />
        <meshStandardMaterial color={color} roughness={0.9} side={THREE.DoubleSide} transparent opacity={0.85} />
      </mesh>
      <mesh position={[0, h * 0.88 + 0.11, 0]} rotation={[-Math.PI/2, 0, 0]}>
        <circleGeometry args={[0.06, 20]} />
        <meshStandardMaterial color={adjustColor(color, -15)} roughness={0.8} side={THREE.DoubleSide} />
      </mesh>
      <pointLight position={[0, h * 0.85, 0]} intensity={0.8} distance={4} color="#fff0d0" />
    </group>
  );
}

function DeskModel({ w, h, d, color }) {
  const topThick = 0.04;
  return (
    <group>
      <RoundedBox args={[w, topThick, d]} radius={0.01} position={[0, h - topThick/2, 0]} castShadow>
        <meshStandardMaterial color={color} roughness={0.4} />
      </RoundedBox>
      <mesh position={[-w/2 + 0.2, (h - topThick) / 2, 0]} castShadow>
        <boxGeometry args={[0.38, h - topThick, d - 0.06]} />
        <meshStandardMaterial color={adjustColor(color, -8)} roughness={0.5} />
      </mesh>
      <mesh position={[w/2 - 0.04, (h - topThick) / 2, -d/2 + 0.04]} castShadow>
        <boxGeometry args={[0.04, h - topThick, 0.04]} />
        <meshStandardMaterial color={adjustColor(color, -15)} roughness={0.45} />
      </mesh>
      <mesh position={[w/2 - 0.04, (h - topThick) / 2, d/2 - 0.04]} castShadow>
        <boxGeometry args={[0.04, h - topThick, 0.04]} />
        <meshStandardMaterial color={adjustColor(color, -15)} roughness={0.45} />
      </mesh>
      {[0.2, 0.45, 0.7].map((yf, i) => (
        <group key={i}>
          <mesh position={[-w/2 + 0.2, h * yf - 0.05, d/2 - 0.025]}>
            <boxGeometry args={[0.34, h * 0.2, 0.005]} />
            <meshStandardMaterial color={adjustColor(color, 5)} roughness={0.4} />
          </mesh>
          <mesh position={[-w/2 + 0.2, h * yf - 0.05, d/2 - 0.01]} castShadow>
            <boxGeometry args={[0.06, 0.012, 0.01]} />
            <meshStandardMaterial color="#aaa" metalness={0.7} roughness={0.25} />
          </mesh>
        </group>
      ))}
      {/* Monitor on desk */}
      <mesh position={[0.1, h + 0.2, -d/4]} castShadow>
        <boxGeometry args={[0.55, 0.35, 0.025]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.1} metalness={0.2} />
      </mesh>
      <mesh position={[0.1, h + 0.01, -d/4]}>
        <boxGeometry args={[0.06, 0.02, 0.04]} />
        <meshStandardMaterial color="#333" metalness={0.5} roughness={0.3} />
      </mesh>
      <mesh position={[0.1, h + 0.005, -d/4]}>
        <boxGeometry args={[0.2, 0.01, 0.12]} />
        <meshStandardMaterial color="#333" metalness={0.5} roughness={0.3} />
      </mesh>
      <RoundedBox args={[0.35, 0.015, 0.12]} radius={0.005} position={[0.1, h + 0.01, d/6]}>
        <meshStandardMaterial color="#333" roughness={0.6} />
      </RoundedBox>
    </group>
  );
}

function FilingCabinetModel({ w, h, d, color }) {
  return (
    <group>
      <RoundedBox args={[w, h, d]} radius={0.01} position={[0, h/2, 0]} castShadow>
        <meshStandardMaterial color={color} roughness={0.3} metalness={0.5} />
      </RoundedBox>
      {[0.25, 0.5, 0.75].map((yf, i) => (
        <group key={i}>
          <mesh position={[0, h * yf, d/2 + 0.004]}>
            <boxGeometry args={[w - 0.04, h * 0.22, 0.006]} />
            <meshStandardMaterial color={adjustColor(color, 10)} roughness={0.25} metalness={0.5} />
          </mesh>
          <mesh position={[0, h * yf, d/2 + 0.018]} castShadow>
            <boxGeometry args={[0.06, 0.015, 0.015]} />
            <meshStandardMaterial color="#bbb" metalness={0.8} roughness={0.15} />
          </mesh>
          <mesh position={[0, h * yf - 0.04, d/2 + 0.012]}>
            <boxGeometry args={[0.06, 0.025, 0.008]} />
            <meshStandardMaterial color="#ddd" metalness={0.6} roughness={0.3} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// ================================================================
// FURNITURE RENDERER
// ================================================================
function FurnitureModel({ item }) {
  const { width: w, height: h, depth: d, color } = item;
  const fid = (item.furnitureId || item.name || '').toLowerCase();

  if (fid.includes('sofa'))       return <SofaModel w={w} h={h} d={d} color={color} />;
  if (fid.includes('armchair'))   return <ArmchairModel w={w} h={h} d={d} color={color} />;
  if (fid.includes('bed'))        return <BedModel w={w} h={h} d={d} color={color} />;
  if (fid.includes('coffee'))     return <CoffeeTableModel w={w} h={h} d={d} color={color} />;
  if (fid.includes('tv'))         return <TVStandModel w={w} h={h} d={d} color={color} />;
  if (fid.includes('bookshelf'))  return <BookshelfModel w={w} h={h} d={d} color={color} />;
  if (fid.includes('floor-lamp') || fid.includes('floor lamp'))
    return <FloorLampModel w={w} h={h} d={d} color={color} />;
  if (fid.includes('nightstand')) return <NightstandModel w={w} h={h} d={d} color={color} />;
  if (fid.includes('wardrobe'))   return <WardrobeModel w={w} h={h} d={d} color={color} />;
  if (fid.includes('dresser'))    return <DresserModel w={w} h={h} d={d} color={color} />;
  if (fid.includes('dining-table') || fid.includes('dining table'))
    return <TableModel w={w} h={h} d={d} color={color} />;
  if (fid.includes('dining-chair') || fid.includes('dining chair'))
    return <ChairModel w={w} h={h} d={d} color={color} />;
  if (fid.includes('kitchen-counter') || fid.includes('kitchen counter'))
    return <KitchenCounterModel w={w} h={h} d={d} color={color} />;
  if (fid.includes('refrigerator') || fid.includes('fridge'))
    return <RefrigeratorModel w={w} h={h} d={d} color={color} />;
  if (fid.includes('stove'))      return <StoveModel w={w} h={h} d={d} color={color} />;
  if (fid.includes('sink') && fid.includes('bath'))
    return <BathroomSinkModel w={w} h={h} d={d} color={color} />;
  if (fid.includes('sink'))       return <SinkModel w={w} h={h} d={d} color={color} />;
  if (fid.includes('bathtub'))    return <BathtubModel w={w} h={h} d={d} color={color} />;
  if (fid.includes('toilet'))     return <ToiletModel w={w} h={h} d={d} color={color} />;
  if (fid.includes('shower'))     return <ShowerModel w={w} h={h} d={d} color={color} />;
  if (fid.includes('office-desk') || fid.includes('office desk'))
    return <DeskModel w={w} h={h} d={d} color={color} />;
  if (fid.includes('office-chair') || fid.includes('office chair'))
    return <OfficeChairModel w={w} h={h} d={d} color={color} />;
  if (fid.includes('filing'))     return <FilingCabinetModel w={w} h={h} d={d} color={color} />;
  if (fid.includes('desk'))       return <DeskModel w={w} h={h} d={d} color={color} />;
  if (fid.includes('table'))      return <TableModel w={w} h={h} d={d} color={color} />;
  if (fid.includes('chair'))      return <ChairModel w={w} h={h} d={d} color={color} />;

  // Default rounded box
  return (
    <RoundedBox args={[w, h, d]} radius={0.02} position={[0, h/2, 0]} castShadow>
      <meshStandardMaterial color={color || '#888'} roughness={0.5} />
    </RoundedBox>
  );
}

// ===== Wall Component =====
function Wall3D({ wall, isSelected, onClick }) {
  const thickness = wall.thickness || 0.15;
  const height = wall.height || 2.8;
  const dx = wall.x2 - wall.x1;
  const dy = wall.y2 - wall.y1;
  const length = Math.sqrt(dx * dx + dy * dy);
  const angle = Math.atan2(dy, dx);
  const midX = (wall.x1 + wall.x2) / 2;
  const midY = (wall.y1 + wall.y2) / 2;

  if (length < 0.01) return null;

  return (
    <group
      position={[midX, height / 2, midY]}
      rotation={[0, -angle, 0]}
      onClick={(e) => { e.stopPropagation(); onClick(wall); }}
    >
      <mesh castShadow receiveShadow>
        <boxGeometry args={[length, height, thickness]} />
        <meshStandardMaterial
          color={isSelected ? '#5b9cf6' : (wall.color || '#e8e0d4')}
          roughness={0.82}
          metalness={0.02}
        />
      </mesh>
      <mesh position={[0, height / 2 + 0.01, 0]}>
        <boxGeometry args={[length + 0.01, 0.025, thickness + 0.02]} />
        <meshStandardMaterial color={isSelected ? '#3b82f6' : '#d4c8b4'} roughness={0.5} />
      </mesh>
      <mesh position={[0, -height / 2 + 0.04, thickness / 2 + 0.005]}>
        <boxGeometry args={[length, 0.08, 0.012]} />
        <meshStandardMaterial color={isSelected ? '#3b82f6' : '#f0ebe2'} roughness={0.4} />
      </mesh>
    </group>
  );
}

// ===== Floor Component =====
function Floor3D({ width, height, color }) {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[width / 2, 0, height / 2]} receiveShadow>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial color={color || '#c8b89a'} roughness={0.75} metalness={0.02} />
      </mesh>
      {Array.from({ length: Math.ceil(height / 0.3) }).map((_, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[width / 2, 0.002, i * 0.3 + 0.15]}>
          <planeGeometry args={[width, 0.005]} />
          <meshStandardMaterial color={adjustColor(color || '#c8b89a', -8)} roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
}

// ===== Scene =====
function Scene({ walls, furniture, selectedItem, setSelectedItem, floorSettings, wallSettings, floorColor, updateFurniture, orbitRef }) {
  return (
    <>
      <ambientLight intensity={0.45} />
      <directionalLight
        position={[12, 18, 12]}
        intensity={1.1}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-25}
        shadow-camera-right={25}
        shadow-camera-top={25}
        shadow-camera-bottom={-25}
        shadow-bias={-0.001}
      />
      <directionalLight position={[-8, 10, -6]} intensity={0.25} />
      <hemisphereLight skyColor="#c4dff6" groundColor="#b08a50" intensity={0.3} />

      <Floor3D width={floorSettings.width} height={floorSettings.height} color={floorColor} />

      <gridHelper
        args={[Math.max(floorSettings.width, floorSettings.height) * 2, Math.max(floorSettings.width, floorSettings.height) * 4, '#333', '#222']}
        position={[floorSettings.width / 2, -0.01, floorSettings.height / 2]}
      />

      {walls.map(wall => (
        <Wall3D
          key={wall.id}
          wall={wall}
          isSelected={selectedItem && selectedItem.id === wall.id}
          onClick={setSelectedItem}
        />
      ))}

      {furniture.map(item => (
        <DraggableFurniture
          key={item.id}
          item={item}
          isSelected={selectedItem && selectedItem.id === item.id}
          onClick={setSelectedItem}
          onDrag={updateFurniture}
          orbitRef={orbitRef}
        >
          <FurnitureModel item={item} />
        </DraggableFurniture>
      ))}

      <ContactShadows
        position={[floorSettings.width / 2, 0.01, floorSettings.height / 2]}
        opacity={0.35}
        scale={Math.max(floorSettings.width, floorSettings.height) * 1.5}
        blur={2.5}
        far={12}
      />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} onClick={() => setSelectedItem(null)} visible={false}>
        <planeGeometry args={[200, 200]} />
      </mesh>
    </>
  );
}

// ===== Main Canvas3D =====
function Canvas3D({ walls, furniture, selectedItem, setSelectedItem, floorSettings, wallSettings, floorColor, updateFurniture, addFurniture }) {
  const centerX = floorSettings.width / 2;
  const centerZ = floorSettings.height / 2;
  const maxDim = Math.max(floorSettings.width, floorSettings.height);
  const orbitRef = useRef();

  // Handle drop events for furniture
  const handleDrop = useCallback((e) => {
    e.preventDefault();
    if (!addFurniture) return;
    
    try {
      const data = e.dataTransfer.getData('application/json');
      if (data) {
        const item = JSON.parse(data);
        // Add furniture at center of floor when dropped
        addFurniture(item);
      }
    } catch (err) {
      console.error('Error handling drop:', err);
    }
  }, [addFurniture]);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  }, []);

  return (
    <div 
      className="canvas-3d" 
      style={{ width: '100%', height: '100%' }}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
    >
      <Canvas
        shadows
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.1 }}
        style={{ background: '#1a1d2e' }}
        raycaster={{ params: { Line: { threshold: 0.1 } } }}
      >
        <PerspectiveCamera
          makeDefault
          position={[centerX + maxDim * 0.6, maxDim * 0.8, centerZ + maxDim * 0.8]}
          fov={50}
          near={0.1}
          far={500}
        />
        <OrbitControls
          ref={orbitRef}
          target={[centerX, 1, centerZ]}
          maxPolarAngle={Math.PI / 2 - 0.05}
          minDistance={1.5}
          maxDistance={maxDim * 3}
          enableDamping
          dampingFactor={0.08}
          mouseButtons={{ LEFT: THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.PAN }}
        />

        <Scene
          walls={walls}
          furniture={furniture}
          selectedItem={selectedItem}
          setSelectedItem={setSelectedItem}
          floorSettings={floorSettings}
          wallSettings={wallSettings}
          floorColor={floorColor}
          updateFurniture={updateFurniture}
          orbitRef={orbitRef}
        />

        <fog attach="fog" args={['#1a1d2e', maxDim * 2.5, maxDim * 6]} />
      </Canvas>

      <div className="grid-info">
        Left-drag furniture to move | Left: Rotate view | Scroll: Zoom | Right: Pan
      </div>
    </div>
  );
}

// ===== Utility: lighten / darken a hex color =====
function adjustColor(hex, amount) {
  if (!hex || hex.length < 7) return hex || '#888888';
  let r = parseInt(hex.slice(1, 3), 16);
  let g = parseInt(hex.slice(3, 5), 16);
  let b = parseInt(hex.slice(5, 7), 16);
  r = Math.min(255, Math.max(0, r + amount));
  g = Math.min(255, Math.max(0, g + amount));
  b = Math.min(255, Math.max(0, b + amount));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

export default Canvas3D;

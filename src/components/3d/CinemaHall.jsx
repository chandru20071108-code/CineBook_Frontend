
import React, { useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Html, ContactShadows } from "@react-three/drei";
import "./CinemaHall.css";

const ROWS = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];
const COLUMNS = 12;

function Seat({ id, position, status, onSelect }) {
  const colors = {
    available: "#64748b",
    selected: "#06b6d4",
    occupied: "#dc4545"
  };

  const color = colors[status];

  return (
    <group
      position={position}
      onClick={(event) => {
        event.stopPropagation();
        if (status !== "occupied") onSelect(id);
      }}
      onPointerOver={() => {
        document.body.style.cursor =
          status === "occupied" ? "not-allowed" : "pointer";
      }}
      onPointerOut={() => {
        document.body.style.cursor = "auto";
      }}
    >
      {/* Seat cushion */}
      <mesh position={[0, 0.48, -0.12]} castShadow>
        <boxGeometry args={[0.68, 0.18, 0.65]} />
        <meshStandardMaterial color={color} roughness={0.65} />
      </mesh>

      {/* Backrest */}
      <mesh
        position={[0, 0.92, 0.28]}
        rotation={[0.12, 0, 0]}
        castShadow
      >
        <boxGeometry args={[0.68, 0.78, 0.18]} />
        <meshStandardMaterial color={color} roughness={0.55} />
      </mesh>

      {/* Left armrest */}
      <mesh position={[-0.39, 0.55, -0.12]} castShadow>
        <boxGeometry args={[0.12, 0.2, 0.72]} />
        <meshStandardMaterial color="#20242c" />
      </mesh>

      {/* Right armrest */}
      <mesh position={[0.39, 0.55, -0.12]} castShadow>
        <boxGeometry args={[0.12, 0.2, 0.72]} />
        <meshStandardMaterial color="#20242c" />
      </mesh>

      {/* Seat legs */}
      {[-0.24, 0.24].map((x) => (
        <mesh key={x} position={[x, 0.22, -0.12]}>
          <boxGeometry args={[0.07, 0.45, 0.07]} />
          <meshStandardMaterial color="#343943" />
        </mesh>
      ))}

      {/* Seat number */}
      <Html
        position={[0, 1.35, 0]}
        center
        distanceFactor={10}
        style={{ pointerEvents: "none" }}
      >
        <div className="seat-label">{id}</div>
      </Html>
    </group>
  );
}

function Auditorium({ occupiedSeats, selectedSeats, onSeatSelect }) {
  const seats = useMemo(() => {
    const result = [];

    ROWS.forEach((row, rowIndex) => {
      for (let col = 1; col <= COLUMNS; col++) {
        const baseX = (col - 6.5) * 0.9;

        const x =
          col <= 6
            ? baseX - 0.35
            : baseX + 0.35;

        result.push({
          id: `${row}${col}`,
          position: [x, 0, rowIndex * 1.2 - 4.5]
        });
      }
    });

    return result;
  }, []);

  return (
    <>
      <color attach="background" args={["#090d18"]} />
      <fog attach="fog" args={["#090d18", 17, 32]} />

      {/* Lighting */}
      <ambientLight intensity={0.7} />

      <spotLight
        position={[0, 12, -6]}
        angle={0.7}
        penumbra={1}
        intensity={100}
        castShadow
      />

      <pointLight
        position={[-6, 4, 1]}
        color="#2563eb"
        intensity={15}
      />

      <pointLight
        position={[6, 4, 1]}
        color="#9333ea"
        intensity={15}
      />

      {/* Theatre floor */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.05, 1]}
        receiveShadow
      >
        <planeGeometry args={[16, 18]} />
        <meshStandardMaterial
          color="#171b27"
          roughness={0.85}
        />
      </mesh>

      {/* Screen */}
      <group position={[0, 3.2, -8]}>
        <mesh>
          <boxGeometry args={[11, 4.8, 0.25]} />
          <meshStandardMaterial color="#171b22" />
        </mesh>

        <mesh position={[0, 0, 0.14]}>
          <planeGeometry args={[10.65, 4.45]} />
          <meshBasicMaterial
            color="#c8e5ff"
            toneMapped={false}
          />
        </mesh>

        <pointLight
          position={[0, 0, 1]}
          color="#6bbcff"
          intensity={8}
          distance={13}
        />
      </group>

      {/* Stage */}
      <mesh position={[0, 0.15, -6.8]}>
        <boxGeometry args={[13, 0.3, 1.4]} />
        <meshStandardMaterial color="#34303b" />
      </mesh>

      {/* All 120 seats */}
      {seats.map((seat) => {
        const status = occupiedSeats.includes(seat.id)
          ? "occupied"
          : selectedSeats.includes(seat.id)
            ? "selected"
            : "available";

        return (
          <Seat
            key={seat.id}
            id={seat.id}
            position={seat.position}
            status={status}
            onSelect={onSeatSelect}
          />
        );
      })}

      <ContactShadows
        position={[0, 0, 0]}
        opacity={0.35}
        scale={20}
        blur={2}
        far={6}
      />

      <OrbitControls
        makeDefault
        target={[0, 1, 0]}
        minDistance={9}
        maxDistance={25}
        maxPolarAngle={Math.PI / 2.05}
        minPolarAngle={0.25}
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
      />
    </>
  );
}

export default function CinemaHall({
  occupiedSeats = [],
  selectedSeats = [],
  onSelectionChange,
  maxSeats = 8
}) {
  const handleSeatSelect = (id) => {
    if (occupiedSeats.includes(id)) return;

    let nextSeats;

    if (selectedSeats.includes(id)) {
      nextSeats = selectedSeats.filter((seat) => seat !== id);
    } else {
      if (selectedSeats.length >= maxSeats) return;
      nextSeats = [...selectedSeats, id];
    }

    onSelectionChange(nextSeats);
  };

  return (
    <div className="cinema-hall-container">
      <div className="cinema-screen-heading">
        <span>NOW PLAYING</span>
        <h3>THE CINEMA EXPERIENCE</h3>
        <p>Drag to explore your theatre</p>
      </div>

      <div className="cinema-screen-glow">
        <div className="cinema-screen-caption">SCREEN</div>
      </div>

      <div className="cinema-canvas">
        <Canvas
          shadows
          camera={{
            position: [0, 10, 19],
            fov: 48
          }}
          dpr={[1, 1.5]}
        >
          <Auditorium
            occupiedSeats={occupiedSeats}
            selectedSeats={selectedSeats}
            onSeatSelect={handleSeatSelect}
          />
        </Canvas>
      </div>

      <div className="cinema-seat-legend">
        <span>
          <i className="legend-available" />
          Available
        </span>

        <span>
          <i className="legend-selected" />
          Selected
        </span>

        <span>
          <i className="legend-occupied" />
          Occupied
        </span>
      </div>

      <p className="cinema-instructions">
        Select your seats by clicking on them.
        Maximum {maxSeats} seats per booking.
      </p>
    </div>
  );
}

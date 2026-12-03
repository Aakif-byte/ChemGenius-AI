
import { useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Text } from "@react-three/drei";
import * as THREE from "three";
import { useLanguage } from "../i18n/LanguageContext";

type Position = [number, number, number];

type Geometry = {
  name: string;
  formula: string;
  notation: string;
  angle: string;
  description: string;
  lonePairs: number;
  positions: Position[];
  lonePairPositions: Position[];
};

const geometries: Geometry[] = [
  {
    name: "Linear",
    formula: "CO₂",
    notation: "AX₂",
    angle: "180°",
    description:
      "Two bonding regions arrange themselves in opposite directions around the central atom.",
    lonePairs: 0,
    positions: [
      [-1.4, 0, 0],
      [0, 0, 0],
      [1.4, 0, 0],
    ],
    lonePairPositions: [],
  },
  {
    name: "Trigonal planar",
    formula: "BF₃",
    notation: "AX₃",
    angle: "120°",
    description:
      "Three bonding regions lie in one plane and are equally spaced around the central atom.",
    lonePairs: 0,
    positions: [
      [0, 0, 0],
      [1.2, 0, 0],
      [-0.6, 1.04, 0],
      [-0.6, -1.04, 0],
    ],
    lonePairPositions: [],
  },
  {
    name: "Tetrahedral",
    formula: "CH₄",
    notation: "AX₄",
    angle: "109.5°",
    description:
      "Four bonding regions point towards the corners of a tetrahedron.",
    lonePairs: 0,
    positions: [
      [0, 0, 0],
      [0.8, 0.8, 0.8],
      [-0.8, -0.8, 0.8],
      [-0.8, 0.8, -0.8],
      [0.8, -0.8, -0.8],
    ],
    lonePairPositions: [],
  },
  {
    name: "Trigonal pyramidal",
    formula: "NH₃",
    notation: "AX₃E",
    angle: "~107°",
    description:
      "Three bonding pairs and one lone pair surround the central nitrogen atom.",
    lonePairs: 1,
    positions: [
      [0, 0.2, 0],
      [0, -0.4, 0.85],
      [-0.74, -0.4, -0.43],
      [0.74, -0.4, -0.43],
    ],
    lonePairPositions: [[0, 0.95, 0]],
  },
  {
    name: "Bent",
    formula: "H₂O",
    notation: "AX₂E₂",
    angle: "104.5°",
    description:
      "Two bonding pairs and two lone pairs surround the central oxygen atom.",
    lonePairs: 2,
    positions: [
      [0, 0, 0],
      [-0.78, 0.55, 0],
      [0.78, 0.55, 0],
    ],
    lonePairPositions: [
      [-0.5, -0.8, 0],
      [0.5, -0.8, 0],
    ],
  },
];

const translations = {
  en: {
    eyebrow: "CHEMISTRY LEARNING LAB",
    title: "VSEPR Geometry Explorer",
    subtitle: "Understand molecular shapes and electron-pair repulsion in 3D.",
    live: "VSEPR 3D",
    viewerTitle: "3D MOLECULAR GEOMETRY",
    viewerInstructions: "Drag to rotate · Scroll to zoom",
    selectGeometry: "Select molecular geometry",
    selectedGeometry: "SELECTED GEOMETRY",
    bondAngle: "Bond angle",
    lonePairs: "Lone pairs",
    bondedAtoms: "Bonded atoms",
    electronRegions: "Total electron regions",
    centralAtom: "Central atom",
    bondedAtom: "Bonded atom",
    lonePair: "Lone pair",
    disclaimer:
      "Educational VSEPR representations. Coordinates are illustrative. Lone-pair positions are schematic and do not represent actual electron-density distributions.",
    geometries: {
      Linear: "Linear",
      "Trigonal planar": "Trigonal planar",
      Tetrahedral: "Tetrahedral",
      "Trigonal pyramidal": "Trigonal pyramidal",
      Bent: "Bent",
    },
    descriptions: {
      Linear:
        "Two bonding regions arrange themselves in opposite directions around the central atom.",
      "Trigonal planar":
        "Three bonding regions lie in one plane and are equally spaced around the central atom.",
      Tetrahedral:
        "Four bonding regions point towards the corners of a tetrahedron.",
      "Trigonal pyramidal":
        "Three bonding pairs and one lone pair surround the central nitrogen atom.",
      Bent:
        "Two bonding pairs and two lone pairs surround the central oxygen atom.",
    },
  },

  si: {
    eyebrow: "රසායන විද්‍යා ඉගෙනුම් විද්‍යාගාරය",
    title: "VSEPR අණුක ජ්‍යාමිතික ගවේෂකය",
    subtitle: "ත්‍රිමාණයෙන් අණුක හැඩතල සහ ඉලෙක්ට්‍රෝන යුගල අතර විකර්ෂණය අවබෝධ කරගන්න.",
    live: "VSEPR 3D",
    viewerTitle: "ත්‍රිමාණ අණුක ජ්‍යාමිතිය",
    viewerInstructions: "භ්‍රමණය කිරීමට ඇදගෙන යන්න · විශාල කිරීමට අනුචලනය කරන්න",
    selectGeometry: "අණුක ජ්‍යාමිතිය තෝරන්න",
    selectedGeometry: "තෝරාගත් ජ්‍යාමිතිය",
    bondAngle: "බන්ධන කෝණය",
    lonePairs: "හුදකලා ඉලෙක්ට්‍රෝන යුගල",
    bondedAtoms: "බන්ධිත පරමාණු",
    electronRegions: "මුළු ඉලෙක්ට්‍රෝන කලාප",
    centralAtom: "මධ්‍යම පරමාණුව",
    bondedAtom: "බන්ධිත පරමාණුව",
    lonePair: "හුදකලා යුගලය",
    disclaimer:
      "අධ්‍යාපනික VSEPR නිරූපණයකි. ඛණ්ඩාංක උදාහරණ සඳහා පමණි. හුදකලා යුගලවල පිහිටීම් සංකේතාත්මක වන අතර සැබෑ ඉලෙක්ට්‍රෝන ඝනත්ව ව්‍යාප්තිය නිරූපණය නොකරයි.",
    geometries: {
      Linear: "රේඛීය",
      "Trigonal planar": "ත්‍රිකෝණ තලීය",
      Tetrahedral: "චතුස්තලීය",
      "Trigonal pyramidal": "ත්‍රිකෝණ පිරමිඩාකාර",
      Bent: "නැමුණු",
    },
    descriptions: {
      Linear:
        "බන්ධන කලාප දෙක මධ්‍යම පරමාණුව වටා ප්‍රතිවිරුද්ධ දිශාවලට පිහිටයි.",
      "Trigonal planar":
        "බන්ධන කලාප තුනක් එකම තලයක මධ්‍යම පරමාණුව වටා සමාන දුරින් පිහිටයි.",
      Tetrahedral:
        "බන්ධන කලාප හතරක් චතුස්තලයක කොන් දෙසට දිශාගත වේ.",
      "Trigonal pyramidal":
        "බන්ධන යුගල තුනක් සහ හුදකලා යුගලයක් මධ්‍යම නයිට්‍රජන් පරමාණුව වටා පිහිටයි.",
      Bent:
        "බන්ධන යුගල දෙකක් සහ හුදකලා යුගල දෙකක් මධ්‍යම ඔක්සිජන් පරමාණුව වටා පිහිටයි.",
    },
  },

  ta: {
    eyebrow: "வேதியியல் கற்றல் ஆய்வகம்",
    title: "VSEPR மூலக்கூறு வடிவியல் ஆராய்வி",
    subtitle: "முப்பரிமாணத்தில் மூலக்கூறு வடிவங்களையும் எலக்ட்ரான் சோடி விலக்கலையும் புரிந்துகொள்ளுங்கள்.",
    live: "VSEPR 3D",
    viewerTitle: "முப்பரிமாண மூலக்கூறு வடிவியல்",
    viewerInstructions: "சுழற்ற இழுக்கவும் · பெரிதாக்க உருட்டவும்",
    selectGeometry: "மூலக்கூறு வடிவியலைத் தேர்ந்தெடுக்கவும்",
    selectedGeometry: "தேர்ந்தெடுக்கப்பட்ட வடிவியல்",
    bondAngle: "பிணைப்புக் கோணம்",
    lonePairs: "தனித்த எலக்ட்ரான் சோடிகள்",
    bondedAtoms: "பிணைக்கப்பட்ட அணுக்கள்",
    electronRegions: "மொத்த எலக்ட்ரான் பகுதிகள்",
    centralAtom: "மைய அணு",
    bondedAtom: "பிணைக்கப்பட்ட அணு",
    lonePair: "தனித்த சோடி",
    disclaimer:
      "கல்வி நோக்கத்திற்கான VSEPR விளக்கப்படங்கள். ஆயத்தொலைவுகள் எடுத்துக்காட்டுக்காக மட்டுமே. தனித்த சோடிகளின் நிலைகள் திட்டவட்டமானவை; அவை உண்மையான எலக்ட்ரான் அடர்த்திப் பரவலைக் காட்டுவதில்லை.",
    geometries: {
      Linear: "நேரியல்",
      "Trigonal planar": "முக்கோணத் தள வடிவம்",
      Tetrahedral: "நான்முகி",
      "Trigonal pyramidal": "முக்கோணப் பிரமிடு வடிவம்",
      Bent: "வளைந்த வடிவம்",
    },
    descriptions: {
      Linear:
        "இரண்டு பிணைப்பு பகுதிகள் மைய அணுவைச் சுற்றி எதிரெதிர் திசைகளில் அமைந்துள்ளன.",
      "Trigonal planar":
        "மூன்று பிணைப்பு பகுதிகள் ஒரே தளத்தில் மைய அணுவைச் சுற்றி சம இடைவெளியில் அமைந்துள்ளன.",
      Tetrahedral:
        "நான்கு பிணைப்பு பகுதிகள் நான்முகியின் மூலைகளை நோக்கி அமைந்துள்ளன.",
      "Trigonal pyramidal":
        "மூன்று பிணைப்பு சோடிகளும் ஒரு தனித்த சோடியும் மைய நைட்ரஜன் அணுவைச் சுற்றி அமைந்துள்ளன.",
      Bent:
        "இரண்டு பிணைப்பு சோடிகளும் இரண்டு தனித்த சோடிகளும் மைய ஆக்சிஜன் அணுவைச் சுற்றி அமைந்துள்ளன.",
    },
  },
};

function Atom({
  position,
  color,
  label,
  radius = 0.22,
}: {
  position: Position;
  color: string;
  label?: string;
  radius?: number;
}) {
  return (
    <group position={position}>
      <mesh castShadow>
        <sphereGeometry args={[radius, 40, 40]} />
        <meshStandardMaterial
          color={color}
          roughness={0.25}
          metalness={0.15}
        />
      </mesh>

      {label && (
        <Text
          position={[0, radius + 0.22, 0]}
          fontSize={0.17}
          color="#ffffff"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.015}
          outlineColor="#0b1220"
        >
          {label}
        </Text>
      )}
    </group>
  );
}

function Bond({
  start,
  end,
}: {
  start: Position;
  end: Position;
}) {
  const a = new THREE.Vector3(...start);
  const b = new THREE.Vector3(...end);

  const direction = b.clone().sub(a);
  const midpoint = a.clone().add(b).multiplyScalar(0.5);

  const quaternion = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    direction.clone().normalize()
  );

  return (
    <mesh position={midpoint} quaternion={quaternion}>
      <cylinderGeometry args={[0.055, 0.055, direction.length(), 20]} />
      <meshStandardMaterial
        color="#94a3b8"
        roughness={0.35}
        metalness={0.2}
      />
    </mesh>
  );
}

function LonePair({
  position,
  index,
}: {
  position: Position;
  index: number;
}) {
  return (
    <group position={position}>
      <mesh>
        <sphereGeometry args={[0.14, 32, 32]} />
        <meshStandardMaterial
          color="#a78bfa"
          emissive="#7c3aed"
          emissiveIntensity={0.35}
        />
      </mesh>

      <Text
        position={[0, 0.28, 0]}
        fontSize={0.13}
        color="#c4b5fd"
        anchorX="center"
        anchorY="middle"
      >
        LP {index + 1}
      </Text>
    </group>
  );
}

function GeometryModel({
  geometry,
  centralLabel,
  bondedLabel,
}: {
  geometry: Geometry;
  centralLabel: string;
  bondedLabel: string;
}) {
  const centralAtom = geometry.positions[0];

  return (
    <group>
      {geometry.positions.slice(1).map((position, index) => (
        <Bond
          key={`bond-${index}`}
          start={centralAtom}
          end={position}
        />
      ))}

      {geometry.positions.map((position, index) => (
        <Atom
          key={`atom-${index}`}
          position={position}
          color={index === 0 ? "#ef4444" : "#e2e8f0"}
          label={index === 0 ? centralLabel : bondedLabel}
          radius={index === 0 ? 0.27 : 0.21}
        />
      ))}

      {geometry.lonePairPositions.map((position, index) => (
        <LonePair
          key={`lone-${index}`}
          position={position}
          index={index}
        />
      ))}
    </group>
  );
}

export default function VSEPRExplorer() {
  const [selected, setSelected] = useState(3);
  const { language } = useLanguage();

  const t = translations[language];
  const geometry = geometries[selected];

  return (
    <section className="vsepr-section">
      <div className="molecular-heading">
        <div>
          <span className="molecular-eyebrow">{t.eyebrow}</span>

          <h2>{t.title}</h2>

          <p>{t.subtitle}</p>
        </div>

        <span className="molecular-live">{t.live}</span>
      </div>

      <div className="vsepr-layout">
        <div className="vsepr-viewer">
          <div className="vsepr-viewer-header">
            <span>{t.viewerTitle}</span>
            <span>{t.viewerInstructions}</span>
          </div>

          <Canvas
            key={selected}
            camera={{ position: [0, 0, 5], fov: 45 }}
            dpr={[1, 2]}
          >
            <color attach="background" args={["#0b1220"]} />

            <ambientLight intensity={1.5} />

            <directionalLight
              position={[4, 5, 5]}
              intensity={2.5}
            />

            <pointLight
              position={[-4, -2, -3]}
              intensity={1.2}
            />

            <GeometryModel
              geometry={geometry}
              centralLabel={t.centralAtom}
              bondedLabel={t.bondedAtom}
            />

            <OrbitControls
              enableDamping
              dampingFactor={0.06}
              enablePan={false}
              minDistance={2.5}
              maxDistance={10}
            />
          </Canvas>
        </div>

        <div className="vsepr-details">
          <label>{t.selectGeometry}</label>

          <div className="vsepr-options">
            {geometries.map((item, index) => (
              <button
                key={item.name}
                className={selected === index ? "active" : ""}
                onClick={() => setSelected(index)}
              >
                <span>
                  {t.geometries[item.name as keyof typeof t.geometries]}
                </span>
                <small>{item.formula}</small>
              </button>
            ))}
          </div>

          <div className="vsepr-information">
            <span className="molecular-label">
              {t.selectedGeometry}
            </span>

            <h3>
              {t.geometries[geometry.name as keyof typeof t.geometries]}
            </h3>

            <div className="vsepr-notation">
              {geometry.notation}
            </div>

            <p>
              {t.descriptions[geometry.name as keyof typeof t.descriptions]}
            </p>

            <div className="vsepr-stat">
              <span>{t.bondAngle}</span>
              <strong>{geometry.angle}</strong>
            </div>

            <div className="vsepr-stat">
              <span>{t.lonePairs}</span>
              <strong>{geometry.lonePairs}</strong>
            </div>

            <div className="vsepr-stat">
              <span>{t.bondedAtoms}</span>
              <strong>{geometry.positions.length - 1}</strong>
            </div>

            <div className="vsepr-stat">
              <span>{t.electronRegions}</span>
              <strong>
                {geometry.positions.length - 1 + geometry.lonePairs}
              </strong>
            </div>
          </div>
        </div>
      </div>

      <div className="vsepr-legend">
        <div>
          <span className="vsepr-legend-dot central" />
          {t.centralAtom}
        </div>

        <div>
          <span className="vsepr-legend-dot bonded" />
          {t.bondedAtom}
        </div>

        <div>
          <span className="vsepr-legend-dot lone" />
          {t.lonePair}
        </div>
      </div>

      <p className="molecular-disclaimer">{t.disclaimer}</p>
    </section>
  );
}

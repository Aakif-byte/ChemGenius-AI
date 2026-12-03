
import { useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Text } from "@react-three/drei";
import * as THREE from "three";
import { useLanguage } from "../i18n/LanguageContext";

type Atom = {
  element: string;
  position: [number, number, number];
};

type Bond = {
  from: number;
  to: number;
  order: number;
};

type Molecule = {
  atoms: Atom[];
  bonds: Bond[];
};

const translations = {
  en: {
    eyebrow: "REAL 3D MOLECULAR STRUCTURES",
    title: "Molecular Studio",
    description: "Search chemical compounds and explore their 3D structures.",
    badge: "3D LAB",
    searchPlaceholder: "Enter molecule name or formula...",
    loading: "Loading...",
    explore: "Explore 3D",
    examples: "Try these examples:",
    viewer: "3D MOLECULAR VIEWER",
    rotateZoom: "Drag to rotate · Scroll to zoom",
    totalAtoms: "Total atoms",
    totalBonds: "Total bonds",
    pubchemInfo: "3D coordinates and bond orders retrieved from PubChem.",
    disclaimer: "Structures are retrieved from PubChem. Some compounds may not have an available 3D conformer. Formula searches can return multiple isomers, so the first matching record is displayed.",
    enterFormula: "Enter a chemical name or formula.",
    searchFailed: "Molecule search failed.",
    noMatch: "No matching molecule was found.",
    no3D: "A 3D structure is not available for this compound.",
    invalidStructure: "PubChem did not return a valid 3D structure.",
    unableLoad: "Unable to load the molecular structure.",
    invalidData: "Invalid molecular structure data.",
    unsupportedFormat: "Unsupported molecular structure format.",
    incompleteCoordinates: "Incomplete atom coordinates.",
    invalidCoordinates: "Invalid atom coordinate data.",
    incompleteBonds: "Incomplete bond data.",
    invalidBonds: "Invalid bond data.",
    examplesList: ["water", "ammonia", "methane", "carbon dioxide", "ethanol"],
  },
  si: {
    eyebrow: "සැබෑ ත්‍රිමාණ අණුක ව්‍යුහ",
    title: "අණුක නිර්මාණාගාරය",
    description: "රසායනික සංයෝග සොයා ඒවායේ ත්‍රිමාණ ව්‍යුහ ගවේෂණය කරන්න.",
    badge: "ත්‍රිමාණ විද්‍යාගාරය",
    searchPlaceholder: "අණුවේ නම හෝ සූත්‍රය ඇතුළත් කරන්න...",
    loading: "පූරණය වෙමින්...",
    explore: "ත්‍රිමාණව ගවේෂණය කරන්න",
    examples: "මෙම උදාහරණ උත්සාහ කරන්න:",
    viewer: "ත්‍රිමාණ අණුක දර්ශකය",
    rotateZoom: "භ්‍රමණය කිරීමට ඇදගෙන යන්න · විශාල කිරීමට අනුචලනය කරන්න",
    totalAtoms: "මුළු පරමාණු ගණන",
    totalBonds: "මුළු බන්ධන ගණන",
    pubchemInfo: "ත්‍රිමාණ ඛණ්ඩාංක සහ බන්ධන අනුපිළිවෙළ PubChem වෙතින් ලබාගෙන ඇත.",
    disclaimer: "ව්‍යුහයන් PubChem වෙතින් ලබා ගනී. සමහර සංයෝග සඳහා ත්‍රිමාණ ව්‍යුහයක් නොතිබිය හැකිය. සූත්‍රයක් භාවිතයෙන් සෙවූ විට සමාවයවික කිහිපයක් ලැබිය හැකි බැවින් පළමු ගැළපෙන වාර්තාව පෙන්වනු ලැබේ.",
    enterFormula: "රසායනික නමක් හෝ සූත්‍රයක් ඇතුළත් කරන්න.",
    searchFailed: "අණුව සෙවීම අසාර්ථක විය.",
    noMatch: "ගැළපෙන අණුවක් හමු නොවීය.",
    no3D: "මෙම සංයෝගය සඳහා ත්‍රිමාණ ව්‍යුහයක් ලබා ගත නොහැක.",
    invalidStructure: "PubChem වෙතින් වලංගු ත්‍රිමාණ ව්‍යුහයක් ලැබී නොමැත.",
    unableLoad: "අණුක ව්‍යුහය පූරණය කළ නොහැක.",
    invalidData: "අණුක ව්‍යුහ දත්ත වැරදිය.",
    unsupportedFormat: "සහාය නොදක්වන අණුක ව්‍යුහ ආකෘතියකි.",
    incompleteCoordinates: "පරමාණු ඛණ්ඩාංක අසම්පූර්ණයි.",
    invalidCoordinates: "පරමාණු ඛණ්ඩාංක දත්ත වැරදිය.",
    incompleteBonds: "බන්ධන දත්ත අසම්පූර්ණයි.",
    invalidBonds: "බන්ධන දත්ත වැරදිය.",
    examplesList: ["water", "ammonia", "methane", "carbon dioxide", "ethanol"],
  },
  ta: {
    eyebrow: "உண்மையான 3D மூலக்கூறு கட்டமைப்புகள்",
    title: "மூலக்கூறு ஆய்வகம்",
    description: "வேதியியல் சேர்மங்களைத் தேடி அவற்றின் 3D கட்டமைப்புகளை ஆராயுங்கள்.",
    badge: "3D ஆய்வகம்",
    searchPlaceholder: "மூலக்கூறு பெயர் அல்லது வாய்ப்பாட்டை உள்ளிடுங்கள்...",
    loading: "ஏற்றப்படுகிறது...",
    explore: "3D இல் ஆராயுங்கள்",
    examples: "இந்த எடுத்துக்காட்டுகளை முயற்சிக்கவும்:",
    viewer: "3D மூலக்கூறு காட்சியகம்",
    rotateZoom: "சுழற்ற இழுக்கவும் · பெரிதாக்க உருட்டவும்",
    totalAtoms: "மொத்த அணுக்கள்",
    totalBonds: "மொத்த பிணைப்புகள்",
    pubchemInfo: "3D ஆயத்தொலைவுகள் மற்றும் பிணைப்பு வரிசைகள் PubChem இலிருந்து பெறப்பட்டவை.",
    disclaimer: "கட்டமைப்புகள் PubChem இலிருந்து பெறப்படுகின்றன. சில சேர்மங்களுக்கு 3D கட்டமைப்பு கிடைக்காமல் இருக்கலாம். வாய்ப்பாட்டு தேடலில் பல மாற்றியங்கள் கிடைக்கக்கூடும் என்பதால், முதலில் பொருந்தும் பதிவு காட்டப்படும்.",
    enterFormula: "ஒரு வேதியியல் பெயர் அல்லது வாய்ப்பாட்டை உள்ளிடுங்கள்.",
    searchFailed: "மூலக்கூறு தேடல் தோல்வியடைந்தது.",
    noMatch: "பொருந்தும் மூலக்கூறு எதுவும் கிடைக்கவில்லை.",
    no3D: "இந்தச் சேர்மத்திற்கு 3D கட்டமைப்பு கிடைக்கவில்லை.",
    invalidStructure: "PubChem சரியான 3D கட்டமைப்பை வழங்கவில்லை.",
    unableLoad: "மூலக்கூறு கட்டமைப்பை ஏற்ற முடியவில்லை.",
    invalidData: "தவறான மூலக்கூறு கட்டமைப்புத் தரவு.",
    unsupportedFormat: "ஆதரிக்கப்படாத மூலக்கூறு கட்டமைப்பு வடிவம்.",
    incompleteCoordinates: "அணு ஆயத்தொலைவுகள் முழுமையற்றவை.",
    invalidCoordinates: "தவறான அணு ஆயத்தொலைவுத் தரவு.",
    incompleteBonds: "பிணைப்புத் தரவு முழுமையற்றது.",
    invalidBonds: "தவறான பிணைப்புத் தரவு.",
    examplesList: ["water", "ammonia", "methane", "carbon dioxide", "ethanol"],
  },
};

const atomColors: Record<string, string> = {
  H: "#f8fafc",
  C: "#64748b",
  N: "#3b82f6",
  O: "#ef4444",
  F: "#22c55e",
  Cl: "#22c55e",
  Br: "#a16207",
  I: "#8b5cf6",
  S: "#eab308",
  P: "#f97316",
};

function getAtomColor(element: string) {
  return atomColors[element] || "#c084fc";
}

function getAtomRadius(element: string) {
  if (element === "H") return 0.18;
  if (element === "C") return 0.31;
  return 0.28;
}

function parseSDF(data: string): Molecule {
  const lines = data.split(/\r?\n/);
  const countsLine = lines[3];

  if (!countsLine) {
    throw new Error("Invalid molecular structure data.");
  }

  const atomCount = Number(countsLine.slice(0, 3).trim());
  const bondCount = Number(countsLine.slice(3, 6).trim());

  if (
    !Number.isInteger(atomCount) ||
    !Number.isInteger(bondCount) ||
    atomCount < 1 ||
    atomCount > 10000 ||
    bondCount < 0 ||
    bondCount > 20000
  ) {
    throw new Error("Unsupported molecular structure format.");
  }

  const atoms: Atom[] = [];

  for (let i = 0; i < atomCount; i++) {
    const line = lines[4 + i];

    if (!line) throw new Error("Incomplete atom coordinates.");

    const x = Number(line.slice(0, 10).trim());
    const y = Number(line.slice(10, 20).trim());
    const z = Number(line.slice(20, 30).trim());
    const element = line.slice(31, 34).trim();

    if (
      !Number.isFinite(x) ||
      !Number.isFinite(y) ||
      !Number.isFinite(z) ||
      !element
    ) {
      throw new Error("Invalid atom coordinate data.");
    }

    atoms.push({
      element,
      position: [x, y, z],
    });
  }

  const bonds: Bond[] = [];

  for (let i = 0; i < bondCount; i++) {
    const line = lines[4 + atomCount + i];

    if (!line) throw new Error("Incomplete bond data.");

    const from = Number(line.slice(0, 3).trim()) - 1;
    const to = Number(line.slice(3, 6).trim()) - 1;
    const order = Number(line.slice(6, 9).trim());

    if (
      !Number.isInteger(from) ||
      !Number.isInteger(to) ||
      from < 0 ||
      to < 0 ||
      from >= atomCount ||
      to >= atomCount ||
      ![1, 2, 3, 4].includes(order)
    ) {
      throw new Error("Invalid bond data.");
    }

    bonds.push({ from, to, order });
  }

  const center = new THREE.Vector3();

  atoms.forEach((atom) => {
    center.add(new THREE.Vector3(...atom.position));
  });

  center.divideScalar(atoms.length);

  const centeredAtoms = atoms.map((atom) => {
    const position = new THREE.Vector3(...atom.position).sub(center);

    return {
      ...atom,
      position: [position.x, position.y, position.z] as [
        number,
        number,
        number
      ],
    };
  });

  return {
    atoms: centeredAtoms,
    bonds,
  };
}

function AtomView({ atom }: { atom: Atom }) {
  const radius = getAtomRadius(atom.element);
  const color = getAtomColor(atom.element);

  return (
    <group position={atom.position}>
      <mesh>
        <sphereGeometry args={[radius, 40, 40]} />
        <meshStandardMaterial
          color={color}
          roughness={0.23}
          metalness={0.18}
        />
      </mesh>

      <mesh scale={1.13}>
        <sphereGeometry args={[radius, 32, 32]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.08}
          depthWrite={false}
        />
      </mesh>

      <Text
        position={[0, radius + 0.12, 0]}
        fontSize={0.17}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.015}
        outlineColor="#0b1220"
      >
        {atom.element}
      </Text>
    </group>
  );
}

function BondView({
  start,
  end,
  order,
}: {
  start: Atom;
  end: Atom;
  order: number;
}) {
  const a = new THREE.Vector3(...start.position);
  const b = new THREE.Vector3(...end.position);
  const direction = new THREE.Vector3().subVectors(b, a);
  const length = direction.length();

  const quaternion = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    direction.clone().normalize()
  );

  const perpendicular = new THREE.Vector3(1, 0, 0).applyQuaternion(
    quaternion
  );

  const offsets =
    order === 2
      ? [-0.075, 0.075]
      : order === 3
        ? [-0.12, 0, 0.12]
        : [0];

  return (
    <group
      position={a.clone().add(b).multiplyScalar(0.5)}
      quaternion={quaternion}
    >
      {offsets.map((offset, index) => (
        <mesh
          key={index}
          position={[
            perpendicular.x * offset,
            0,
            perpendicular.z * offset,
          ]}
        >
          <cylinderGeometry args={[0.045, 0.045, length, 16]} />
          <meshStandardMaterial color="#94a3b8" />
        </mesh>
      ))}
    </group>
  );
}

function MoleculeModel({ molecule }: { molecule: Molecule }) {
  return (
    <group>
      {molecule.bonds.map((bond, index) => (
        <BondView
          key={index}
          start={molecule.atoms[bond.from]}
          end={molecule.atoms[bond.to]}
          order={bond.order}
        />
      ))}

      {molecule.atoms.map((atom, index) => (
        <AtomView key={index} atom={atom} />
      ))}
    </group>
  );
}

export default function MoleculeBuilder() {
  const { language } = useLanguage();
  const t = translations[language];

  const [query, setQuery] = useState("water");
  const [molecule, setMolecule] = useState<Molecule | null>(null);
  const [moleculeName, setMoleculeName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function translateError(message: string) {
    const errorMap: Record<string, string> = {
      "Enter a chemical name or formula.": t.enterFormula,
      "Molecule search failed.": t.searchFailed,
      "No matching molecule was found.": t.noMatch,
      "A 3D structure is not available for this compound.": t.no3D,
      "PubChem did not return a valid 3D structure.": t.invalidStructure,
      "Unable to load the molecular structure.": t.unableLoad,
      "Invalid molecular structure data.": t.invalidData,
      "Unsupported molecular structure format.": t.unsupportedFormat,
      "Incomplete atom coordinates.": t.incompleteCoordinates,
      "Invalid atom coordinate data.": t.invalidCoordinates,
      "Incomplete bond data.": t.incompleteBonds,
      "Invalid bond data.": t.invalidBonds,
    };

    return errorMap[message] || message;
  }

  async function searchMolecule(searchValue: string) {
    const value = searchValue.trim();

    if (!value) {
      setError(t.enterFormula);
      return;
    }

    setLoading(true);
    setError("");
    setMolecule(null);

    try {
      const encoded = encodeURIComponent(value);

      async function getCids(endpoint: string) {
        const response = await fetch(endpoint);

        if (!response.ok) {
          throw new Error("Molecule search failed.");
        }

        const data = await response.json();
        return data.IdentifierList?.CID || [];
      }

      let cids = await getCids(
        `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/${encoded}/cids/JSON`
      );

      if (!cids.length) {
        cids = await getCids(
          `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/fastformula/${encoded}/cids/JSON`
        );
      }

      if (!cids.length) {
        throw new Error("No matching molecule was found.");
      }

      const cid = cids[0];

      const sdfResponse = await fetch(
        `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/${cid}/record/SDF?record_type=3d`
      );

      if (!sdfResponse.ok) {
        throw new Error(
          "A 3D structure is not available for this compound."
        );
      }

      const sdf = await sdfResponse.text();

      if (!sdf.includes("M  END")) {
        throw new Error("PubChem did not return a valid 3D structure.");
      }

      const parsed = parseSDF(sdf);

      setMolecule(parsed);
      setMoleculeName(value);
    } catch (err) {
      setError(
        translateError(
          err instanceof Error
            ? err.message
            : "Unable to load the molecular structure."
        )
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="molecular-studio">
      <div className="molecular-heading">
        <div>
          <span className="molecular-eyebrow">{t.eyebrow}</span>
          <h2>{t.title}</h2>
          <p>{t.description}</p>
        </div>

        <span className="molecular-live">{t.badge}</span>
      </div>

      <div className="molecule-search-panel">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") searchMolecule(query);
          }}
          placeholder={t.searchPlaceholder}
        />

        <button
          onClick={() => searchMolecule(query)}
          disabled={loading}
        >
          {loading ? t.loading : t.explore}
        </button>
      </div>

      <div className="molecule-examples">
        {t.examplesList.map((name) => (
          <button
            key={name}
            onClick={() => {
              setQuery(name);
              searchMolecule(name);
            }}
          >
            {name}
          </button>
        ))}
      </div>

      {error && <p className="molecule-error">{error}</p>}

      {molecule && (
        <>
          <div className="molecular-viewer">
            <div className="molecular-viewer-top">
              <span>{t.viewer}</span>
              <span>{t.rotateZoom}</span>
            </div>

            <div className="molecular-canvas">
              <Canvas
                camera={{ position: [0, 0, 8], fov: 45 }}
                dpr={[1, 2]}
              >
                <color attach="background" args={["#0b1220"]} />
                <ambientLight intensity={1.5} />
                <directionalLight
                  position={[4, 5, 5]}
                  intensity={2.5}
                />
                <pointLight position={[-4, -2, -3]} intensity={1.2} />

                <MoleculeModel molecule={molecule} />

                <OrbitControls
                  enableDamping
                  enablePan={false}
                  minDistance={2}
                  maxDistance={30}
                />
              </Canvas>
            </div>
          </div>

          <div className="molecule-details">
            <h3>{moleculeName}</h3>
            <p>
              {t.totalAtoms}: {molecule.atoms.length}
            </p>
            <p>
              {t.totalBonds}: {molecule.bonds.length}
            </p>
            <p>{t.pubchemInfo}</p>
          </div>
        </>
      )}

      <p className="molecular-disclaimer">{t.disclaimer}</p>
    </section>
  );
}

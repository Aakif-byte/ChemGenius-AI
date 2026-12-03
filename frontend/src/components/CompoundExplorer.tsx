import { useMemo, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Text } from "@react-three/drei";
import * as THREE from "three";
import { useLanguage } from "../i18n/LanguageContext";

type Position = [number, number, number];

type AtomData = {
  element: string;
  position: Position;
};

type BondData = {
  from: number;
  to: number;
  order: number;
};

type MolecularCompound = {
  kind: "molecule";
  name: string;
  formula: string;
  molecularWeight: string;
  cid: number;
  atoms: AtomData[];
  bonds: BondData[];
};

type CrystalCompound = {
  kind: "crystal";
  name: string;
  formula: string;
  codId: string;
  atoms: AtomData[];
  bonds: BondData[];
  cell: {
    a: number;
    b: number;
    c: number;
    alpha: number;
    beta: number;
    gamma: number;
  };
  spaceGroup: string;
  corners: Position[];
};

type CompoundData = MolecularCompound | CrystalCompound;

const translations = {
  en: {
    title: "Chemical Structure Explorer",
    description: "Search chemical compounds by name or formula and explore available 3D structures.",
    searchLabel: "Search chemical name or formula",
    placeholder: "Try MnSO4, water, H2SO4, glucose...",
    search: "Explore 3D",
    loading: "Searching chemical databases and loading structure...",
    instructions: "Drag to rotate · Scroll to zoom",
    atoms: "Atoms",
    bonds: "Bonds",
    formula: "Chemical formula",
    weight: "Molecular weight",
    name: "Compound name",
    cid: "Database ID",
    noResults: "No matching compound was found. Check the name or formula.",
    no3d: "No verified 3D molecular or crystal structure was found for this search.",
    error: "Unable to retrieve the structure. Please try again.",
    empty: "Search for a chemical compound to explore its 3D structure.",
    source: "Molecular structures: PubChem. Crystal structures: Crystallography Open Database (COD).",
    examples: "Example searches",
    structure: "Structure type",
    molecular: "Molecular structure",
    crystal: "Crystal unit cell",
    crystalNotice: "This is a crystallographic unit-cell representation generated from a COD CIF record. Atoms are shown at their reported fractional coordinates and symmetry-equivalent positions. Bonds are not inferred.",
    molecularNotice: "This is a database-provided molecular 3D conformer. It represents an individual molecule, not necessarily the solid-state arrangement.",
    database: "CHEMICAL STRUCTURE DATABASE",
    badge: "3D CHEMISTRY LAB",
    suggestions: "Try another search",
    spaceGroup: "Space group",
    unitCell: "Unit-cell dimensions (Å)",
    sourceNote: "Crystal coordinates and cell parameters are taken from the retrieved CIF record. Different phases, hydrates and temperatures may have different structures.",
    crystalFallback: "No molecular conformer was available, so the explorer searched COD for an experimental crystal structure.",
    results: "COD record",
  },
  si: {
    title: "රසායනික ව්‍යුහ ගවේෂකය",
    description: "රසායනික නාමය හෝ සූත්‍රය භාවිතයෙන් සංයෝග සොයා 3D ව්‍යුහ ගවේෂණය කරන්න.",
    searchLabel: "රසායනික නාමය හෝ සූත්‍රය සොයන්න",
    placeholder: "MnSO4, water, H2SO4, glucose උත්සාහ කරන්න...",
    search: "3D ගවේෂණය",
    loading: "රසායනික දත්ත සමුදායන් තුළ සොයමින් පවතී...",
    instructions: "භ්‍රමණය කිරීමට ඇදගෙන යන්න · විශාල කිරීමට අනුචලනය කරන්න",
    atoms: "පරමාණු",
    bonds: "බන්ධන",
    formula: "රසායනික සූත්‍රය",
    weight: "අණුක ස්කන්ධය",
    name: "සංයෝගයේ නම",
    cid: "දත්ත සමුදා ID",
    noResults: "සංයෝගය හමු නොවීය. නම හෝ සූත්‍රය පරීක්ෂා කරන්න.",
    no3d: "මෙම සෙවුම සඳහා තහවුරු කළ 3D අණුක හෝ ස්ඵටික ව්‍යුහයක් හමු නොවීය.",
    error: "ව්‍යුහය ලබාගත නොහැක. නැවත උත්සාහ කරන්න.",
    empty: "3D ව්‍යුහය ගවේෂණය කිරීමට සංයෝගයක් සොයන්න.",
    source: "අණුක ව්‍යුහ: PubChem. ස්ඵටික ව්‍යුහ: Crystallography Open Database (COD).",
    examples: "උදාහරණ සෙවුම්",
    structure: "ව්‍යුහ වර්ගය",
    molecular: "අණුක ව්‍යුහය",
    crystal: "ස්ඵටික ඒකක කෝෂය",
    crystalNotice: "මෙය COD CIF වාර්තාවකින් සකස් කළ ස්ඵටික ඒකක කෝෂයකි. වාර්තා කළ ඛණ්ඩාංක සහ සමමිතික ස්ථාන පෙන්වයි. බන්ධන අනුමාන කර නොමැත.",
    molecularNotice: "මෙය දත්ත සමුදායෙන් ලබාගත් 3D අණුක ආකෘතියකි. එය ඝන තත්ත්වයේ සම්පූර්ණ සැකැස්ම අනිවාර්යයෙන් නිරූපණය නොකරයි.",
    database: "රසායනික ව්‍යුහ දත්ත සමුදාය",
    badge: "3D රසායන විද්‍යාගාරය",
    suggestions: "වෙනත් සෙවුමක් උත්සාහ කරන්න",
    spaceGroup: "අවකාශ සමූහය",
    unitCell: "ඒකක කෝෂ මාන (Å)",
    sourceNote: "ස්ඵටික ඛණ්ඩාංක සහ කෝෂ පරාමිතීන් CIF වාර්තාවෙන් ලබාගනී. වෙනත් අවධි, හයිඩ්‍රේට් සහ උෂ්ණත්වවලදී ව්‍යුහය වෙනස් විය හැක.",
    crystalFallback: "අණුක ආකෘතියක් නොමැති නිසා පර්යේෂණාත්මක ස්ඵටික ව්‍යුහයක් සඳහා COD සෙවීය.",
    results: "COD වාර්තාව",
  },
  ta: {
    title: "வேதியியல் அமைப்பு ஆராய்வி",
    description: "வேதியியல் பெயர் அல்லது வாய்ப்பாட்டைப் பயன்படுத்தி சேர்மங்களைத் தேடி 3D அமைப்புகளை ஆராயுங்கள்.",
    searchLabel: "வேதியியல் பெயர் அல்லது வாய்ப்பாட்டைத் தேடுங்கள்",
    placeholder: "MnSO4, water, H2SO4, glucose முயற்சிக்கவும்...",
    search: "3D ஆராய்க",
    loading: "வேதியியல் தரவுத்தளங்களில் தேடுகிறது...",
    instructions: "சுழற்ற இழுக்கவும் · பெரிதாக்க உருட்டவும்",
    atoms: "அணுக்கள்",
    bonds: "பிணைப்புகள்",
    formula: "வேதியியல் வாய்ப்பாடு",
    weight: "மூலக்கூறு நிறை",
    name: "சேர்மத்தின் பெயர்",
    cid: "தரவுத்தள ID",
    noResults: "சேர்மம் கிடைக்கவில்லை. பெயர் அல்லது வாய்ப்பாட்டைச் சரிபார்க்கவும்.",
    no3d: "இந்தத் தேடலுக்கு சரிபார்க்கப்பட்ட 3D மூலக்கூறு அல்லது படிக அமைப்பு கிடைக்கவில்லை.",
    error: "அமைப்பைப் பெற முடியவில்லை. மீண்டும் முயற்சிக்கவும்.",
    empty: "3D அமைப்பை ஆராய ஒரு வேதியியல் சேர்மத்தைத் தேடுங்கள்.",
    source: "மூலக்கூறு அமைப்புகள்: PubChem. படிக அமைப்புகள்: Crystallography Open Database (COD).",
    examples: "தேடல் எடுத்துக்காட்டுகள்",
    structure: "அமைப்பு வகை",
    molecular: "மூலக்கூறு அமைப்பு",
    crystal: "படிக அலகு செல்",
    crystalNotice: "இது COD CIF பதிவிலிருந்து உருவாக்கப்பட்ட படிக அலகு செல் காட்சி. பதிவுசெய்யப்பட்ட பகுதி ஆயத்தொலைவுகள் மற்றும் சமச்சீர் நிலைகள் காட்டப்படுகின்றன. பிணைப்புகள் ஊகிக்கப்படவில்லை.",
    molecularNotice: "இது தரவுத்தளத்திலிருந்து பெறப்பட்ட 3D மூலக்கூறு மாதிரி. இது திண்ம நிலையில் உள்ள முழு அமைப்பையும் அவசியமாகக் காட்டாது.",
    database: "வேதியியல் அமைப்பு தரவுத்தளம்",
    badge: "3D வேதியியல் ஆய்வகம்",
    suggestions: "வேறு தேடலை முயற்சிக்கவும்",
    spaceGroup: "வெளி குழு",
    unitCell: "அலகு செல் பரிமாணங்கள் (Å)",
    sourceNote: "படிக ஆயத்தொலைவுகள் மற்றும் செல் அளவுருக்கள் CIF பதிவிலிருந்து பெறப்படுகின்றன. வெவ்வேறு நிலைகள், ஹைட்ரேட்டுகள் மற்றும் வெப்பநிலைகளில் அமைப்பு மாறலாம்.",
    crystalFallback: "மூலக்கூறு மாதிரி கிடைக்காததால் COD இல் பரிசோதனை படிக அமைப்பு தேடப்பட்டது.",
    results: "COD பதிவு",
  },
};

const ATOM_COLORS: Record<string, string> = {
  H: "#ffffff", C: "#52525b", N: "#2563eb", O: "#ef4444",
  F: "#22c55e", Cl: "#16a34a", Br: "#92400e", I: "#7c3aed",
  S: "#eab308", P: "#f97316", B: "#f59e0b", Na: "#8b5cf6",
  K: "#a855f7", Ca: "#22c55e", Mn: "#a855f7", Fe: "#b45309",
  Cu: "#0d9488", Zn: "#64748b", Mg: "#10b981", Al: "#94a3b8",
  Si: "#d97706", Li: "#a78bfa", Ni: "#16a34a", Co: "#2563eb",
  Cr: "#64748b", Ag: "#cbd5e1", Au: "#eab308", Hg: "#94a3b8",
  Pb: "#64748b", Sr: "#22c55e", Ba: "#22c55e",
};

function getAtomColor(element: string) {
  return ATOM_COLORS[element] || "#94a3b8";
}

function parseSDF(sdf: string): { atoms: AtomData[]; bonds: BondData[] } {
  const lines = sdf.split(/\r?\n/);
  if (lines.some((line) => line.includes("V3000"))) {
    throw new Error("UNSUPPORTED_FORMAT");
  }

  const counts = lines[3];
  if (!counts) throw new Error("INVALID_STRUCTURE");

  const atomCount = Number.parseInt(counts.slice(0, 3).trim(), 10);
  const bondCount = Number.parseInt(counts.slice(3, 6).trim(), 10);

  if (!Number.isFinite(atomCount) || !Number.isFinite(bondCount) ||
      atomCount < 1 || atomCount > 1000 || bondCount < 0 || bondCount > 3000) {
    throw new Error("INVALID_STRUCTURE");
  }

  const atoms: AtomData[] = [];
  for (let i = 0; i < atomCount; i++) {
    const line = lines[4 + i];
    if (!line) throw new Error("INVALID_STRUCTURE");

    const x = Number.parseFloat(line.slice(0, 10).trim());
    const y = Number.parseFloat(line.slice(10, 20).trim());
    const z = Number.parseFloat(line.slice(20, 30).trim());
    const element = line.slice(31, 34).trim();

    if (![x, y, z].every(Number.isFinite) || !element) {
      throw new Error("INVALID_STRUCTURE");
    }
    atoms.push({ element, position: [x, y, z] });
  }

  const bonds: BondData[] = [];
  const bondStart = 4 + atomCount;
  for (let i = 0; i < bondCount; i++) {
    const line = lines[bondStart + i];
    if (!line) throw new Error("INVALID_STRUCTURE");

    const from = Number.parseInt(line.slice(0, 3).trim(), 10) - 1;
    const to = Number.parseInt(line.slice(3, 6).trim(), 10) - 1;
    const order = Number.parseInt(line.slice(6, 9).trim(), 10);

    if (!Number.isInteger(from) || !Number.isInteger(to) ||
        from < 0 || to < 0 || from >= atomCount || to >= atomCount) {
      throw new Error("INVALID_STRUCTURE");
    }
    bonds.push({ from, to, order: Number.isFinite(order) ? order : 1 });
  }
  return { atoms, bonds };
}

function preparePositions(atoms: AtomData[]): AtomData[] {
  if (!atoms.length) return [];
  const center: Position = [0, 0, 0];

  atoms.forEach(({ position }) => {
    center[0] += position[0];
    center[1] += position[1];
    center[2] += position[2];
  });

  center[0] /= atoms.length;
  center[1] /= atoms.length;
  center[2] /= atoms.length;

  const centered = atoms.map((atom) => ({
    ...atom,
    position: [
      atom.position[0] - center[0],
      atom.position[1] - center[1],
      atom.position[2] - center[2],
    ] as Position,
  }));

  const maxDistance = Math.max(
    ...centered.map((atom) => Math.hypot(...atom.position)), 0.1
  );
  const scale = 2.2 / maxDistance;

  return centered.map((atom) => ({
    ...atom,
    position: [
      atom.position[0] * scale,
      atom.position[1] * scale,
      atom.position[2] * scale,
    ],
  }));
}

function Atom({ atom, radius = 0.16 }: { atom: AtomData; radius?: number }) {
  return (
    <group position={atom.position}>
      <mesh castShadow>
        <sphereGeometry args={[radius, 20, 20]} />
        <meshStandardMaterial color={getAtomColor(atom.element)} roughness={0.32} />
      </mesh>
      <Text
        position={[0, radius + 0.08, 0]}
        fontSize={Math.max(0.075, radius * 0.7)}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.01}
        outlineColor="#0b1220"
      >
        {atom.element}
      </Text>
    </group>
  );
}

function Bond({ start, end, order }: {
  start: AtomData;
  end: AtomData;
  order: number;
}) {
  const direction = new THREE.Vector3(
    end.position[0] - start.position[0],
    end.position[1] - start.position[1],
    end.position[2] - start.position[2]
  );
  const length = direction.length();
  if (!length) return null;

  const midpoint: Position = [
    (start.position[0] + end.position[0]) / 2,
    (start.position[1] + end.position[1]) / 2,
    (start.position[2] + end.position[2]) / 2,
  ];
  const quaternion = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0), direction.normalize()
  );
  const offsets = order >= 3 ? [-0.075, 0, 0.075] : order === 2 ? [-0.045, 0.045] : [0];

  return (
    <group position={midpoint} quaternion={quaternion}>
      {offsets.map((offset, index) => (
        <mesh key={index} position={[offset, 0, 0]}>
          <cylinderGeometry args={[0.035, 0.035, length, 10]} />
          <meshStandardMaterial color="#94a3b8" />
        </mesh>
      ))}
    </group>
  );
}

function MoleculeModel({ atoms, bonds }: {
  atoms: AtomData[];
  bonds: BondData[];
}) {
  const positioned = useMemo(() => preparePositions(atoms), [atoms]);

  return (
    <group>
      {bonds.map((bond, index) => {
        const start = positioned[bond.from];
        const end = positioned[bond.to];
        if (!start || !end) return null;
        return <Bond key={`bond-${index}`} start={start} end={end} order={bond.order} />;
      })}
      {positioned.map((atom, index) => (
        <Atom key={`${atom.element}-${index}`} atom={atom} />
      ))}
    </group>
  );
}

/* CIF helpers: parse the unit-cell parameters, fractional atom coordinates,
   and common symmetry-operation fields used by COD CIF records. */

function cifTokens(value: string): string[] {
  return value.match(/'(?:[^']*)'|"(?:[^"]*)"|[^\s]+/g)?.map((token) =>
    token.replace(/^['"]|['"]$/g, "")
  ) || [];
}

function parseCifNumber(value?: string): number | undefined {
  if (!value || value === "." || value === "?") return undefined;
  const cleaned = value.replace(/\([^)]*\)$/, "");
  const number = Number(cleaned);
  return Number.isFinite(number) ? number : undefined;
}

function readCifScalar(cif: string, tag: string): string | undefined {
  const escaped = tag.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = cif.match(new RegExp(`^\\s*${escaped}\\s+(.+?)\\s*$`, "im"));
  return match?.[1]?.trim().replace(/^['"]|['"]$/g, "");
}

function readCifLoop(cif: string, requiredTags: string[]): string[][] {
  const lines = cif.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].trim().toLowerCase() !== "loop_") continue;

    const tags: string[] = [];
    let j = i + 1;
    while (j < lines.length && lines[j].trim().startsWith("_")) {
      tags.push(lines[j].trim().split(/\s+/)[0].toLowerCase());
      j++;
    }

    if (!requiredTags.every((tag) => tags.includes(tag.toLowerCase()))) continue;

    const values: string[] = [];
    while (j < lines.length) {
      const trimmed = lines[j].trim();
      if (!trimmed || trimmed.startsWith("#")) {
        j++;
        if (values.length) break;
        continue;
      }
      if (trimmed.toLowerCase() === "loop_" || trimmed.startsWith("_") ||
          trimmed.toLowerCase().startsWith("data_")) break;
      values.push(...cifTokens(trimmed));
      j++;
    }

    const rows: string[][] = [];
    for (let k = 0; k + tags.length <= values.length; k += tags.length) {
      rows.push(values.slice(k, k + tags.length));
    }
    return rows.map((row) => {
      const mapped: Record<string, string> = {};
      tags.forEach((tag, index) => { mapped[tag] = row[index]; });
      return requiredTags.map((tag) => mapped[tag.toLowerCase()] || "");
    });
  }
  return [];
}

function parseSymmetryCoordinate(expression: string, x: number, y: number, z: number): number {
  const compact = expression.toLowerCase().replace(/\s+/g, "");
  const terms = compact.match(/[+-]?[^+-]+/g) || [];
  let result = 0;

  for (const term of terms) {
    const sign = term.startsWith("-") ? -1 : 1;
    const body = term.replace(/^[+-]/, "");
    if (body === "x") result += sign * x;
    else if (body === "y") result += sign * y;
    else if (body === "z") result += sign * z;
    else if (body.includes("x") || body.includes("y") || body.includes("z")) {
      const variable = body.slice(-1);
      const coefficient = body.slice(0, -1);
      let factor = 1;
      if (coefficient) {
        const parts = coefficient.split("/");
        factor = parts.length === 2
          ? Number(parts[0]) / Number(parts[1])
          : Number(coefficient);
      }
      result += sign * factor * (variable === "x" ? x : variable === "y" ? y : z);
    } else {
      const parts = body.split("/");
      const constant = parts.length === 2
        ? Number(parts[0]) / Number(parts[1])
        : Number(body);
      if (Number.isFinite(constant)) result += sign * constant;
    }
  }
  return ((result % 1) + 1) % 1;
}

function getSymmetryOperations(cif: string): string[] {
  const operationTags = [
    "_space_group_symop_operation_xyz",
    "_symmetry_equiv_pos_as_xyz",
  ];
  for (const tag of operationTags) {
    const rows = readCifLoop(cif, [tag]);
    if (rows.length) return rows.map((row) => row[0]);
  }

  const scalar = operationTags
    .map((tag) => readCifScalar(cif, tag))
    .find(Boolean);

  return scalar ? [scalar] : ["x,y,z"];
}

function fractionalToCartesian(
  x: number,
  y: number,
  z: number,
  cell: CrystalCompound["cell"]
): Position {
  const rad = Math.PI / 180;
  const alpha = cell.alpha * rad;
  const beta = cell.beta * rad;
  const gamma = cell.gamma * rad;

  const cosA = Math.cos(alpha);
  const cosB = Math.cos(beta);
  const cosG = Math.cos(gamma);
  const sinG = Math.sin(gamma);

  const vx: Position = [cell.a, 0, 0];
  const vy: Position = [cell.b * cosG, cell.b * sinG, 0];

  const cx = cell.c * cosB;
  const cy = cell.c * (cosA - cosB * cosG) / sinG;
  const czSquared = cell.c * cell.c - cx * cx - cy * cy;
  const vz: Position = [cx, cy, Math.sqrt(Math.max(0, czSquared))];

  return [
    x * vx[0] + y * vy[0] + z * vz[0],
    x * vx[1] + y * vy[1] + z * vz[1],
    x * vx[2] + y * vy[2] + z * vz[2],
  ];
}

function parseCIF(cif: string) {
  const a = parseCifNumber(readCifScalar(cif, "_cell_length_a"));
  const b = parseCifNumber(readCifScalar(cif, "_cell_length_b"));
  const c = parseCifNumber(readCifScalar(cif, "_cell_length_c"));
  const alpha = parseCifNumber(readCifScalar(cif, "_cell_angle_alpha")) ?? 90;
  const beta = parseCifNumber(readCifScalar(cif, "_cell_angle_beta")) ?? 90;
  const gamma = parseCifNumber(readCifScalar(cif, "_cell_angle_gamma")) ?? 90;

  if (!a || !b || !c || Math.sin(gamma * Math.PI / 180) === 0) {
    throw new Error("INVALID_CIF_CELL");
  }

  const cell = { a, b, c, alpha, beta, gamma };

  const atomRows = readCifLoop(cif, [
    "_atom_site_fract_x",
    "_atom_site_fract_y",
    "_atom_site_fract_z",
  ]);

  if (!atomRows.length) throw new Error("NO_CIF_ATOMS");

  const fullAtomRows = readCifLoop(cif, [
    "_atom_site_type_symbol",
    "_atom_site_fract_x",
    "_atom_site_fract_y",
    "_atom_site_fract_z",
  ]);

  const labelRows = fullAtomRows.length ? fullAtomRows : atomRows;
  const symmetry = getSymmetryOperations(cif);
  const unique = new Map<string, { element: string; frac: Position }>();

  for (const row of labelRows) {
    const element = row[0].replace(/[0-9+-]/g, "");
    const fx = Number(row[1]);
    const fy = Number(row[2]);
    const fz = Number(row[3]);
    if (!element || ![fx, fy, fz].every(Number.isFinite)) continue;

    for (const operation of symmetry) {
      const parts = operation.replace(/'/g, "").split(",");
      if (parts.length !== 3) continue;

      const frac: Position = [
        parseSymmetryCoordinate(parts[0], fx, fy, fz),
        parseSymmetryCoordinate(parts[1], fx, fy, fz),
        parseSymmetryCoordinate(parts[2], fx, fy, fz),
      ];

      const key = `${element}:${frac.map((v) => Math.round(v * 10000)).join(",")}`;
      if (!unique.has(key)) unique.set(key, { element, frac });
    }
  }

  if (!unique.size) throw new Error("NO_CIF_ATOMS");

  const rawAtoms: AtomData[] = Array.from(unique.values()).map(({ element, frac }) => ({
    element,
    position: fractionalToCartesian(frac[0], frac[1], frac[2], cell),
  }));

  // Scale the cell and atoms together for display. This preserves the unit-cell geometry.
  const cellCorners = [
    fractionalToCartesian(0, 0, 0, cell),
    fractionalToCartesian(1, 0, 0, cell),
    fractionalToCartesian(0, 1, 0, cell),
    fractionalToCartesian(0, 0, 1, cell),
  ];
  const maxLength = Math.max(
    ...cellCorners.map((p) => Math.hypot(...p)),
    0.1
  );
  const scale = 3.6 / maxLength;

  const center: Position = [
    (cellCorners[0][0] + cellCorners[1][0] + cellCorners[2][0] + cellCorners[3][0]) / 4,
    (cellCorners[0][1] + cellCorners[1][1] + cellCorners[2][1] + cellCorners[3][1]) / 4,
    (cellCorners[0][2] + cellCorners[1][2] + cellCorners[2][2] + cellCorners[3][2]) / 4,
  ];

  const atoms = rawAtoms.map((atom) => ({
    ...atom,
    position: [
      (atom.position[0] - center[0]) * scale,
      (atom.position[1] - center[1]) * scale,
      (atom.position[2] - center[2]) * scale,
    ] as Position,
  }));

  const corners = [
    [0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0],
    [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1],
  ].map(([x, y, z]) => {
    const p = fractionalToCartesian(x, y, z, cell);
    return [
      (p[0] - center[0]) * scale,
      (p[1] - center[1]) * scale,
      (p[2] - center[2]) * scale,
    ] as Position;
  });

  const spaceGroup =
    readCifScalar(cif, "_space_group_name_h-m_alt") ||
    readCifScalar(cif, "_symmetry_space_group_name_h-m") ||
    readCifScalar(cif, "_space_group_name_h-m_full") ||
    "Not specified";

  return { atoms, cell, corners, spaceGroup };
}

function UnitCell({ corners }: { corners: Position[] }) {
  const edges = [
    [0, 1], [1, 2], [2, 3], [3, 0],
    [4, 5], [5, 6], [6, 7], [7, 4],
    [0, 4], [1, 5], [2, 6], [3, 7],
  ];

  return (
    <group>
      {edges.map(([from, to], index) => {
        const start = corners[from];
        const end = corners[to];
        const direction = new THREE.Vector3(
          end[0] - start[0], end[1] - start[1], end[2] - start[2]
        );
        const length = direction.length();
        const midpoint: Position = [
          (start[0] + end[0]) / 2,
          (start[1] + end[1]) / 2,
          (start[2] + end[2]) / 2,
        ];
        const quaternion = new THREE.Quaternion().setFromUnitVectors(
          new THREE.Vector3(0, 1, 0), direction.normalize()
        );
        return (
          <mesh key={index} position={midpoint} quaternion={quaternion}>
            <cylinderGeometry args={[0.012, 0.012, length, 6]} />
            <meshBasicMaterial color="#38bdf8" />
          </mesh>
        );
      })}
    </group>
  );
}

function CrystalModel({ atoms, corners }: {
  atoms: AtomData[];
  corners: Position[];
}) {
  return (
    <group>
      <UnitCell corners={corners} />
      {atoms.map((atom, index) => (
        <Atom key={`${atom.element}-${index}`} atom={atom} radius={0.105} />
      ))}
    </group>
  );
}

async function fetchJson(url: string) {
  const response = await fetch(url);
  if (!response.ok) throw new Error("NOT_FOUND");
  return response.json();
}

async function resolvePubChem(searchTerm: string): Promise<number> {
  const encoded = encodeURIComponent(searchTerm.trim());

  try {
    const data = await fetchJson(
      `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/${encoded}/cids/JSON`
    );
    const cid = data?.IdentifierList?.CID?.[0];
    if (Number.isInteger(cid)) return cid;
  } catch {
    // Continue with formula lookup.
  }

  try {
    const data = await fetchJson(
      `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/fastformula/${encoded}/cids/JSON`
    );
    const cid = data?.IdentifierList?.CID?.[0];
    if (Number.isInteger(cid)) return cid;
  } catch {
    // PubChem did not resolve this search.
  }

  throw new Error("COMPOUND_NOT_FOUND");
}

async function fetchMolecularCompound(
  searchTerm: string
): Promise<MolecularCompound> {
  const cid = await resolvePubChem(searchTerm);
  const propertyData = await fetchJson(
    `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/${cid}/property/MolecularFormula,MolecularWeight,IUPACName/JSON`
  );
  const properties = propertyData?.PropertyTable?.Properties?.[0];
  if (!properties) throw new Error("COMPOUND_NOT_FOUND");

  const sdfResponse = await fetch(
    `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/${cid}/SDF?record_type=3d`
  );
  if (!sdfResponse.ok) throw new Error("NO_MOLECULAR_3D");

  const parsed = parseSDF(await sdfResponse.text());

  return {
    kind: "molecule",
    name: properties.IUPACName || searchTerm,
    formula: properties.MolecularFormula || searchTerm,
    molecularWeight: properties.MolecularWeight
      ? `${properties.MolecularWeight} g/mol`
      : "N/A",
    cid,
    atoms: parsed.atoms,
    bonds: parsed.bonds,
  };
}

function hillFormula(input: string): string {
  const normalized = input.replace(/\s+/g, "").replace(/·/g, ".");
  const parts = normalized.match(/[A-Z][a-z]?\d*(?:\.\d+)?/g) || [];
  if (!parts.length) return normalized;

  const counts = new Map<string, number>();
  for (const part of parts) {
    const match = part.match(/^([A-Z][a-z]?)(.*)$/);
    if (!match) continue;
    const count = match[2] ? Number(match[2]) : 1;
    counts.set(match[1], (counts.get(match[1]) || 0) + (Number.isFinite(count) ? count : 1));
  }

  const keys = Array.from(counts.keys());
  const ordered = keys.includes("C")
    ? ["C", ...(keys.includes("H") ? ["H"] : []), ...keys.filter((k) => k !== "C" && k !== "H").sort()]
    : keys.sort();

  return ordered.map((element) => {
    const count = counts.get(element) || 1;
    return `${element}${count === 1 ? "" : count}`;
  }).join(" ");
}

async function searchCOD(searchTerm: string): Promise<CrystalCompound> {
  const formula = hillFormula(searchTerm);
  const params = new URLSearchParams({
    formula,
    format: "json",
  });

  let results: any;
  try {
    results = await fetchJson(
      `https://www.crystallography.net/cod/result?${params.toString()}`
    );
  } catch {
    // Some names are better resolved using COD metadata text search.
    const textParams = new URLSearchParams({
      text: searchTerm,
      format: "json",
    });
    results = await fetchJson(
      `https://www.crystallography.net/cod/result?${textParams.toString()}`
    );
  }

  const rows = Array.isArray(results)
    ? results
    : results?.data || results?.results || results?.entries || [];

  if (!rows.length) throw new Error("NO_COD_RECORD");

  const first = rows.find((row: any) => row.file || row.id || row.cod_id) || rows[0];
  const codId = String(first.file || first.id || first.cod_id || "").replace(/\D/g, "");
  if (!codId) throw new Error("NO_COD_RECORD");

  const cifResponse = await fetch(
    `https://www.crystallography.net/cod/${codId}.cif`
  );
  if (!cifResponse.ok) throw new Error("NO_COD_RECORD");

  const cif = await cifResponse.text();
  if (!cif.includes("_cell_length_a")) throw new Error("INVALID_CIF");

  const parsed = parseCIF(cif);
  const cifFormula =
    readCifScalar(cif, "_chemical_formula_sum") ||
    readCifScalar(cif, "_chemical_formula_structural") ||
    formula.replace(/\s/g, "");

  return {
    kind: "crystal",
    name: first.compound || first.name || first.common_name || searchTerm,
    formula: cifFormula.replace(/['"]/g, ""),
    codId,
    atoms: parsed.atoms,
    bonds: [],
    cell: parsed.cell,
    spaceGroup: parsed.spaceGroup,
    corners: parsed.corners,
  };
}

export default function CompoundExplorer() {
  const { language } = useLanguage();
  const t = translations[language];

  const [query, setQuery] = useState("");
  const [compound, setCompound] = useState<CompoundData | null>(null);
  const [crystalCorners, setCrystalCorners] = useState<Position[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [usedCrystalFallback, setUsedCrystalFallback] = useState(false);

  async function searchCompound(searchTerm = query) {
    const searchValue = searchTerm.trim();
    if (!searchValue || loading) return;

    setQuery(searchValue);
    setCompound(null);
    setCrystalCorners([]);
    setError("");
    setLoading(true);
    setUsedCrystalFallback(false);

    try {
      try {
        const molecule = await fetchMolecularCompound(searchValue);
        setCompound(molecule);
      } catch {
        // If no PubChem molecular conformer exists, try COD crystal data.
        const crystal = await searchCOD(searchValue);
        setCompound(crystal);
        setCrystalCorners(crystal.corners);
        setUsedCrystalFallback(true);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "";
      setError(
        message === "COMPOUND_NOT_FOUND"
          ? t.noResults
          : message === "NO_COD_RECORD" || message === "NO_MOLECULAR_3D"
            ? t.no3d
            : t.error
      );
    } finally {
      setLoading(false);
    }
  }

  const examples = [
    "Water", "Ammonia", "Methane", "Carbon dioxide", "Ethanol",
    "Glucose", "Sulfuric acid", "Benzene", "Acetic acid",
    "Sodium chloride", "Calcium carbonate", "MnSO4",
  ];

  return (
    <section className="compound-explorer">
      <div className="molecular-heading">
        <div>
          <span className="molecular-eyebrow">{t.database}</span>
          <h2>{t.title}</h2>
          <p>{t.description}</p>
        </div>
        <span className="molecular-live">{t.badge}</span>
      </div>

      <div className="molecular-panel compound-search-panel">
        <label className="molecular-label" htmlFor="compound-search">
          {t.searchLabel}
        </label>

        <form
          className="compound-search-form"
          onSubmit={(event) => {
            event.preventDefault();
            void searchCompound();
          }}
        >
          <input
            id="compound-search"
            className="element-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t.placeholder}
          />
          <button type="submit" disabled={loading || !query.trim()}>
            {loading ? "..." : t.search}
          </button>
        </form>

        <p className="molecular-label">{t.examples}</p>
        <div className="compound-examples">
          {examples.map((example) => (
            <button
              key={example}
              type="button"
              onClick={() => void searchCompound(example)}
              disabled={loading}
            >
              {example}
            </button>
          ))}
        </div>
      </div>

      {loading && (
        <div className="molecular-panel compound-message">{t.loading}</div>
      )}

      {error && (
        <div className="molecular-panel compound-message compound-error">
          {error}
          <p>{t.suggestions}</p>
        </div>
      )}

      {!loading && !error && !compound && (
        <div className="molecular-panel compound-message">{t.empty}</div>
      )}

      {compound && (
        <>
          {usedCrystalFallback && (
            <div className="molecular-panel compound-message">
              {t.crystalFallback}
            </div>
          )}

          <div className="compound-result-layout">
            <div className="molecular-viewer compound-viewer">
              <div className="molecular-viewer-top">
                <span>
                  {compound.kind === "crystal" ? t.crystal : t.molecular}
                </span>
                <span>{t.instructions}</span>
              </div>

              <div className="molecular-canvas">
                <Canvas camera={{ position: [0, 0, 7], fov: 45 }} dpr={[1, 2]}>
                  <color attach="background" args={["#0b1220"]} />
                  <ambientLight intensity={1.5} />
                  <directionalLight position={[4, 5, 5]} intensity={2.2} />
                  <pointLight position={[-4, -2, -3]} intensity={1.2} />

                  {compound.kind === "molecule" ? (
                    <MoleculeModel atoms={compound.atoms} bonds={compound.bonds} />
                  ) : (
                    <CrystalModel atoms={compound.atoms} corners={crystalCorners} />
                  )}

                  <OrbitControls
                    enableDamping
                    dampingFactor={0.06}
                    enablePan
                    minDistance={2}
                    maxDistance={18}
                  />
                </Canvas>
              </div>

              <div className="molecular-viewer-footer">
                <span>{t.atoms}: {compound.atoms.length}</span>
                <span>
                  {compound.kind === "molecule"
                    ? `${t.bonds}: ${compound.bonds.length}`
                    : t.crystal}
                </span>
              </div>
            </div>

            <aside className="molecular-sidebar">
              <div className="molecular-panel molecular-info">
                <span className="molecular-label">{t.name}</span>
                <h3>{compound.name}</h3>

                <div className="molecular-stat">
                  <span>{t.formula}</span>
                  <strong>{compound.formula}</strong>
                </div>

                <div className="molecular-stat">
                  <span>{t.structure}</span>
                  <strong>{compound.kind === "crystal" ? t.crystal : t.molecular}</strong>
                </div>

                {compound.kind === "molecule" ? (
                  <>
                    <div className="molecular-stat">
                      <span>{t.weight}</span>
                      <strong>{compound.molecularWeight}</strong>
                    </div>
                    <div className="molecular-stat">
                      <span>{t.cid}</span>
                      <strong>{compound.cid}</strong>
                    </div>
                    <div className="molecular-stat">
                      <span>{t.bonds}</span>
                      <strong>{compound.bonds.length}</strong>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="molecular-stat">
                      <span>{t.results}</span>
                      <strong>{compound.codId}</strong>
                    </div>
                    <div className="molecular-stat">
                      <span>{t.spaceGroup}</span>
                      <strong>{compound.spaceGroup}</strong>
                    </div>
                    <div className="molecular-stat">
                      <span>{t.unitCell}</span>
                      <strong>
                        {`${compound.cell.a.toFixed(2)} × ${compound.cell.b.toFixed(2)} × ${compound.cell.c.toFixed(2)}`}
                      </strong>
                    </div>
                  </>
                )}
              </div>
            </aside>
          </div>

          <div className="molecular-panel compound-message">
            {compound.kind === "crystal" ? t.crystalNotice : t.molecularNotice}
          </div>
          <p className="molecular-disclaimer">{t.sourceNote}</p>
          <p className="compound-source">{t.source}</p>
        </>
      )}
    </section>
  );
}

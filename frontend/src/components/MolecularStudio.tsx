
import { useMemo, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Text } from "@react-three/drei";
import { elements, type Element } from "../data/elements";
import { useLanguage } from "../i18n/LanguageContext";
import CompoundExplorer from "./CompoundExplorer";

const CATEGORY_COLORS: Record<string, string> = {
  "alkali-metal": "#f97316",
  "alkaline-earth": "#eab308",
  "transition-metal": "#60a5fa",
  "post-transition": "#a78bfa",
  metalloid: "#2dd4bf",
  halogen: "#22c55e",
  "noble-gas": "#ec4899",
  nonmetal: "#38bdf8",
  lanthanide: "#c084fc",
  actinide: "#fb7185",
  unknown: "#94a3b8",
};

const translations = {
  en: {
    eyebrow: "INTERACTIVE PERIODIC TABLE EXPERIENCE",
    title: "3D Molecular Studio",
    description:
      "Explore chemical elements and compounds in an interactive 3D environment.",
    elementCount: "118 ELEMENTS",
    elementsTab: "Elements",
    compoundsTab: "Compounds",
    viewer: "3D ATOM VISUALIZATION",
    rotateZoom: "Drag to rotate · Scroll to zoom",
    interactive: "Interactive 3D element",
    explore: "Rotate and zoom to explore",
    selectElement: "SELECT AN ELEMENT",
    search: "Search name, symbol or number...",
    noResults: "No matching elements found.",
    showing: "Showing",
    of: "of",
    elements: "elements",
    information: "ELEMENT INFORMATION",
    elementName: "Element name",
    atomicNumber: "Atomic number",
    atomicMass: "Atomic mass",
    category: "Category",
    group: "Group",
    period: "Period",
    physicalState: "Physical state",
    electronConfiguration: "ELECTRON CONFIGURATION",
    notAvailable: "Not available",
    hideLabel: "Hide atom label",
    showLabel: "Show atom label",
    on: "ON",
    off: "OFF",
    disclaimer:
      "The 3D sphere is a visual representation of an element, not a scientifically scaled atomic structure. Real atomic dimensions and electron distributions are not represented by this model.",
    atomicNumberLabel: "ATOMIC NUMBER",
    na: "N/A",
    categories: {
      "alkali-metal": "Alkali metal",
      "alkaline-earth": "Alkaline earth metal",
      "transition-metal": "Transition metal",
      "post-transition": "Post-transition metal",
      metalloid: "Metalloid",
      halogen: "Halogen",
      "noble-gas": "Noble gas",
      nonmetal: "Nonmetal",
      lanthanide: "Lanthanide",
      actinide: "Actinide",
      unknown: "Unknown",
    },
    phases: {
      solid: "Solid",
      liquid: "Liquid",
      gas: "Gas",
      unknown: "Unknown",
    },
  },

  si: {
    eyebrow: "අන්තර්ක්‍රියාකාරී ආවර්තිතා වගු අත්දැකීම",
    title: "ත්‍රිමාණ අණුක විද්‍යාගාරය",
    description:
      "අන්තර්ක්‍රියාකාරී ත්‍රිමාණ පරිසරයක් තුළ රසායනික මූලද්‍රව්‍ය සහ සංයෝග ගවේෂණය කරන්න.",
    elementCount: "මූලද්‍රව්‍ය 118",
    elementsTab: "මූලද්‍රව්‍ය",
    compoundsTab: "සංයෝග",
    viewer: "ත්‍රිමාණ පරමාණු දෘශ්‍යකරණය",
    rotateZoom: "භ්‍රමණය කිරීමට ඇදගෙන යන්න · විශාල කිරීමට අනුචලනය කරන්න",
    interactive: "අන්තර්ක්‍රියාකාරී ත්‍රිමාණ මූලද්‍රව්‍යය",
    explore: "ගවේෂණය කිරීමට භ්‍රමණය කර විශාල කරන්න",
    selectElement: "මූලද්‍රව්‍යයක් තෝරන්න",
    search: "නම, සංකේතය හෝ අංකය සොයන්න...",
    noResults: "ගැළපෙන මූලද්‍රව්‍ය හමු නොවීය.",
    showing: "පෙන්වන්නේ",
    of: "න්",
    elements: "මූලද්‍රව්‍ය",
    information: "මූලද්‍රව්‍ය තොරතුරු",
    elementName: "මූලද්‍රව්‍යයේ නම",
    atomicNumber: "පරමාණුක අංකය",
    atomicMass: "පරමාණුක ස්කන්ධය",
    category: "වර්ගය",
    group: "කාණ්ඩය",
    period: "ආවර්තය",
    physicalState: "භෞතික තත්ත්වය",
    electronConfiguration: "ඉලෙක්ට්‍රෝන වින්‍යාසය",
    notAvailable: "ලබා ගත නොහැක",
    hideLabel: "පරමාණු ලේබලය සඟවන්න",
    showLabel: "පරමාණු ලේබලය පෙන්වන්න",
    on: "ක්‍රියාත්මකයි",
    off: "අක්‍රියයි",
    disclaimer:
      "ත්‍රිමාණ ගෝලය මූලද්‍රව්‍යයක දෘශ්‍ය නිරූපණයක් පමණි. එය විද්‍යාත්මක පරිමාණයට අනුව සකස් කළ පරමාණුක ව්‍යුහයක් නොවේ. සැබෑ පරමාණුක මානයන් සහ ඉලෙක්ට්‍රෝන ව්‍යාප්තිය මෙම ආකෘතියෙන් නිරූපණය නොවේ.",
    atomicNumberLabel: "පරමාණුක අංකය",
    na: "අදාළ නොවේ",
    categories: {
      "alkali-metal": "ක්ෂාර ලෝහ",
      "alkaline-earth": "ක්ෂාරීය පාංශු ලෝහ",
      "transition-metal": "සංක්‍රාන්ති ලෝහ",
      "post-transition": "සංක්‍රාන්තියෙන් පසු ලෝහ",
      metalloid: "අර්ධ ලෝහ",
      halogen: "හැලජන",
      "noble-gas": "උච්ච වායු",
      nonmetal: "අලෝහ",
      lanthanide: "ලැන්තනයිඩ්",
      actinide: "ඇක්ටිනයිඩ්",
      unknown: "නොදන්නා",
    },
    phases: {
      solid: "ඝන",
      liquid: "ද්‍රව",
      gas: "වායු",
      unknown: "නොදන්නා",
    },
  },

  ta: {
    eyebrow: "ஊடாடும் ஆவர்த்தன அட்டவணை அனுபவம்",
    title: "3D மூலக்கூறு ஆய்வகம்",
    description:
      "ஊடாடும் 3D சூழலில் வேதியியல் தனிமங்களையும் சேர்மங்களையும் ஆராயுங்கள்.",
    elementCount: "118 தனிமங்கள்",
    elementsTab: "தனிமங்கள்",
    compoundsTab: "சேர்மங்கள்",
    viewer: "3D அணு காட்சிப்படுத்தல்",
    rotateZoom: "சுழற்ற இழுக்கவும் · பெரிதாக்க உருட்டவும்",
    interactive: "ஊடாடும் 3D தனிமம்",
    explore: "ஆராய சுழற்றிப் பெரிதாக்கவும்",
    selectElement: "ஒரு தனிமத்தைத் தேர்ந்தெடுக்கவும்",
    search: "பெயர், குறியீடு அல்லது எண்ணைத் தேடுங்கள்...",
    noResults: "பொருந்தும் தனிமங்கள் எதுவும் கிடைக்கவில்லை.",
    showing: "காட்டப்படுவது",
    of: "இல்",
    elements: "தனிமங்கள்",
    information: "தனிமத் தகவல்கள்",
    elementName: "தனிமத்தின் பெயர்",
    atomicNumber: "அணு எண்",
    atomicMass: "அணுநிறை",
    category: "வகை",
    group: "தொகுதி",
    period: "தொடர்",
    physicalState: "பௌதிக நிலை",
    electronConfiguration: "எலக்ட்ரான் அமைப்பு",
    notAvailable: "கிடைக்கவில்லை",
    hideLabel: "அணு அடையாளத்தை மறை",
    showLabel: "அணு அடையாளத்தைக் காட்டு",
    on: "இயக்கம்",
    off: "நிறுத்தம்",
    disclaimer:
      "3D கோளம் ஒரு தனிமத்தின் காட்சிப் பிரதிநிதித்துவம் மட்டுமே; இது அறிவியல் அளவுகோலுக்கு ஏற்ப உருவாக்கப்பட்ட அணுக் கட்டமைப்பு அல்ல. உண்மையான அணு அளவுகளும் எலக்ட்ரான் பரம்பலும் இந்த மாதிரியில் காட்டப்படவில்லை.",
    atomicNumberLabel: "அணு எண்",
    na: "பொருந்தாது",
    categories: {
      "alkali-metal": "கார உலோகம்",
      "alkaline-earth": "கார மண் உலோகம்",
      "transition-metal": "இடைநிலை உலோகம்",
      "post-transition": "பிந்தைய இடைநிலை உலோகம்",
      metalloid: "உலோகப்போலி",
      halogen: "ஆலசன்",
      "noble-gas": "மந்த வாயு",
      nonmetal: "அலோகம்",
      lanthanide: "லாந்தனைடு",
      actinide: "ஆக்டினைடு",
      unknown: "தெரியாதது",
    },
    phases: {
      solid: "திண்மம்",
      liquid: "திரவம்",
      gas: "வாயு",
      unknown: "தெரியாதது",
    },
  },
};

function getElementColor(category: string) {
  return CATEGORY_COLORS[category] || CATEGORY_COLORS.unknown;
}

function AtomModel({
  element,
  showLabel,
  atomicNumberLabel,
}: {
  element: Element;
  showLabel: boolean;
  atomicNumberLabel: string;
}) {
  const color = getElementColor(element.category);

  return (
    <group>
      <mesh castShadow>
        <sphereGeometry args={[0.85, 64, 64]} />
        <meshPhysicalMaterial
          color={color}
          roughness={0.2}
          metalness={0.25}
          clearcoat={1}
          clearcoatRoughness={0.15}
        />
      </mesh>

      <mesh>
        <sphereGeometry args={[0.98, 48, 48]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.08}
          depthWrite={false}
        />
      </mesh>

      {showLabel && (
        <Text
          position={[0, 0, 0.88]}
          fontSize={0.45}
          color="#ffffff"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.025}
          outlineColor="#0f172a"
        >
          {element.symbol}
        </Text>
      )}

      <Text
        position={[0, -1.25, 0]}
        fontSize={0.16}
        color="#94a3b8"
        anchorX="center"
        anchorY="middle"
      >
        {`${atomicNumberLabel} ${element.number}`}
      </Text>
    </group>
  );
}

export default function MolecularStudio() {
  const { language } = useLanguage();
  const t = translations[language];

  const [activeTab, setActiveTab] = useState<"elements" | "compounds">(
    "elements"
  );

  const [selectedNumber, setSelectedNumber] = useState(1);
  const [search, setSearch] = useState("");
  const [showLabel, setShowLabel] = useState(true);

  const selectedElement =
    elements.find((element) => element.number === selectedNumber) ||
    elements[0];

  const filteredElements = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return elements;

    return elements.filter(
      (element) =>
        element.name.toLowerCase().includes(query) ||
        element.symbol.toLowerCase().includes(query) ||
        String(element.number).includes(query)
    );
  }, [search]);

  const color = getElementColor(selectedElement.category);

  const categoryLabel =
    t.categories[selectedElement.category as keyof typeof t.categories] ||
    selectedElement.category;

  const phaseLabel =
    t.phases[selectedElement.phase?.toLowerCase() as keyof typeof t.phases] ||
    selectedElement.phase;

  return (
    <section className="molecular-studio">
      <div className="molecular-heading">
        <div>
          <span className="molecular-eyebrow">{t.eyebrow}</span>
          <h2>{t.title}</h2>
          <p>{t.description}</p>
        </div>

        <span className="molecular-live">
          {activeTab === "elements" ? t.elementCount : "3D COMPOUNDS"}
        </span>
      </div>

      {/* Molecular Studio navigation */}
      <div className="molecular-tabs">
        <button
          type="button"
          className={activeTab === "elements" ? "active" : ""}
          onClick={() => setActiveTab("elements")}
        >
          {t.elementsTab}
        </button>

        <button
          type="button"
          className={activeTab === "compounds" ? "active" : ""}
          onClick={() => setActiveTab("compounds")}
        >
          {t.compoundsTab}
        </button>
      </div>

      {/* Elements explorer */}
      {activeTab === "elements" ? (
        <>
          <div className="element-explorer-layout">
            <div className="molecular-viewer">
              <div className="molecular-viewer-top">
                <span>{t.viewer}</span>
                <span>{t.rotateZoom}</span>
              </div>

              <div className="molecular-canvas">
                <Canvas
                  key={selectedElement.number}
                  camera={{ position: [0, 0, 4], fov: 45 }}
                  dpr={[1, 2]}
                  gl={{ antialias: true, alpha: true }}
                >
                  <color attach="background" args={["#0b1220"]} />

                  <ambientLight intensity={1.4} />

                  <directionalLight
                    position={[4, 5, 5]}
                    intensity={2.5}
                  />

                  <pointLight
                    position={[-4, -2, -3]}
                    intensity={1.5}
                    color={color}
                  />

                  <AtomModel
                    element={selectedElement}
                    showLabel={showLabel}
                    atomicNumberLabel={t.atomicNumberLabel}
                  />

                  <OrbitControls
                    enableDamping
                    dampingFactor={0.06}
                    minDistance={2}
                    maxDistance={8}
                    enablePan={false}
                  />
                </Canvas>
              </div>

              <div className="molecular-viewer-footer">
                <span>
                  <i className="molecular-dot" />
                  {t.interactive}
                </span>
                <span>{t.explore}</span>
              </div>
            </div>

            <aside className="molecular-sidebar">
              <div className="molecular-panel">
                <span className="molecular-label">
                  {t.selectElement}
                </span>

                <input
                  className="element-search"
                  type="text"
                  placeholder={t.search}
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />

                <div className="element-picker">
                  {filteredElements.map((element) => (
                    <button
                      key={element.number}
                      title={`${element.name} (${element.symbol})`}
                      className={`element-picker-item ${
                        selectedNumber === element.number ? "active" : ""
                      }`}
                      style={{
                        borderColor:
                          selectedNumber === element.number
                            ? getElementColor(element.category)
                            : undefined,
                      }}
                      onClick={() => setSelectedNumber(element.number)}
                    >
                      <strong>{element.symbol}</strong>
                      <small>{element.number}</small>
                    </button>
                  ))}
                </div>

                {filteredElements.length === 0 && (
                  <p className="element-no-results">
                    {t.noResults}
                  </p>
                )}

                <p className="element-count">
                  {t.showing} {filteredElements.length} {t.of}{" "}
                  {elements.length} {t.elements}
                </p>
              </div>

              <div className="molecular-panel molecular-info">
                <span className="molecular-label">
                  {t.information}
                </span>

                <div
                  className="element-symbol-display"
                  style={{
                    borderColor: color,
                    color,
                  }}
                >
                  <span>{selectedElement.number}</span>
                  <strong>{selectedElement.symbol}</strong>
                  <small>{selectedElement.name}</small>
                </div>

                <div className="molecular-stat">
                  <span>{t.elementName}</span>
                  <strong>{selectedElement.name}</strong>
                </div>

                <div className="molecular-stat">
                  <span>{t.atomicNumber}</span>
                  <strong>{selectedElement.number}</strong>
                </div>

                <div className="molecular-stat">
                  <span>{t.atomicMass}</span>
                  <strong>{selectedElement.mass}</strong>
                </div>

                <div className="molecular-stat">
                  <span>{t.category}</span>
                  <strong>{categoryLabel}</strong>
                </div>

                <div className="molecular-stat">
                  <span>{t.group}</span>
                  <strong>{selectedElement.group || t.na}</strong>
                </div>

                <div className="molecular-stat">
                  <span>{t.period}</span>
                  <strong>{selectedElement.period}</strong>
                </div>

                <div className="molecular-stat">
                  <span>{t.physicalState}</span>
                  <strong>{phaseLabel}</strong>
                </div>
              </div>

              <div className="molecular-panel">
                <span className="molecular-label">
                  {t.electronConfiguration}
                </span>

                <p className="element-configuration">
                  {selectedElement.configuration || t.notAvailable}
                </p>
              </div>

              <button
                className="molecular-label-toggle"
                onClick={() => setShowLabel((previous) => !previous)}
                aria-pressed={showLabel}
              >
                <span>
                  {showLabel ? t.hideLabel : t.showLabel}
                </span>
                <span>{showLabel ? t.on : t.off}</span>
              </button>
            </aside>
          </div>

          <p className="molecular-disclaimer">
            {t.disclaimer}
          </p>
        </>
      ) : (
        /* Compound explorer */
        <CompoundExplorer />
      )}
    </section>
  );
}

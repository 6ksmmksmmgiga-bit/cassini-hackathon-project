import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import './index.css'

type ComponentKind = 'land' | 'maritime'
type MapMode = 'satellite' | 'overlay'
type LeftView = 'hypothesis' | 'regions' | 'satellite' | 'signals' | 'osint' | 'databases' | 'audit'
type MapTool = 'select' | 'draw' | 'measure' | 'compare' | 'marker'

const regions = [
  { name: 'European Union — EU-wide overview', component: 'land' as ComponentKind, center: [50.2, 10.0] as [number, number], radius: 1200 },
  { name: 'Austria — Vienna', component: 'land' as ComponentKind, center: [48.208, 16.373] as [number, number], radius: 40 },
  { name: 'Belgium — Brussels', component: 'land' as ComponentKind, center: [50.850, 4.351] as [number, number], radius: 35 },
  { name: 'Bulgaria — Sofia', component: 'land' as ComponentKind, center: [42.697, 23.321] as [number, number], radius: 18 },
  { name: 'Croatia — Zagreb', component: 'land' as ComponentKind, center: [45.815, 15.981] as [number, number], radius: 40 },
  { name: 'Cyprus — Nicosia', component: 'maritime' as ComponentKind, center: [35.185, 33.382] as [number, number], radius: 35 },
  { name: 'Czechia — Prague', component: 'land' as ComponentKind, center: [50.075, 14.437] as [number, number], radius: 40 },
  { name: 'Denmark — Copenhagen', component: 'maritime' as ComponentKind, center: [55.676, 12.568] as [number, number], radius: 40 },
  { name: 'Estonia — Tallinn', component: 'maritime' as ComponentKind, center: [59.437, 24.753] as [number, number], radius: 40 },
  { name: 'Finland — Helsinki', component: 'maritime' as ComponentKind, center: [60.169, 24.938] as [number, number], radius: 45 },
  { name: 'France — Paris', component: 'land' as ComponentKind, center: [48.856, 2.352] as [number, number], radius: 50 },
  { name: 'Germany — Berlin', component: 'land' as ComponentKind, center: [52.520, 13.405] as [number, number], radius: 50 },
  { name: 'Greece — Athens', component: 'maritime' as ComponentKind, center: [37.983, 23.727] as [number, number], radius: 50 },
  { name: 'Hungary — Budapest', component: 'land' as ComponentKind, center: [47.497, 19.040] as [number, number], radius: 40 },
  { name: 'Ireland — Dublin', component: 'maritime' as ComponentKind, center: [53.349, -6.260] as [number, number], radius: 50 },
  { name: 'Italy — Rome', component: 'maritime' as ComponentKind, center: [41.902, 12.496] as [number, number], radius: 50 },
  { name: 'Latvia — Riga', component: 'maritime' as ComponentKind, center: [56.949, 24.105] as [number, number], radius: 40 },
  { name: 'Lithuania — Vilnius', component: 'land' as ComponentKind, center: [54.687, 25.279] as [number, number], radius: 40 },
  { name: 'Luxembourg — Luxembourg City', component: 'land' as ComponentKind, center: [49.611, 6.131] as [number, number], radius: 25 },
  { name: 'Malta — Valletta', component: 'maritime' as ComponentKind, center: [35.899, 14.514] as [number, number], radius: 25 },
  { name: 'Netherlands — Amsterdam', component: 'maritime' as ComponentKind, center: [52.367, 4.904] as [number, number], radius: 40 },
  { name: 'Poland — Warsaw', component: 'land' as ComponentKind, center: [52.229, 21.012] as [number, number], radius: 50 },
  { name: 'Portugal — Lisbon', component: 'maritime' as ComponentKind, center: [38.722, -9.139] as [number, number], radius: 50 },
  { name: 'Romania — Bucharest', component: 'land' as ComponentKind, center: [44.426, 26.102] as [number, number], radius: 45 },
  { name: 'Slovakia — Bratislava', component: 'land' as ComponentKind, center: [48.148, 17.107] as [number, number], radius: 35 },
  { name: 'Slovenia — Ljubljana', component: 'land' as ComponentKind, center: [46.056, 14.505] as [number, number], radius: 35 },
  { name: 'Spain — Madrid', component: 'land' as ComponentKind, center: [40.416, -3.703] as [number, number], radius: 55 },
  { name: 'Sweden — Stockholm', component: 'maritime' as ComponentKind, center: [59.329, 18.068] as [number, number], radius: 45 },
  { name: 'Southeastern Land Border', component: 'land' as ComponentKind, center: [42.035, 26.32] as [number, number], radius: 18 },
  { name: 'Dimitrovgrad – Haskovo Area', component: 'land' as ComponentKind, center: [42.05, 25.6] as [number, number], radius: 12 },
  { name: 'Black Sea Coast – Varna', component: 'maritime' as ComponentKind, center: [43.214, 27.914] as [number, number], radius: 16 },
  { name: 'Black Sea Coast – Burgas', component: 'maritime' as ComponentKind, center: [42.497, 27.472] as [number, number], radius: 16 },
  { name: 'Danube Sector – Vidin', component: 'land' as ComponentKind, center: [43.99, 22.874] as [number, number], radius: 14 },
  { name: 'Vidin — border town', component: 'land' as ComponentKind, center: [43.990, 22.874] as [number, number], radius: 20 },
  { name: 'Lom — Danube border town', component: 'land' as ComponentKind, center: [43.824, 23.238] as [number, number], radius: 15 },
  { name: 'Oryahovo — Danube border town', component: 'land' as ComponentKind, center: [43.736, 23.963] as [number, number], radius: 15 },
  { name: 'Nikopol — Danube border town', component: 'land' as ComponentKind, center: [43.703, 24.895] as [number, number], radius: 15 },
  { name: 'Svishtov — Danube border town', component: 'maritime' as ComponentKind, center: [43.619, 25.351] as [number, number], radius: 15 },
  { name: 'Ruse — Danube border town', component: 'maritime' as ComponentKind, center: [43.835, 25.965] as [number, number], radius: 20 },
  { name: 'Silistra — Danube border town', component: 'maritime' as ComponentKind, center: [44.114, 27.268] as [number, number], radius: 20 },
  { name: 'Tutrakan — Danube border town', component: 'maritime' as ComponentKind, center: [44.048, 26.614] as [number, number], radius: 15 },
  { name: 'Bregovo — Serbian border town', component: 'land' as ComponentKind, center: [44.150, 22.641] as [number, number], radius: 15 },
  { name: 'Kula — Serbian border town', component: 'land' as ComponentKind, center: [43.889, 22.519] as [number, number], radius: 15 },
  { name: 'Dragoman — Serbian border town', component: 'land' as ComponentKind, center: [42.920, 22.932] as [number, number], radius: 15 },
  { name: 'Kyustendil — Macedonian/Serbian border town', component: 'land' as ComponentKind, center: [42.282, 22.691] as [number, number], radius: 20 },
  { name: 'Petrich — Greek border town', component: 'land' as ComponentKind, center: [41.399, 23.207] as [number, number], radius: 15 },
  { name: 'Sandanski — Greek border town', component: 'land' as ComponentKind, center: [41.567, 23.283] as [number, number], radius: 15 },
  { name: 'Gotse Delchev — Greek border town', component: 'land' as ComponentKind, center: [41.573, 23.729] as [number, number], radius: 15 },
  { name: 'Zlatograd — Greek border town', component: 'land' as ComponentKind, center: [41.379, 25.096] as [number, number], radius: 15 },
  { name: 'Ivaylovgrad — Greek/Turkish border town', component: 'land' as ComponentKind, center: [41.526, 26.125] as [number, number], radius: 15 },
  { name: 'Svilengrad — Turkish/Greek border town', component: 'land' as ComponentKind, center: [41.768, 26.201] as [number, number], radius: 20 },
  { name: 'Elhovo — Turkish border area', component: 'land' as ComponentKind, center: [42.172, 26.562] as [number, number], radius: 15 },
  { name: 'Harmanli — Turkish border area', component: 'land' as ComponentKind, center: [41.933, 25.901] as [number, number], radius: 15 },
  { name: 'Malko Tarnovo — Turkish border town', component: 'land' as ComponentKind, center: [41.980, 27.524] as [number, number], radius: 15 },
  { name: 'Tsarevo — maritime border town', component: 'maritime' as ComponentKind, center: [42.173, 27.845] as [number, number], radius: 15 },
  { name: 'Primorsko — maritime border town', component: 'maritime' as ComponentKind, center: [42.270, 27.752] as [number, number], radius: 15 },
  { name: 'Balchik — maritime border town', component: 'maritime' as ComponentKind, center: [43.422, 28.158] as [number, number], radius: 15 },
  { name: 'Blagoevgrad — regional center', component: 'land' as ComponentKind, center: [42.020, 23.095] as [number, number], radius: 25 },
  { name: 'Burgas — regional/border center', component: 'maritime' as ComponentKind, center: [42.497, 27.472] as [number, number], radius: 25 },
  { name: 'Dobrich — border region', component: 'land' as ComponentKind, center: [43.572, 27.827] as [number, number], radius: 25 },
  { name: 'Gabrovo — regional center', component: 'land' as ComponentKind, center: [42.874, 25.318] as [number, number], radius: 20 },
  { name: 'Haskovo — border region', component: 'land' as ComponentKind, center: [41.934, 25.555] as [number, number], radius: 25 },
  { name: 'Kardzhali — border region', component: 'land' as ComponentKind, center: [41.650, 25.365] as [number, number], radius: 25 },
  { name: 'Kyustendil — border region', component: 'land' as ComponentKind, center: [42.282, 22.691] as [number, number], radius: 25 },
  { name: 'Lovech — regional center', component: 'land' as ComponentKind, center: [43.136, 24.713] as [number, number], radius: 20 },
  { name: 'Montana — border region', component: 'land' as ComponentKind, center: [43.412, 23.225] as [number, number], radius: 25 },
  { name: 'Pazardzhik — regional center', component: 'land' as ComponentKind, center: [42.193, 24.334] as [number, number], radius: 20 },
  { name: 'Pernik — regional center', component: 'land' as ComponentKind, center: [42.605, 23.030] as [number, number], radius: 20 },
  { name: 'Pleven — regional center', component: 'land' as ComponentKind, center: [43.417, 24.617] as [number, number], radius: 20 },
  { name: 'Plovdiv — regional center', component: 'land' as ComponentKind, center: [42.135, 24.745] as [number, number], radius: 25 },
  { name: 'Razgrad — border region', component: 'land' as ComponentKind, center: [43.524, 26.527] as [number, number], radius: 20 },
  { name: 'Ruse — Danube/border region', component: 'maritime' as ComponentKind, center: [43.835, 25.965] as [number, number], radius: 25 },
  { name: 'Shumen — regional/border region', component: 'land' as ComponentKind, center: [43.271, 26.935] as [number, number], radius: 20 },
  { name: 'Silistra — Danube/border region', component: 'land' as ComponentKind, center: [44.114, 27.268] as [number, number], radius: 25 },
  { name: 'Sliven — regional center', component: 'land' as ComponentKind, center: [42.682, 26.322] as [number, number], radius: 20 },
  { name: 'Smolyan — border region', component: 'land' as ComponentKind, center: [41.577, 24.701] as [number, number], radius: 25 },
  { name: 'Stara Zagora — regional center', component: 'land' as ComponentKind, center: [42.425, 25.634] as [number, number], radius: 20 },
  { name: 'Targovishte — regional center', component: 'land' as ComponentKind, center: [43.245, 26.572] as [number, number], radius: 20 },
  { name: 'Veliko Tarnovo — regional center', component: 'land' as ComponentKind, center: [43.075, 25.617] as [number, number], radius: 20 },
  { name: 'Varna — maritime/border region', component: 'maritime' as ComponentKind, center: [43.214, 27.914] as [number, number], radius: 25 },
  { name: 'Vidin — Danube/border region', component: 'land' as ComponentKind, center: [43.990, 22.874] as [number, number], radius: 25 },
  { name: 'Vratsa — regional/border region', component: 'land' as ComponentKind, center: [43.210, 23.552] as [number, number], radius: 20 },
  { name: 'Yambol — border region', component: 'land' as ComponentKind, center: [42.483, 26.503] as [number, number], radius: 20 },
]

const objectOptions = [
  'People and movement',
  'Vehicles',
  'Ships and vessels',
  'Road infrastructure changes',
  'Illegal camps or overnight sites',
  'Storage or customs structures',
]

const phenomenonOptions = [
  'Landslides and terrain changes',
  'Wildfires and smoke',
  'Flooding',
  'Nighttime light sources',
  'Anomalous thermal signal',
  'Changes from baseline',
]

const potentialThreatOptions = [
  'Unauthorized cross-border movement',
  'Vehicle or convoy anomaly',
  'Suspicious maritime route',
  'Illegal campsite or staging area',
  'Unreported infrastructure activity',
  'Thermal or nighttime anomaly',
  'Environmental threat affecting security',
  'Rapid terrain or border-area change',
  'Armed or organized activity',
  'Criminal or terrorist indicator',
]

type ReviewSignal = {
  id: string
  title: string
  summary: string
  priority: 'critical' | 'high' | 'medium' | 'low'
  confidence: number
  status: 'new' | 'reviewing' | 'approved' | 'closed'
  lat: number
  lon: number
  source: 'Sentinel-2' | 'OSINT' | 'Sector AI' | 'Operator'
}

const initialSignals: ReviewSignal[] = [
  {
    id: 'SIG-001',
    title: 'Potential border-area change',
    summary: 'Synthetic review signal: a terrain difference requires operator comparison with baseline imagery.',
    priority: 'high',
    confidence: 82,
    status: 'new',
    lat: 42.035,
    lon: 26.32,
    source: 'Sector AI',
  },
  {
    id: 'SIG-002',
    title: 'Route anomaly',
    summary: 'Synthetic review signal: an unusual route pattern appears near a selected monitoring zone.',
    priority: 'medium',
    confidence: 68,
    status: 'reviewing',
    lat: 41.768,
    lon: 26.201,
    source: 'Sentinel-2',
  },
  {
    id: 'SIG-003',
    title: 'Maritime anomaly',
    summary: 'Synthetic review signal: public maritime or satellite metadata is inconsistent with the baseline.',
    priority: 'medium',
    confidence: 61,
    status: 'new',
    lat: 43.214,
    lon: 27.914,
    source: 'OSINT',
  },
]

const osintSources = [
  'Copernicus Sentinel',
  'Constellr',
  'GNSS / Galileo',
  'FlyPix.ai',
  'Public maritime information',
]

const externalBorderCheckpoints = [
  { name: 'Bulgaria — Kapitan Andreevo road/rail checkpoint', component: 'land' as ComponentKind, center: [41.719, 26.332] as [number, number], radius: 8, type: 'Land · road/rail' },
  { name: 'Bulgaria — Lesovo road checkpoint', component: 'land' as ComponentKind, center: [42.000, 26.662] as [number, number], radius: 8, type: 'Land · road' },
  { name: 'Bulgaria — Malko Tarnovo road checkpoint', component: 'land' as ComponentKind, center: [41.979, 27.524] as [number, number], radius: 8, type: 'Land · road' },
  { name: 'Bulgaria — Svilengrad road/rail checkpoint', component: 'land' as ComponentKind, center: [41.768, 26.201] as [number, number], radius: 8, type: 'Land · road/rail' },
  { name: 'Bulgaria — Stanke Lisichkovo road checkpoint', component: 'land' as ComponentKind, center: [41.434, 23.186] as [number, number], radius: 8, type: 'Land · road' },
  { name: 'Bulgaria — Kulata road/rail checkpoint', component: 'land' as ComponentKind, center: [41.399, 23.367] as [number, number], radius: 8, type: 'Land · road/rail' },
  { name: 'Bulgaria — Ilinden road checkpoint', component: 'land' as ComponentKind, center: [41.445, 23.650] as [number, number], radius: 8, type: 'Land · road' },
  { name: 'Bulgaria — Bregovo road checkpoint', component: 'land' as ComponentKind, center: [44.151, 22.642] as [number, number], radius: 8, type: 'Land · road' },
  { name: 'Bulgaria — Kardam road checkpoint', component: 'land' as ComponentKind, center: [43.762, 28.104] as [number, number], radius: 8, type: 'Land · road' },
  { name: 'Bulgaria — Kalotina road/rail checkpoint', component: 'land' as ComponentKind, center: [42.991, 22.843] as [number, number], radius: 8, type: 'Land · road/rail' },
  { name: 'Bulgaria — Danube: Ruse bridge checkpoint', component: 'maritime' as ComponentKind, center: [43.889, 26.004] as [number, number], radius: 8, type: 'Danube · road/rail' },
  { name: 'Bulgaria — Danube: Vidin checkpoint', component: 'maritime' as ComponentKind, center: [44.005, 22.875] as [number, number], radius: 8, type: 'Danube · road' },
  { name: 'Bulgaria — Burgas airport checkpoint', component: 'maritime' as ComponentKind, center: [42.570, 27.515] as [number, number], radius: 8, type: 'Airport · external border' },
  { name: 'Bulgaria — Sofia airport checkpoint', component: 'land' as ComponentKind, center: [42.695, 23.406] as [number, number], radius: 8, type: 'Airport · external border' },
  { name: 'Bulgaria — Varna airport checkpoint', component: 'maritime' as ComponentKind, center: [43.232, 27.825] as [number, number], radius: 8, type: 'Airport · external border' },

  { name: 'Romania — Nădlac road/rail checkpoint', component: 'land' as ComponentKind, center: [46.163, 20.706] as [number, number], radius: 8, type: 'Land · road/rail' },
  { name: 'Romania — Petea road checkpoint', component: 'land' as ComponentKind, center: [47.313, 22.171] as [number, number], radius: 8, type: 'Land · road' },
  { name: 'Romania — Siret road/rail checkpoint', component: 'land' as ComponentKind, center: [47.957, 26.003] as [number, number], radius: 8, type: 'Land · road/rail' },
  { name: 'Romania — Giurgiu/Ruse checkpoint', component: 'maritime' as ComponentKind, center: [43.888, 25.965] as [number, number], radius: 8, type: 'Danube · road/rail' },
  { name: 'Romania — Constanța port checkpoint', component: 'maritime' as ComponentKind, center: [44.174, 28.651] as [number, number], radius: 8, type: 'Sea · port' },

  { name: 'Greece — Promachonas road/rail checkpoint', component: 'land' as ComponentKind, center: [41.379, 23.333] as [number, number], radius: 8, type: 'Land · road/rail' },
  { name: 'Greece — Evzones road checkpoint', component: 'land' as ComponentKind, center: [41.077, 22.565] as [number, number], radius: 8, type: 'Land · road' },
  { name: 'Greece — Kipoi road checkpoint', component: 'land' as ComponentKind, center: [41.067, 26.150] as [number, number], radius: 8, type: 'Land · road' },
  { name: 'Greece — Piraeus port checkpoint', component: 'maritime' as ComponentKind, center: [37.947, 23.636] as [number, number], radius: 8, type: 'Sea · port' },
  { name: 'Greece — Athens airport checkpoint', component: 'maritime' as ComponentKind, center: [37.936, 23.947] as [number, number], radius: 8, type: 'Airport · external border' },

  { name: 'Poland — Terespol road/rail checkpoint', component: 'land' as ComponentKind, center: [52.080, 23.615] as [number, number], radius: 8, type: 'Land · road/rail' },
  { name: 'Poland — Dorohusk road/rail checkpoint', component: 'land' as ComponentKind, center: [51.183, 23.804] as [number, number], radius: 8, type: 'Land · road/rail' },
  { name: 'Poland — Korczowa road checkpoint', component: 'land' as ComponentKind, center: [49.959, 23.125] as [number, number], radius: 8, type: 'Land · road' },
  { name: 'Poland — Grzechotki road checkpoint', component: 'land' as ComponentKind, center: [54.421, 20.288] as [number, number], radius: 8, type: 'Land · road' },
  { name: 'Poland — Gdańsk airport checkpoint', component: 'maritime' as ComponentKind, center: [54.377, 18.466] as [number, number], radius: 8, type: 'Airport · external border' },

  { name: 'Finland — Vaalimaa road checkpoint', component: 'land' as ComponentKind, center: [60.604, 27.848] as [number, number], radius: 8, type: 'Land · road' },
  { name: 'Finland — Nuijamaa road checkpoint', component: 'land' as ComponentKind, center: [60.963, 28.547] as [number, number], radius: 8, type: 'Land · road' },
  { name: 'Finland — Raja-Jooseppi road checkpoint', component: 'land' as ComponentKind, center: [68.476, 28.454] as [number, number], radius: 8, type: 'Land · road' },
  { name: 'Finland — Helsinki airport checkpoint', component: 'maritime' as ComponentKind, center: [60.317, 24.963] as [number, number], radius: 8, type: 'Airport · external border' },

  { name: 'Estonia — Narva road/rail checkpoint', component: 'land' as ComponentKind, center: [59.379, 28.200] as [number, number], radius: 8, type: 'Land · road/rail' },
  { name: 'Latvia — Terehova road/rail checkpoint', component: 'land' as ComponentKind, center: [56.036, 27.929] as [number, number], radius: 8, type: 'Land · road/rail' },
  { name: 'Lithuania — Kybartai road/rail checkpoint', component: 'land' as ComponentKind, center: [54.638, 22.763] as [number, number], radius: 8, type: 'Land · road/rail' },
  { name: 'Lithuania — Medininkai road checkpoint', component: 'land' as ComponentKind, center: [54.537, 25.710] as [number, number], radius: 8, type: 'Land · road' },

  { name: 'Spain — Ceuta port/land checkpoint', component: 'maritime' as ComponentKind, center: [35.890, -5.316] as [number, number], radius: 8, type: 'Land/sea · external enclave' },
  { name: 'Spain — Melilla port/land checkpoint', component: 'maritime' as ComponentKind, center: [35.293, -2.938] as [number, number], radius: 8, type: 'Land/sea · external enclave' },
  { name: 'Spain — Algeciras port checkpoint', component: 'maritime' as ComponentKind, center: [36.137, -5.453] as [number, number], radius: 8, type: 'Sea · port' },
  { name: 'Italy — Tarvisio road/rail checkpoint', component: 'land' as ComponentKind, center: [46.518, 13.570] as [number, number], radius: 8, type: 'Land · road/rail' },
  { name: 'Italy — Bari port checkpoint', component: 'maritime' as ComponentKind, center: [41.126, 16.869] as [number, number], radius: 8, type: 'Sea · port' },
  { name: 'Croatia — Bajakovo road/rail checkpoint', component: 'land' as ComponentKind, center: [45.117, 19.312] as [number, number], radius: 8, type: 'Land · road/rail' },
  { name: 'Croatia — Zagreb airport checkpoint', component: 'land' as ComponentKind, center: [45.742, 16.068] as [number, number], radius: 8, type: 'Airport · external border' },
]

const allRegions = [
  ...regions,
  ...externalBorderCheckpoints,
]

function App() {
  const mapElement = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const coverageRef = useRef<L.Circle | null>(null)
  const centerMarkerRef = useRef<L.CircleMarker | null>(null)
  const overlayRef = useRef<L.LayerGroup | null>(null)
  const operationLayerRef = useRef<L.LayerGroup | null>(null)
  const drawPointsRef = useRef<L.LatLng[]>([])
  const measurePointsRef = useRef<L.LatLng[]>([])
  const mapToolRef = useRef<MapTool>('select')
  const cycleTimerRef = useRef<number[]>([])

  const [component, setComponent] = useState<ComponentKind>('land')
  const [mapMode, setMapMode] = useState<MapMode>('satellite')
  const [activeView, setActiveView] = useState<LeftView>('hypothesis')
  const [mapTool, setMapTool] = useState<MapTool>('select')
  useEffect(() => { mapToolRef.current = mapTool }, [mapTool])
  const [selectedRegion, setSelectedRegion] = useState(allRegions[0].name)
  const [regionSearch, setRegionSearch] = useState('')
  const [euScope, setEuScope] = useState(false)
  const [radius, setRadius] = useState(allRegions[0].radius)
  const [objects, setObjects] = useState<string[]>([objectOptions[0], objectOptions[1]])
  const [phenomena, setPhenomena] = useState<string[]>([phenomenonOptions[5]])
  const [potentialThreats, setPotentialThreats] = useState<string[]>([
    potentialThreatOptions[0],
    potentialThreatOptions[1],
  ])
  const [signals] = useState<ReviewSignal[]>(initialSignals)
  const [selectedSignalId, setSelectedSignalId] = useState(initialSignals[0].id)
  const [hypothesis, setHypothesis] = useState('Check deviations from the baseline map in the selected area')
  const [collecting, setCollecting] = useState(false)
  const [continuousMonitoring, setContinuousMonitoring] = useState(true)
  const [osintSourcesSelected, setOsintSourcesSelected] = useState<string[]>([
    'Copernicus Sentinel',
    'GNSS / Galileo',
  ])
  const [analysisCycle, setAnalysisCycle] = useState(0)
  const [realFeedStatus, setRealFeedStatus] = useState<'idle' | 'checking' | 'active' | 'unavailable'>('idle')
  const [lastRealProduct, setLastRealProduct] = useState<string>('No live catalog result')
  const [flypixStatus] = useState<'configured' | 'unverified'>('unverified')
  const [progress, setProgress] = useState(0)
  const [aiStatus, setAiStatus] = useState('Monitoring active · baseline comparison complete')
  const [eventLog, setEventLog] = useState([
    '12:31:11 Session started in DEMO / SIMULATION mode',
    '12:31:08 No physical elements are active',
  ])
  const [notes, setNotes] = useState('The selected area is processed only in a local digital simulation.')

  useEffect(() => {
    if (!mapElement.current || mapRef.current) return

    const map = L.map(mapElement.current, {
      center: allRegions[0].center,
      zoom: 10,
      zoomControl: true,
    })
    mapRef.current = map

    const satellite = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      { attribution: 'Esri World Imagery · demonstration baseline layer', maxZoom: 19 },
    )
    satellite.addTo(map)

    const grid = L.layerGroup()
    overlayRef.current = grid
    const operationLayer = L.layerGroup().addTo(map)
    operationLayerRef.current = operationLayer

    const coverage = L.circle(allRegions[0].center, {
      radius: allRegions[0].radius * 1000,
      color: '#6fdbb8',
      weight: 2,
      fillColor: '#6fdbb8',
      fillOpacity: 0.12,
    }).addTo(map)
    coverageRef.current = coverage

    const marker = L.circleMarker(allRegions[0].center, {
      radius: 6,
      color: '#09131f',
      weight: 2,
      fillColor: '#d7bd78',
      fillOpacity: 1,
    }).addTo(map)
    centerMarkerRef.current = marker

    const signalGroup = L.layerGroup().addTo(map)
    const priorityColors: Record<ReviewSignal['priority'], string> = {
      critical: '#ef6a6a',
      high: '#e8a75d',
      medium: '#d9c276',
      low: '#78c8b1',
    }
    initialSignals.forEach((signal) => {
      L.circleMarker([signal.lat, signal.lon], {
        radius: 8,
        color: '#09131f',
        weight: 2,
        fillColor: priorityColors[signal.priority],
        fillOpacity: 1,
      })
        .bindPopup(
          `<strong>${signal.id}</strong><br/>${signal.title}<br/>${signal.priority.toUpperCase()} · ${signal.confidence}%`,
        )
        .addTo(signalGroup)
    })

    map.on('click', (event: L.LeafletMouseEvent) => {
      const position: [number, number] = [event.latlng.lat, event.latlng.lng]
      const selectedTool = mapToolRef.current
      if (selectedTool === 'select') {
        coverage.setLatLng(position)
        marker.setLatLng(position)
        setNotes(`New center selected: ${event.latlng.lat.toFixed(4)}, ${event.latlng.lng.toFixed(4)}. The hypothesis was not started automatically.`)
      } else if (selectedTool === 'draw') {
        drawPointsRef.current = [...drawPointsRef.current, event.latlng]
        L.circleMarker(event.latlng, { radius: 5, color: '#d7bd78', fillColor: '#d7bd78', fillOpacity: 0.9 }).addTo(operationLayer)
        if (drawPointsRef.current.length >= 3) {
          operationLayer.clearLayers()
          L.polygon(drawPointsRef.current, { color: '#d7bd78', weight: 2, fillColor: '#d7bd78', fillOpacity: 0.12 }).addTo(operationLayer)
        }
        setNotes(`Drawn digital zone with ${drawPointsRef.current.length} point(s).`)
      } else if (selectedTool === 'measure') {
        measurePointsRef.current = [...measurePointsRef.current, event.latlng]
        if (measurePointsRef.current.length === 2) {
          const distance = measurePointsRef.current[0].distanceTo(measurePointsRef.current[1])
          operationLayer.clearLayers()
          L.polyline(measurePointsRef.current, { color: '#79c8b1', weight: 3, dashArray: '7 5' }).addTo(operationLayer)
          L.tooltip({ permanent: true, direction: 'top' })
            .setLatLng(measurePointsRef.current[1])
            .setContent(`${(distance / 1000).toFixed(2)} km`)
            .addTo(map)
          setNotes(`Measured digital distance: ${(distance / 1000).toFixed(2)} km.`)
        } else {
          L.circleMarker(event.latlng, { radius: 4, color: '#79c8b1', fillColor: '#79c8b1', fillOpacity: 1 }).addTo(operationLayer)
          setNotes('Select a second point to measure distance.')
        }
      } else if (selectedTool === 'marker') {
        const label = objects[0] || 'AI object'
        L.circleMarker(event.latlng, { radius: 8, color: '#09131f', weight: 2, fillColor: '#e0bd70', fillOpacity: 1 }).addTo(operationLayer)
          .bindTooltip(`${label} · digital AI marker`, { permanent: false })
        setNotes(`Placed a digital AI marker for "${label}". No physical action.`)
      } else if (selectedTool === 'compare') {
        operationLayer.clearLayers()
        const base = L.circle(event.latlng, { radius: radius * 500, color: '#78909f', weight: 1, dashArray: '8 6', fillOpacity: 0.04 })
        const current = L.circle(event.latlng, { radius: radius * 1000, color: '#d7bd78', weight: 2, fillColor: '#d7bd78', fillOpacity: 0.08 })
        operationLayer.addLayer(base).addLayer(current)
        setNotes('Digital comparison of baseline and current area is shown.')
      }
    })

    return () => {
      map.remove()
      mapRef.current = null
    }
  }, [])

  useEffect(() => {
    const region = allRegions.find((item) => item.name === selectedRegion)
    if (!region) return
    setComponent(region.component)
    setRadius(region.radius)
    if (region.name.startsWith('European Union')) {
      setEuScope(true)
      mapRef.current?.setView(region.center, 4)
    } else {
      setEuScope(false)
      mapRef.current?.setView(region.center, region.component === 'maritime' ? 9 : 10)
    }
    coverageRef.current?.setLatLng(region.center)
    coverageRef.current?.setRadius(region.radius * 1000)
    centerMarkerRef.current?.setLatLng(region.center)
  }, [selectedRegion])

  useEffect(() => {
    if (!coverageRef.current) return
    coverageRef.current.setRadius(radius * 1000)
  }, [radius])

  useEffect(() => {
    const query = regionSearch.trim().toLowerCase()
    if (query.length < 2) return
    const match = allRegions.find((region) => region.name.toLowerCase().includes(query))
    if (match) setSelectedRegion(match.name)
  }, [regionSearch])

  useEffect(() => {
    if (!continuousMonitoring) return
    cycleTimerRef.current.forEach((timer) => window.clearInterval(timer))
    cycleTimerRef.current = []

    const runCycle = () => {
      setCollecting(true)
      setProgress(0)
      setAiStatus('Parallel analysis: baseline vs. latest imagery')
      setAnalysisCycle((cycle) => cycle + 1)
      void checkPublicSatelliteCatalog()

      const timer = window.setInterval(() => {
        setProgress((current) => {
          const next = Math.min(100, current + 10)
          if (next === 100) {
            window.clearInterval(timer)
            setCollecting(false)
            setAiStatus('Monitoring active · baseline comparison complete')
            setEventLog((currentLog) => [
              `${new Date().toLocaleTimeString('en-US', { hour12: false })} Cycle ${analysisCycle + 1}: baseline/current comparison completed · OSINT feeds checked`,
              ...currentLog,
            ])
          }
          return next
        })
      }, 180)
      cycleTimerRef.current.push(timer)
    }

    runCycle()
    const cycleTimer = window.setInterval(runCycle, 15000)
    return () => {
      window.clearInterval(cycleTimer)
      cycleTimerRef.current.forEach((timer) => window.clearInterval(timer))
      cycleTimerRef.current = []
    }
  }, [continuousMonitoring])

  const checkPublicSatelliteCatalog = async () => {
    setRealFeedStatus('checking')
    const region = allRegions.find((item) => item.name === selectedRegion)
    if (!region) {
      setRealFeedStatus('unavailable')
      setLastRealProduct('No selected region')
      return
    }

    const [lat, lon] = region.center
    const halfLat = Math.max(radius / 111, 0.05)
    const halfLon = Math.max(radius / (111 * Math.max(Math.cos(lat * Math.PI / 180), 0.2)), 0.05)
    const bbox = [
      lon - halfLon,
      lat - halfLat,
      lon + halfLon,
      lat + halfLat,
    ].join(',')
    const now = new Date()
    const from = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000).toISOString()
    const uri =
      `https://earth-search.aws.element84.com/v1/search?collections=sentinel-2-l2a` +
      `&bbox=${bbox}&datetime=${encodeURIComponent(`${from}/${now.toISOString()}`)}&limit=5`

    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), 12000)
    try {
      const response = await fetch(uri, { signal: controller.signal })
      if (!response.ok) throw new Error(`Catalog HTTP ${response.status}`)
      const data = await response.json()
      const features = Array.isArray(data.features) ? data.features : []
      if (features.length === 0) {
        setRealFeedStatus('unavailable')
        setLastRealProduct('No matching public satellite result')
      } else {
        const newest = features[0]
        const cloud = Number(newest.properties?.['eo:cloud_cover'] ?? 100)
        const date = newest.properties?.datetime
          ? new Date(newest.properties.datetime).toLocaleString()
          : 'Unknown acquisition time'
        setRealFeedStatus('active')
        setLastRealProduct(`${newest.id ?? 'Sentinel-2 result'} · ${date} · cloud ${cloud.toFixed(1)}%`)
        setEventLog((current) => [
          `${new Date().toLocaleTimeString('en-US', { hour12: false })} Live public Sentinel-2 catalog returned ${features.length} result(s)`,
          ...current,
        ])
      }
    } catch (error) {
      setRealFeedStatus('unavailable')
      setLastRealProduct(error instanceof Error ? error.message : 'Live catalog unavailable')
    } finally {
      window.clearTimeout(timeout)
    }
  }

  const toggleObject = (option: string) => {
    setObjects((current) => current.includes(option) ? current.filter((item) => item !== option) : [...current, option])
  }

  const togglePhenomenon = (option: string) => {
    setPhenomena((current) => current.includes(option) ? current.filter((item) => item !== option) : [...current, option])
  }

  const togglePotentialThreat = (option: string) => {
    setPotentialThreats((current) =>
      current.includes(option)
        ? current.filter((item) => item !== option)
        : [...current, option],
    )
  }

  const startHypothesis = () => {
    if (!hypothesis.trim() || objects.length === 0 || phenomena.length === 0 || potentialThreats.length === 0) {
      setNotes('Add a hypothesis, at least one object, one phenomenon and one potential threat before starting.')
      return
    }
    setProgress(0)
    setContinuousMonitoring(true)
    setEventLog((current) => [
      `${new Date().toLocaleTimeString('en-US', { hour12: false })} Activated continuous parallel analysis for ${selectedRegion}`,
      ...current,
    ])
  }

  const stopHypothesis = () => {
    setContinuousMonitoring(false)
    setCollecting(false)
    setProgress(0)
    setAiStatus('Continuous analysis paused')
  }

  const toggleOsintSource = (source: string) => {
    setOsintSourcesSelected((current) =>
      current.includes(source)
        ? current.filter((item) => item !== source)
        : [...current, source],
    )
  }

  const changeMapMode = (mode: MapMode) => {
    setMapMode(mode)
    const map = mapRef.current
    if (!map) return
    if (mode === 'satellite') {
      overlayRef.current?.clearLayers()
      overlayRef.current?.addTo(map)
    } else {
      overlayRef.current?.clearLayers()
      const bounds = coverageRef.current?.getBounds()
      if (bounds) {
        const polygon = L.rectangle(bounds, {
          color: '#d7bd78',
          weight: 1,
          dashArray: '6 5',
          fillOpacity: 0.03,
        })
        overlayRef.current?.addLayer(polygon)
        overlayRef.current?.addTo(map)
      }
    }
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">CS</div>
          <div><strong>CASSINI</strong><span>Control System</span></div>
        </div>
        <nav>
          <button className={`nav-item ${activeView === 'hypothesis' ? 'active' : ''}`} onClick={() => setActiveView('hypothesis')}><span>◎</span> Work Hypothesis</button>
          <button className={`nav-item ${activeView === 'regions' ? 'active' : ''}`} onClick={() => setActiveView('regions')}><span>⌖</span> Regions and Area</button>
          <button className={`nav-item ${activeView === 'satellite' ? 'active' : ''}`} onClick={() => setActiveView('satellite')}><span>◫</span> Satellite Imagery</button>
          <button className={`nav-item ${activeView === 'signals' ? 'active' : ''}`} onClick={() => setActiveView('signals')}><span>⚠</span> Signals <b>{signals.filter((signal) => signal.status !== 'closed').length}</b></button>
          <button className={`nav-item ${activeView === 'osint' ? 'active' : ''}`} onClick={() => setActiveView('osint')}><span>◇</span> OSINT & Feeds</button>
          <button className={`nav-item ${activeView === 'databases' ? 'active' : ''}`} onClick={() => setActiveView('databases')}><span>▤</span> Databases</button>
          <button className={`nav-item ${activeView === 'audit' ? 'active' : ''}`} onClick={() => setActiveView('audit')}><span>≋</span> Audit Log</button>
        </nav>
        <div className="operator">
          <div className="avatar">OP</div>
          <div><strong>Operator 01</strong><span>Digital analysis only</span></div>
          <i />
        </div>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div>
            <p>Work Hypothesis</p>
            <h1>CASSINI — Area Collection and Processing</h1>
          </div>
          <div className="top-actions">
            <span className="demo-pill">DEMO / NO PHYSICAL ACTIONS</span>
            <button className="icon-button" aria-label="Notifications">◷</button>
          </div>
        </header>

        <div className="hypothesis-layout">
          <aside className="hypothesis-panel">
            {activeView === 'hypothesis' ? (
            <>
            <section className="panel-section">
              <div className="section-title"><span>01</span><h2>Work Hypothesis</h2></div>
              <textarea
                value={hypothesis}
                onChange={(event) => setHypothesis(event.target.value)}
                aria-label="Work hypothesis description"
              />
            </section>

            <section className="panel-section">
              <div className="section-title"><span>02</span><h2>Region and Area</h2></div>
              <label>
                Predefined Region
                <select value={selectedRegion} onChange={(event) => setSelectedRegion(event.target.value)}>
                  {allRegions.map((region) => <option key={region.name} value={region.name}>{region.name}</option>)}
                </select>
              </label>
              <label className="region-search-label">
                Search Observation Zone
                <input
                  type="search"
                  value={regionSearch}
                  onChange={(event) => setRegionSearch(event.target.value)}
                  placeholder="City, region or EU country"
                />
              </label>
              <label className="range-label">
                Observation Radius
                <strong>{radius} km</strong>
                <input type="range" min="5" max="40" value={radius} onChange={(event) => setRadius(Number(event.target.value))} />
              </label>
              <div className="component-row">
                <button className={component === 'land' ? 'active' : ''} onClick={() => setComponent('land')}>Land</button>
                <button className={component === 'maritime' ? 'active' : ''} onClick={() => setComponent('maritime')}>Maritime</button>
              </div>
            </section>

            <section className="panel-section options-section">
              <div className="section-title"><span>03</span><h2>Objects to Monitor</h2></div>
              <div className="check-grid">
                {objectOptions.map((option) => (
                  <label key={option} className="check-option">
                    <input type="checkbox" checked={objects.includes(option)} onChange={() => toggleObject(option)} />
                    <span>{option}</span>
                  </label>
                ))}
              </div>
            </section>

            <section className="panel-section options-section">
              <div className="section-title"><span>04</span><h2>Phenomena and Anomalies</h2></div>
              <div className="check-grid">
                {phenomenonOptions.map((option) => (
                  <label key={option} className="check-option">
                    <input type="checkbox" checked={phenomena.includes(option)} onChange={() => togglePhenomenon(option)} />
                    <span>{option}</span>
                  </label>
                ))}
              </div>
            </section>

            <section className="panel-section options-section">
              <div className="section-title"><span>05</span><h2>Potential Threats to Report</h2></div>
              <div className="check-grid">
                {potentialThreatOptions.map((option) => (
                  <label key={option} className="check-option">
                    <input type="checkbox" checked={potentialThreats.includes(option)} onChange={() => togglePotentialThreat(option)} />
                    <span>{option}</span>
                  </label>
                ))}
              </div>
            </section>

            {continuousMonitoring ? (
              <button className="start-button stop-button" onClick={stopHypothesis}>
                Pause Continuous Analysis
              </button>
            ) : (
              <button className="start-button" onClick={startHypothesis}>
                Activate Continuous Analysis
              </button>
            )}
            <div className="map-note">{notes}</div>
            </>
            ) : (
              <div className="secondary-view">
                {activeView === 'regions' && (
                  <>
                    <div className="section-title"><span>02</span><h2>Regions and Area</h2></div>
                    <label className="region-search-label">
                      Search all observation zones
                      <input
                        type="search"
                        value={regionSearch}
                        onChange={(event) => setRegionSearch(event.target.value)}
                        placeholder="City, oblast or EU country"
                      />
                    </label>
                    {allRegions
                      .filter((region) => !regionSearch.trim() || region.name.toLowerCase().includes(regionSearch.trim().toLowerCase()))
                      .slice(0, 25)
                      .map((region) => (
                      <button key={region.name} className={`region-row ${selectedRegion === region.name ? 'active' : ''}`} onClick={() => setSelectedRegion(region.name)}>
                        <strong>{region.name}</strong><span>{region.radius} km · {region.component === 'land' ? 'Land' : 'Maritime'}</span>
                      </button>
                    ))}
                    <label className="range-label">Zone Radius <strong>{radius} km</strong>
                      <input type="range" min="5" max="40" value={radius} onChange={(event) => setRadius(Number(event.target.value))} />
                    </label>
                  </>
                )}
                {activeView === 'satellite' && (
                  <>
                    <div className="section-title"><span>03</span><h2>Map Operations</h2></div>
                    {([
                      ['select', '⌖', 'Select Center'],
                      ['draw', '△', 'Draw Zone'],
                      ['measure', '↔', 'Measure'],
                      ['compare', '◫', 'Compare to Baseline'],
                      ['marker', '●', 'AI Marker'],
                    ] as [MapTool, string, string][]).map(([tool, icon, label]) => (
                      <button key={tool} className={`tool-row ${mapTool === tool ? 'active' : ''}`} onClick={() => setMapTool(tool)}><span>{icon}</span>{label}</button>
                    ))}
                    <button className="clear-operation" onClick={() => {
                      operationLayerRef.current?.clearLayers()
                      drawPointsRef.current = []
                      measurePointsRef.current = []
                      setNotes('Digital markings cleared.')
                    }}>Clear Operations</button>
                  </>
                )}
                {activeView === 'signals' && (
                  <>
                    <div className="section-title"><span>04</span><h2>Signals Requiring Review</h2></div>
                    {signals.map((signal) => (
                      <button
                        key={signal.id}
                        className={`signal-card ${selectedSignalId === signal.id ? 'active' : ''}`}
                        onClick={() => {
                          setSelectedSignalId(signal.id)
                          mapRef.current?.setView([signal.lat, signal.lon], 11)
                          setNotes(`${signal.id} selected: ${signal.title}`)
                        }}
                      >
                        <div className="signal-card-head">
                          <strong>{signal.id}</strong>
                          <span className={`signal-priority ${signal.priority}`}>{signal.priority}</span>
                        </div>
                        <h3>{signal.title}</h3>
                        <p>{signal.summary}</p>
                        <div className="signal-meta">
                          <span>{signal.confidence}% confidence</span>
                          <span>{signal.status}</span>
                        </div>
                      </button>
                    ))}
                    {signals.length === 0 && <div className="map-note">No review signals are currently recorded.</div>}
                  </>
                )}
                {activeView === 'osint' && (
                  <>
                    <div className="section-title"><span>04</span><h2>OSINT & Information Feeds</h2></div>
                    <div className={`live-feed-status ${realFeedStatus}`}>
                      <strong>Public Sentinel-2 catalog</strong>
                      <span>{realFeedStatus === 'checking' ? 'Checking live catalog…' : realFeedStatus === 'active' ? 'Connected and returning metadata' : realFeedStatus === 'unavailable' ? 'Unavailable or no matching result' : 'Not checked yet'}</span>
                      <small>{lastRealProduct}</small>
                    </div>
                    <button className="clear-operation live-feed-button" onClick={() => void checkPublicSatelliteCatalog()}>
                      Check live satellite catalog
                    </button>
                    {osintSources.map((source) => (
                      <label className="check-option osint-option" key={source}>
                        <input
                          type="checkbox"
                          checked={osintSourcesSelected.includes(source)}
                          onChange={() => toggleOsintSource(source)}
                        />
                        <span>{source}</span>
                      </label>
                    ))}
                    <div className="live-feed-status unavailable">
                      <strong>FlyPix.ai</strong>
                      <span>{flypixStatus === 'configured' ? 'Credential configured' : 'Credential supplied, connection not verified'}</span>
                      <small>Official API: ApiKey header · CASSINI is kept out of source code and UI</small>
                    </div>
                    <div className="database-row"><strong>Parallel Engine</strong><span>{continuousMonitoring ? 'Land, maritime and sector analyzers running continuously' : 'Continuous engine paused'}</span></div>
                    <div className="database-row"><strong>Comparison Model</strong><span>Baseline imagery vs. latest available imagery</span></div>
                    <div className="map-note">OSINT feeds are linked as authorized information sources. No physical acquisition or operational action is initiated.</div>
                  </>
                )}
                {activeView === 'databases' && (
                  <>
                    <div className="section-title"><span>05</span><h2>Databases</h2></div>
                    <div className="database-row"><strong>Baseline Database</strong><span>Baseline imagery · satellite / sensor / drone replicas</span></div>
                    <div className="database-row"><strong>Current Database</strong><span>{collecting ? 'Receiving digital replicas' : 'Awaiting processing'}</span></div>
                    <div className="database-row"><strong>Authorized Activity</strong><span>Synthetic reference list</span></div>
                  </>
                )}
                {activeView === 'audit' && (
                  <>
                    <div className="section-title"><span>06</span><h2>Audit Log</h2></div>
                    {eventLog.map((entry) => <div className="audit-entry" key={entry}>{entry}</div>)}
                  </>
                )}
              </div>
            )}
          </aside>

          <section className="analysis-area">
            <div className="map-toolbar">
              <div>
                <span>Satellite Operations View</span>
                <strong>{selectedRegion}</strong>
              </div>
              <div className="map-modes">
                <button className={mapMode === 'satellite' ? 'active' : ''} onClick={() => changeMapMode('satellite')}>Satellite</button>
                <button className={mapMode === 'overlay' ? 'active' : ''} onClick={() => changeMapMode('overlay')}>Analytical</button>
              </div>
              <div className="map-tools-inline" aria-label="Map operations">
                {([
                  ['select', '⌖'],
                  ['draw', '△'],
                  ['measure', '↔'],
                  ['compare', '◫'],
                  ['marker', '●'],
                ] as [MapTool, string][]).map(([tool, icon]) => (
                  <button key={tool} title={tool} className={mapTool === tool ? 'active' : ''} onClick={() => setMapTool(tool)}>{icon}</button>
                ))}
              </div>
            </div>

            <div className="map-wrap">
              <div ref={mapElement} className="satellite-map" />
              <div className="coordinate-panel">
                <span>Area</span>
                <strong>{euScope ? 'EU-wide' : `${radius} km radius`}</strong>
                <span>Mode</span>
                <strong>{component === 'land' ? 'Land' : 'Maritime'}</strong>
              </div>
              {collecting && (
                <div className="processing-overlay">
                  <span>AI Processing</span>
                  <div className="progress-track"><i style={{ width: `${progress}%` }} /></div>
                  <strong>{progress}%</strong>
                </div>
              )}
            </div>

            <div className="agent-grid">
              <article>
                <div className="agent-head"><i className={continuousMonitoring ? 'online' : ''} /><span>Land Analyzer</span></div>
                <strong>{component === 'land' ? aiStatus : 'Parallel standby comparison'}</strong>
                <small>{objects.length} objects · baseline vs. latest imagery</small>
              </article>
              <article>
                <div className="agent-head"><i className={continuousMonitoring ? 'online' : ''} /><span>Maritime Analyzer</span></div>
                <strong>{component === 'maritime' ? aiStatus : 'Parallel duplicate-layer comparison'}</strong>
                <small>Layer 1 + Layer 2 coverage · OSINT enabled</small>
              </article>
              <article>
                <div className="agent-head"><i className={continuousMonitoring ? 'online' : ''} /><span>Sector + OSINT Engine</span></div>
                <strong>{continuousMonitoring ? aiStatus : 'Continuous engine paused'}</strong>
                <small>{osintSourcesSelected.length} feeds · cycle {analysisCycle}</small>
              </article>
            </div>
          </section>
        </div>

        <footer className="audit-bar">
          <span>AUDIT LOG</span>
          <p>{eventLog[0]}</p>
          <b>LOCAL ONLY</b>
        </footer>
      </section>
    </main>
  )
}

export default App

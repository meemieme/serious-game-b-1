// config.ts - Version B: constants, type definitions, ALL global variables and small helper functions.

// default Arcade palette: 4 orange (fur), 13 tan (chest), 14 brown (ears/shadow)
const CREAM = 13, GOLD = 4, DGOLD = 14
const SC = 6 // world units per screen pixel
const GOALX = 12550          // where Arthur waits (the station starts at STX)
const STX = 12400
const NFACTS = 13           // how many pieces of scent data can be collected
// lemon repulsors: x, y, radius
const REPX = [4420, 11050]
const REPY = [335, 360]
const REPR = [70, 70]

interface Plat { x: number; y: number; w: number; roof: boolean; col: number }
// kind: 0 ground, 1 draft, 2 thermal, 3 wake
interface Stream {
    kind: number; ax: number[]; ay: number[]; ox: number[]; oy: number[]
    w: number; wm: number; air: boolean; ok: boolean
    xs: number[]; ys: number[]; cum: number[]; len: number; am: number; cross: number
}
interface Near { d: number; x: number; y: number; tx: number; ty: number; s: number }

// nose facts
const FT = ["Sniffing is active", "A very different nose", "Following a gradient", "Casting", "Telling odors apart", "Warm air carries scent up", "Wind shapes scent plumes", "Trails have a direction", "Strong odors can overwhelm", "Weather changes scent", "Hearing is another sense", "A second scent organ", "Why noses are wet"]
const FS = [
    "Dogs sniff in quick bursts, several times a second. Part of the air goes to a smell-only path, and exhaled air leaves through side slits, so fresh odor keeps arriving.",
    "A dog has roughly 100-300 million scent receptors (it varies by breed) versus about 6 million in a person, and far more brain area for smell.",
    "Odor is usually stronger nearer its source or trail. Dogs compare what each nostril samples to judge which way is stronger.",
    "When a dog loses a trail it sweeps side to side until the scent gets stronger, then follows the gradient back onto the trail.",
    "Places smell like blends of many odors. Trained detection dogs can pick one target odor out of a mix.",
    "Warm air rises and takes odor with it, so smells from a bakery vent or a fire drift upward and spread.",
    "Wind carries odor downwind as a widening, patchy plume. Gusts shift where the scent is strongest.",
    "Animals leave scent behind as they move. Studies suggest dogs can tell which way a trail leads after a few footsteps, likely from how the scent ages.",
    "Very strong smells such as bleach, citrus oils or skunk spray can mask other odors, and many dogs avoid them.",
    "Moisture can help ground odors linger, while heavy rain, wind or heat can wash away or scatter them. The research is mixed.",
    "Dogs hear higher-pitched sounds than people do: up to roughly 45 kHz or more versus about 20 kHz for humans.",
    "Dogs have an extra scent organ above the roof of the mouth, the vomeronasal organ. It picks up chemical signals such as pheromones.",
    "A dog's nose is usually moist, which may help odor chemicals stick and dissolve so they can be detected. Dogs also lick their noses to taste what they sniffed."]
const FG = [
    "Holding A lights up the scent ribbons. Real odor is invisible - the ribbons are a visual metaphor.",
    "You can now sense a world that humans cannot.",
    "Riding the dense golden core is fastest: thrust grows with concentration.",
    "Drifting to the faded edge breaks your lock. Steer back toward the core.",
    "Scent-Snap is a simplification. Real dogs do not teleport!",
    "The lift here is far stronger than real air. Exaggerated for play.",
    "Gusts bend the ribbons, so keep steering to stay in the core.",
    "Real birds in flight leave no followable trail (ground animals do). This wake is a game invention.",
    "Repulsors push you away. Real dogs just get distracted or avoid them.",
    "Rain widens ground trails and shrinks airborne ones. A simplification.",
    "The echo-ping that shows scent through walls is invented.",
    "This organ is not simulated in the game. It is here as a fact only.",
    "The dog in this game has a dry pixel nose, so this one is just a fact!"]
let got: boolean[] = [false, false, false, false, false, false, false, false, false, false, false, false, false]
let gotCount = 0
let queue: number[] = []
let showing = false
let paused = false
let won = false

// world
let plats: Plat[] = []
const CPX = [150, 2350, 3000, 3850, 4950, 5800, 8950, 9700, 10450, 11600]
const CPY = [598, 598, 278, 278, 318, 598, 598, 278, 278, 598]
let cpIndex = 0
const TX = [100, 1250, 2650, 3700, 5750, 7000, 8000, 9300, 10300, 11700, 12300]
const TM = ["Hold A: sniff scent", "Hold A, tap B: snap", "Ride the thermal up", "Catch the bird wake", "Follow the last trail", "More data ahead!", "Draft over the chasm", "Another warm updraft", "Ride the long draft", "Almost there, Arthur!", "Arthur is at the station"]
let TD: boolean[] = [false, false, false, false, false, false, false, false, false, false, false]

// audio settings
const SFX_ON = true
const MUSIC_ON = true
let sfxQ: number[] = []
let sniffTick = 0, surfSfxT = 0
let coreDing = false

// grass segments
const SEGA = [-400, 2300, 5700, 8900, 11500]
const SEGB = [1500, 3300, 8100, 10200, 13000]

// dog quiz (true / false)
const QQ = [
    "A dog's nose has far more scent receptors than yours.",
    "Chocolate is safe for dogs to eat.",
    "Dogs can hear higher-pitched sounds than people.",
    "Dogs see exactly the same colors as people.",
    "Golden retrievers were bred to retrieve game for hunters."]
const QA = [true, false, true, false, true]
const QE = [
    "Dogs have roughly 100-300 million scent receptors, people about 6 million.",
    "Chocolate is toxic to dogs. Keep it away from them!",
    "Dogs hear up to roughly 45 kHz or more. People hear up to about 20 kHz.",
    "Dogs see fewer colors than people, mostly blues and yellows.",
    "Goldens were bred in Scotland in the 1800s to retrieve birds for hunters."]
let quizScore = 0
let toast = ""
let toastT = 0

// scent streams, bird and weather
const KC = [10, 6, 4, 10]
let streams: Stream[] = []
let wake: Stream = null
let bx = 3300, by = 250, blast = 3300
let bhx: number[] = []
let bhy: number[] = []
let windV = 0
let rainOn = false
let rainT = 25
let T = 0

// the dog
let dX = 150, dY = 598, dVX = 0, dVY = 0, face = 1
let onGround = false
let surfing = false
let cur: Stream = null
let sp = 0, vl = 0, core = 0, lockT = 0, buf = 0, rho = 0, dist = 0
let sniff = false
let ping = 0, pingCd = 0, snapFlash = 0
let coreT = 0, surfT = 0
let snapN: Near = null

// dog sprite frames
let dogR: Image[] = []
let dogL: Image[] = []

// camera and loop
let camX = 0, camY = 0
let tStart = game.runtime()
let acc = 0

// Version B: Canine Calmness & Sensory Overload system (0 to 100)
let calm = 100
let calmSum = 0
let calmFrames = 0
let overwhelmedT = 0
let consentGiven = true

// helper functions
function clamp(v: number, a: number, b: number) { return v < a ? a : (v > b ? b : v) }
function rnd(i: number) { let v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v) }
function sxp(wx: number) { return Math.floor((wx - camX) / SC) }
function syp(wy: number) { return Math.floor((wy - camY) / SC) }
// The Wordclimb dictionary: the common English words the game accepts, by length, each list a
// single space-joined string so the file stays compact. A word counts only if it stands here;
// the ladders in config.js are all solvable inside these lists, and shortestPath below proves a
// route exists before a hint is ever offered. The lists hold everyday vocabulary on purpose: a
// climber should never be told a common word is not a word, and a made-up string is never one.

const WORDS3 = `
ace act add ado age ago aid aim air ale all alp amp and ant ape apt arc are arm art ash ask
ate awe axe aye bad bag ban bar bat bay bed bee beg bet bib bid big bin bit boa bob bog boo
bot bow box boy bud bug bum bun bus but buy bye cab can cap car cat cod cog con cop cow coy
cry cub cue cup cut dab dad dam day den dew did die dig dim dip doc dog dot dry due dug ear
eat ebb eel egg ego elf elk elm end era eve ewe eye fab fan far fat fed fee few fig fin fir
fit fix flu fly fog for fox fry fun fur gag gal gap gar gas gem get gig gin got gum gun gut
guy gym had ham has hat hay hen her hey hid him hip his hit hog hop hot how hub hue hug hum
hut ice ill ink inn ion ivy jab jam jar jaw jet job jog joy jug jut keg ken key kid kin kit
koi lab lad lag lam lap law lay leg let lid lie lip lit log lot low mad man map mat may men
met mix mob mom mop mud mug mum nab nag nap net new nil nip nit nod nor not now nut oak oar
oat odd off oil old one opt orb ore our out owl own pad pal pan par pat paw pay pea peg pen
pep per pet pie pig pin pit ply pod pop pot pow pro pry pub pug pun pup put rag ram ran rap
rat raw ray red rib rid rig rim rip rob rod rot row rub rug rum run rut rye sad sag sap sat
saw say sea see set sew she shy sic sin sip sir sis sit six ski sky sly sob sod son sop sow
soy spa spy sty sub sue sum sun sup tab tad tag tam tan tap tar tax tea ten the thy tic tie
til tin tip toe tog tom ton too top tor tot tow toy try tub tug tum tun two urn use van vat
vet via vie vow wad wag wan war was wax way web wed wee wet who why wig win wit wok won woo
wow wry yak yam yap yaw yea yep yes yet yew yin yip you yuk yum zag zap zed zee zen zig zip
zit zoo
`;

const WORDS4 = `
able acid aged aide airy akin alarm album alert alike alive alley allow ally aloe also alto
area arms army atom aunt auto away axis baby back bake bald ball band bank bare bark barn
base bash bass bath bats beam bean bear beat beef been beer bell belt bend bent best beta
bets bias bike bill bird bite blew blog blow blue blur boar boat body boil bold bolt bomb
bond bone book boom boon boot bore born boss both bowl bulk bull bump bunch burn bury bush
busy butt buzz byte cafe cage cake calf call calm came camp cane cape card care carp cart
case cash cast cats cave cell cent cert chat chew chin chip chop cite city clad clam clan
clap claw clay club clue coal coat code coil coin cold colt coma comb come cone cook cool
cope copy cord core corn cost cozy crab crew crib crop crow cube cult curb cure curl cute
cuts dale dame damp dare dark darn dart dash data date dawn days dead deaf deal dean dear
debt deck deed deem deep deer deft deny desk dial dice died diet dime dine dirt dish disk
dive does doll dome done doom door dose dots dove down doze drag draw drew drip drop drum
dual duck dude dues dull duly dump dune dusk dust duty each earl earn ears ease east easy
eats echo edge edit eels eggs elbow elder elite else emit ends envy epic eras etch even ever
evil exam exit eyes face fact fade fail fair fake fall fame fare farm fast fate fear feat
feed feel feet fell felt fern fest feud file fill film find fine fire firm fish fist fits
five fizz flag flat flaw flea fled flee flex flip flit flock flood floor flop flow flue foam
foil fold folk fond font food fool foot ford fore fork form fort foul four fowl free fret
frog from frost fuel full fume fund funk furl furs fury fuse fuss gain gala gale game gap
gape garb gasp gate gave gaze gear gems gene genre gent germ gets gift gild gill gird girl
gist give glad glam glen glee glib glide gloat glob glow glue glut gnaw goal goat gods goes
gold golf gone gong good goof gore gory gosh gown grab gram gray graze grid grin grip grit
groan groom gross group grove grow grub grunt guard guess guest guide guild guilt guitar
gulf gull gulp gums guns guru gush gust guts guys hail hair half hall halo halt hand hang
hard harm harp harsh hash haste hate hats haul have havoc hawk haze head heal heap hear
heart heat heed heel held hell helm help hemp hens herb herd here hero hers hide high hike
hill hind hint hips hire hiss hive hoax hobby hoist hold hole holy home hone hood hoof hook
hoop hoot hope hops horn hose host hour house howl hubs hues huff huge hull hunt hurdle hurl
hurt hush husk huts hymn hype iced icon idea idle idol inch info inks inns iron isle item
itch ivory jade jail jams jars jaws jazz jeans jeep jeer jest jets jibe jigs jinx jive jobs
jock jogs join joint joke jolt jots jowl joys judo jugs juice jump june junk jury just jute
keel keen keep kegs kept keys kick kids kill kiln kilo kilt kind king kins kiss kite kits
kiwi knee knew knit knob knot know lace lack lady laid lake lamb lame lamp land lane lang
lank laps lard lark lash lass last late lava lawn laws lays lazy lead leaf leak lean leap
learn lease leash least leave ledge leech leek leer left legs lend lens lent less lest liar
libs lice lick lids lied lien lies lieu life lift like lily limb lime limit limp line ling
link lion lips lisp list live load loaf loan lobe lock loco lode loft logs loin lone long
look loom loon loop loot lope lord lore lose loss lots loud love lows luck lull lump luna
lunch lung lure lurk lush lust lute luxe lying lyre mace made mage maid mail maim main make
male mall malt mama mane mango many maps mare mark mars mash mask mass mast mate math mats
maul maze mead meal mean meat medal media meek meet mega meld melt memo mend menu meow mere
merge merit merry mesh mess mete mewl mica mice micro midi mild mile milk mill mime mina
mince mind mine mini mink mint minus mire mirth miss mist mite mitt mix moan moat mobs mock
mode moist molar mold mole moll molt moms monk mono mood moon moor moot mope mops more morn
moss most mote moth move mown mows muck muds muff mugs mule mull munch mural murk muse mush
music musk muss must mute mutt muzz myrrh myth nabs nail name nana nap nape naps nard nasal
nash nasty natal natty naval nave navy nays near neat neck need neem neer nest nets news
newt next nice nick nigh night nill nils
`;

const SETS = new Map();

function wordSet(text) {
  return new Set(text.split(/\s+/).filter(Boolean));
}

SETS.set(3, wordSet(WORDS3));
SETS.set(4, wordSet(WORDS4));

/** True when `word` (any case) is in the dictionary for its length. */
export function isWord(word) {
  const set = SETS.get(word.length);
  return set !== undefined && set.has(word.toLowerCase());
}

/** Every dictionary word one letter away from `word`, in alphabetical order. */
export function neighbours(word) {
  const lower = word.toLowerCase();
  const set = SETS.get(lower.length);
  if (set === undefined) return [];
  const found = [];
  for (let at = 0; at < lower.length; at += 1) {
    for (let code = 97; code <= 122; code += 1) {
      const letter = String.fromCharCode(code);
      if (letter === lower[at]) continue;
      const next = lower.slice(0, at) + letter + lower.slice(at + 1);
      if (set.has(next)) found.push(next);
    }
  }
  return found.sort();
}

/**
 * A shortest ladder from `from` to `to` as a list of words including both ends, or null when the
 * dictionary holds no route. Breadth-first, so the first route found is a shortest one; ties are
 * broken by the alphabetical neighbour order, which keeps hints and pars the same every run.
 */
export function shortestPath(from, to) {
  const start = from.toLowerCase();
  const goal = to.toLowerCase();
  if (start === goal) return [start];
  if (!isWord(start) || !isWord(goal) || start.length !== goal.length) return null;
  const cameFrom = new Map([[start, null]]);
  const queue = [start];
  for (let head = 0; head < queue.length; head += 1) {
    const current = queue[head];
    for (const next of neighbours(current)) {
      if (cameFrom.has(next)) continue;
      cameFrom.set(next, current);
      if (next === goal) {
        const path = [goal];
        let step = current;
        while (step !== null) {
          path.unshift(step);
          step = cameFrom.get(step);
        }
        return path;
      }
      queue.push(next);
    }
  }
  return null;
}

/** The number of dictionary words of each length, for the title screen's bragging. */
export function dictionarySize() {
  let total = 0;
  for (const set of SETS.values()) total += set.size;
  return total;
}

// All text in the game, in English and Swedish.
import { save } from './store.js';

const en = {
  level: n => 'Level ' + n, map: 'Map', career: 'Career', bonuses: 'Bonuses', main: 'Main', settings: 'Settings', close: 'Close', back: 'Back to map',
  barrelsIcon: 'Barrels', hintsIcon: 'Hints', capsOf: (a, b) => a + ' of ' + b + ' caps', caps: n => n + (n === 1 ? ' cap' : ' caps'),
  fields: { dust: 'Dust Flats', mesa: 'Red Mesa', frost: 'Frost Bay', deep: 'Deep Water', ember: 'Ember Ridge', master: 'Master rigs' },
  twist: {
    dust: 'Lay pipes, dodge rocks and grab gold barrels.', mesa: 'More rocks. Cross your own line for a bonus.', frost: 'Pipes laid on ice freeze and can’t be removed.',
    deep: 'Two wells flow at once into the same tank.', ember: 'Oil enters one sinkhole and comes out of another.', master: 'Twelve extra-hard boards that mix every trick.'
  },
  fieldLine: (f, a) => 'Field ' + f + ' of 5, ' + a + ' of 36 caps', masterLine: a => a + ' of 36 caps', levels: (a, b) => 'Levels ' + a + ' to ' + b, range: (a, b) => a + ' to ' + b,
  opensAt: n => 'Opens at ' + n + ' caps', play: 'Play', playN: n => 'Play ' + n, prevField: 'Previous field', nextField: 'Next field', openField: f => 'Show levels in ' + f,
  fieldDone: 'Field finished', fieldNow: 'Current field', fieldLocked: 'Field locked', fieldFree: 'Field open',
  nodeDone: (n, c) => 'Level ' + n + ', ' + c + ' of 3 caps', nodeNow: n => 'Level ' + n + ', play next', nodeLocked: n => 'Level ' + n + ', locked', hintReward: 'Hint reward',
  careerLead: 'Every cap you earn fills the pipe. Each new rank unlocks something for good.', start: 'Start',
  ranks: { roughneck: 'Roughneck', derrickhand: 'Derrickhand', driller: 'Driller', toolpusher: 'Toolpusher', rigboss: 'Rig boss', baron: 'Oil baron' },
  gifts: {
    wrench: ['Wrench', 'Remove a dry pipe'], valve: ['Valve', 'Stop the oil for 10 seconds'], blast: ['Blast', 'Clear one rock'],
    headstart: ['Head start', '5 more seconds before the oil'], goldpipe: ['Gold pipe', 'Worth double when filled'], master: ['Master levels', 'Twelve extra-hard boards']
  },
  youHave: (c, r, n) => 'You have ' + c + '. ' + r + ' in ' + n + (n === 1 ? ' cap.' : ' caps.'), youHaveB: (c, r, n) => ['' + c + (c === 1 ? ' cap.' : ' caps.'), n + ' more to ' + r], topRank: c => 'You have ' + c + ' caps. Top rank!',
  rankReached: 'Rank reached', rankNow: 'Current rank', rankLocked: 'Rank locked',
  daily: n => 'Daily delivery, day ' + n, dailyNote: 'Miss a day and you keep your place', collected: 'Collected', collect: (n, u) => 'Collect ' + (u === 'barrels' ? n : n + ' ' + en.unit(n, u)), day: n => 'Day ' + n,
  unit: (n, u) => ({ barrels: 'barrels', hints: n === 1 ? 'hint' : 'hints', valve: 'valve' })[u],
  upgrade: 'Upgrade your tools', steps: { valve: n => n + ' s stop', wrench: n => n + ' a level', blast: n => n + ' a level', swap: n => n + ' s a swap' }, maxed: s => s + ', fully upgraded', max: 'Max', price: n => n + ' barrels',
  buyFor: (t, n) => 'Upgrade ' + t + ' for ' + n + ' barrels', unlocksAt: r => 'Unlocks at ' + r, active: 'Active', extraSecs: '5 s longer before the oil',
  earn: 'Earn on the board', goldBarrel: 'Gold barrel', crosses: 'Oil crosses itself', noHints: 'No hints used', streakHint: 'Hint for 3 wins in a row', eachPipe: 'Each pipe filled', bonusesHere: 'Bonuses here',
  goals: ['Fill the tank', 'Pipes filled', 'Gold barrels'], done: 'Done', notYet: 'Not yet', nOf: (a, b) => a + ' of ' + b, layNow: 'Lay now',
  tools: { hint: 'Hint', valve: 'Valve', wrench: 'Wrench', blast: 'Blast', swap: 'Pipe swap' },
  msg: {
    first: 'Tap a square to lay a pipe', pickRock: 'Pick a rock to blast', rockGone: 'Rock cleared', wet: 'Oil is already in that pipe', pickPipe: 'Pick a pipe to remove', removed: 'Pipe removed', frozen: 'That pipe is frozen',
    follow: 'Follow the blue pipes', nudge: 'Lay it on the blue square', park: 'Not needed. Park it on the red square', noWay: 'No way through from here. No hint spent', wrench: 'Tap a dry pipe to remove it', blast: 'Tap a rock to blast it',
    full: 'Tank full', spill: 'The oil spilled', connected: 'Connected! Filling up', flowing: 'Oil is flowing', valveEarly: 'Lay a pipe first', busy: 'Wait, swapping a pipe'
  },
  swapping: n => 'Swapping pipe: ' + n + ' s', valveShut: n => 'Valve shut: ' + n + ' s', startsIn: n => 'Oil starts in ' + n + ' s',
  hintTitle: 'Need a hint?', hintLead: n => 'The oil waits while you choose. You have <b>' + n + (n === 1 ? ' hint' : ' hints') + '</b>.', hintFoot: 'Earn a hint every 3 levels and in daily deliveries. Two failed tries in a row gives you a free one.',
  hints: { nudge: ['Nudge', 'The best square for the pipe in your hand.'], route: ['Route', 'The next four squares of a good line.'], blueprint: ['Blueprint', 'The whole line to the tank. Limits you to 2 caps.'] },
  won: 'Capped!', lost: 'Blowout!', result: 'Result', capsEarned: n => n + ' of 3 caps earned', rowPipes: n => n + (n === 1 ? ' pipe filled' : ' pipes filled'), rowGold: n => n + (n === 1 ? ' gold barrel' : ' gold barrels'), rowCross: 'Oil crossed itself', rowFee: 'Pipes replaced', rowTotal: 'Barrels earned',
  rowThird: 'Level hint reward', rowStreak: '3 wins in a row', rowFree: 'Two tries failed', plusHint: '+1 hint', newRank: (r, g) => 'New rank: ' + r + '! You unlocked: ' + g, toRank: (a, b, r) => a + ' of ' + b + ' caps to ' + r,
  next: 'Next level', again: 'Play again', retry: 'Try again', needCaps: n => 'The next field opens at ' + n + ' caps. Replay levels to earn more.',
  howTitle: 'How to play', how: ['Lay the pipes in the order you get them. Start below the derrick.', 'Lead the oil to the tank before it runs out of pipe.', 'Earn up to three caps: fill the tank, fill enough pipes and pass the gold barrels.'], letsGo: 'Let’s go',
  language: 'Language', progress: 'Progress', resetBtn: 'Start over', resetAsk: 'Erase all caps, barrels and hints?', resetYes: 'Yes, erase', cancel: 'Cancel', restart: 'Restart level',
  cell: (r, c, w) => 'Row ' + r + ', column ' + c + ': ' + w, cells: { well: 'oil well', tank: 'tank', rock: 'rock', gold: 'gold barrel', empty: 'empty', ice: 'ice', hole: 'sinkhole', here: 'hint: ' },
  pipes: { NS: 'vertical pipe', EW: 'horizontal pipe', NE: 'bend up to right', NW: 'bend up to left', SE: 'bend down to right', SW: 'bend down to left', X: 'crossover' }, goldPipe: 'gold '
};

const sv = {
  level: n => 'Nivå ' + n, map: 'Karta', career: 'Karriär', bonuses: 'Bonusar', main: 'Huvudmeny', settings: 'Inställningar', close: 'Stäng', back: 'Tillbaka till kartan',
  barrelsIcon: 'Fat', hintsIcon: 'Tips', capsOf: (a, b) => a + ' av ' + b + ' lock', caps: n => n + ' lock',
  fields: { dust: 'Dammslätten', mesa: 'Röda berget', frost: 'Frostviken', deep: 'Djuphavet', ember: 'Glödåsen', master: 'Mästarriggar' },
  twist: {
    dust: 'Lägg rör, undvik stenar och ta guldfaten.', mesa: 'Fler stenar. Korsa din egen ledning för bonus.', frost: 'Rör på is fryser fast och kan inte tas bort.',
    deep: 'Två källor rinner samtidigt till samma tank.', ember: 'Oljan rinner ner i ett slukhål och upp ur ett annat.', master: 'Tolv extra svåra banor som blandar alla knep.'
  },
  fieldLine: (f, a) => 'Fält ' + f + ' av 5, ' + a + ' av 36 lock', masterLine: a => a + ' av 36 lock', levels: (a, b) => 'Nivå ' + a + ' till ' + b, range: (a, b) => a + ' till ' + b,
  opensAt: n => 'Öppnar vid ' + n + ' lock', play: 'Spela', playN: n => 'Spela ' + n, prevField: 'Föregående fält', nextField: 'Nästa fält', openField: f => 'Visa nivåer i ' + f,
  fieldDone: 'Fältet är klart', fieldNow: 'Aktuellt fält', fieldLocked: 'Fältet är låst', fieldFree: 'Fältet är öppet',
  nodeDone: (n, c) => 'Nivå ' + n + ', ' + c + ' av 3 lock', nodeNow: n => 'Nivå ' + n + ', spela härnäst', nodeLocked: n => 'Nivå ' + n + ', låst', hintReward: 'Tips som belöning',
  careerLead: 'Varje lock du tjänar fyller röret. Varje ny titel låser upp något för gott.', start: 'Start',
  ranks: { roughneck: 'Däcksarbetare', derrickhand: 'Tornarbetare', driller: 'Borrare', toolpusher: 'Borrchef', rigboss: 'Riggchef', baron: 'Oljebaron' },
  gifts: {
    wrench: ['Skiftnyckel', 'Ta bort ett torrt rör'], valve: ['Ventil', 'Stoppa oljan i 10 sekunder'], blast: ['Spräng', 'Röj undan en sten'],
    headstart: ['Försprång', '5 sekunder extra innan oljan'], goldpipe: ['Guldrör', 'Värt dubbelt när det fylls'], master: ['Mästarnivåer', 'Tolv extra svåra banor']
  },
  youHave: (c, r, n) => 'Du har ' + c + '. ' + r + ' om ' + n + ' lock.', youHaveB: (c, r, n) => [c + ' lock.', n + ' kvar till ' + r], topRank: c => 'Du har ' + c + ' lock. Högsta titeln!',
  rankReached: 'Uppnådd titel', rankNow: 'Nuvarande titel', rankLocked: 'Låst titel',
  daily: n => 'Dagens leverans, dag ' + n, dailyNote: 'Missar du en dag behåller du din plats', collected: 'Hämtad', collect: (n, u) => 'Hämta ' + (u === 'barrels' ? n : n + ' ' + sv.unit(n, u)), day: n => 'Dag ' + n,
  unit: (n, u) => ({ barrels: 'fat', hints: 'tips', valve: 'ventil' })[u],
  upgrade: 'Uppgradera verktygen', steps: { valve: n => n + ' s stopp', wrench: n => n + ' per nivå', blast: n => n + ' per nivå', swap: n => String(n).replace('.', ',') + ' s per byte' }, maxed: s => s + ', fullt uppgraderad', max: 'Max', price: n => n + ' fat',
  buyFor: (t, n) => 'Uppgradera ' + t + ' för ' + n + ' fat', unlocksAt: r => 'Låses upp vid ' + r, active: 'Aktivt', extraSecs: '5 s längre innan oljan',
  earn: 'Tjäna på spelplanen', goldBarrel: 'Guldfat', crosses: 'Oljan korsar sig själv', noHints: 'Inga tips använda', streakHint: 'Tips för 3 vinster i rad', eachPipe: 'Varje fyllt rör', bonusesHere: 'Bonusar här',
  goals: ['Fyll tanken', 'Fyllda rör', 'Guldfat'], done: 'Klart', notYet: 'Inte än', nOf: (a, b) => a + ' av ' + b, layNow: 'Lägg nu',
  tools: { hint: 'Tips', valve: 'Ventil', wrench: 'Skiftnyckel', blast: 'Spräng', swap: 'Rörbyte' },
  msg: {
    first: 'Tryck på en ruta för att lägga ett rör', pickRock: 'Välj en sten att spränga', rockGone: 'Stenen är borta', wet: 'Det finns redan olja i röret', pickPipe: 'Välj ett rör att ta bort', removed: 'Röret är borta', frozen: 'Röret har frusit fast',
    follow: 'Följ de blå rören', nudge: 'Lägg det på den blå rutan', park: 'Behövs inte. Lägg det på den röda rutan', noWay: 'Ingen väg fram härifrån. Inget tips dras', wrench: 'Tryck på ett torrt rör för att ta bort det', blast: 'Tryck på en sten för att spränga den',
    full: 'Tanken är full', spill: 'Oljan läckte ut', connected: 'Ihopkopplat! Tanken fylls', flowing: 'Oljan rinner', valveEarly: 'Lägg ett rör först', busy: 'Vänta, ett rör byts ut'
  },
  swapping: n => 'Byter rör: ' + n + ' s', valveShut: n => 'Ventilen är stängd: ' + n + ' s', startsIn: n => 'Oljan startar om ' + n + ' s',
  hintTitle: 'Vill du ha tips?', hintLead: n => 'Oljan väntar medan du väljer. Du har <b>' + n + ' tips</b>.', hintFoot: 'Du får ett tips var tredje nivå och i dagens leverans. Två misslyckade försök i rad ger ett gratis.',
  hints: { nudge: ['Knuff', 'Bästa rutan för röret du håller i.'], route: ['Rutt', 'De fyra nästa rutorna på en bra ledning.'], blueprint: ['Ritning', 'Hela ledningen till tanken. Ger högst 2 lock.'] },
  won: 'Locket på!', lost: 'Utblåsning!', result: 'Resultat', capsEarned: n => n + ' av 3 lock', rowPipes: n => n + (n === 1 ? ' fyllt rör' : ' fyllda rör'), rowGold: n => n + ' guldfat', rowCross: 'Oljan korsade sig själv', rowFee: 'Utbytta rör', rowTotal: 'Intjänade fat',
  rowThird: 'Nivåns tipsbelöning', rowStreak: '3 vinster i rad', rowFree: 'Två misslyckade försök', plusHint: '+1 tips', newRank: (r, g) => 'Ny titel: ' + r + '! Du låste upp: ' + g, toRank: (a, b, r) => a + ' av ' + b + ' lock till ' + r,
  next: 'Nästa nivå', again: 'Spela igen', retry: 'Försök igen', needCaps: n => 'Nästa fält öppnar vid ' + n + ' lock. Spela om nivåer för att få fler.',
  howTitle: 'Så spelar du', how: ['Lägg rören i den ordning du får dem. Börja under borrtornet.', 'Led oljan till tanken innan rören tar slut.', 'Tjäna upp till tre lock: fyll tanken, fyll tillräckligt många rör och passera guldfaten.'], letsGo: 'Nu kör vi',
  language: 'Språk', progress: 'Framsteg', resetBtn: 'Börja om från början', resetAsk: 'Radera alla lock, fat och tips?', resetYes: 'Ja, radera', cancel: 'Avbryt', restart: 'Starta om nivån',
  cell: (r, c, w) => 'Rad ' + r + ', kolumn ' + c + ': ' + w, cells: { well: 'oljekälla', tank: 'tank', rock: 'sten', gold: 'guldfat', empty: 'tom', ice: 'is', hole: 'slukhål', here: 'tips: ' },
  pipes: { NS: 'lodrätt rör', EW: 'vågrätt rör', NE: 'böj upp till höger', NW: 'böj upp till vänster', SE: 'böj ner till höger', SW: 'böj ner till vänster', X: 'korsning' }, goldPipe: 'guld: '
};

export const LANGS = { en, sv };
export const T = () => LANGS[save.lang] || en;

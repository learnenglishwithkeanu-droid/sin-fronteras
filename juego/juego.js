/* Sin Fronteras · La Ruta
   A calm runner for Cody Brown's website: Cusco, Valle Sagrado, Puno, La Paz, Lima.
   Plain canvas + Web Audio, no libraries, everything drawn and played in code. Progress is kept in localStorage. */
(function () {
  'use strict';

  /* ================= helpers ================= */
  var D = document, $ = function (s) { return D.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(D.querySelectorAll(s)); };
  var TAU = Math.PI * 2;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  var RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  function mulberry(a) { return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  var rnd = mulberry((Date.now() ^ 0x5f3759df) >>> 0);
  var grnd = rnd; /* course generator: same seed, same route for everyone */
  function rr(a, b) { return a + (b - a) * rnd(); }
  function ri(a, b) { return Math.floor(rr(a, b + 1)); }
  function pick(a) { return a[Math.floor(rnd() * a.length)]; }
  var HX = {};
  function rgb(h) { if (HX[h]) return HX[h]; var n = parseInt(h.slice(1), 16); return (HX[h] = [n >> 16 & 255, n >> 8 & 255, n & 255]); }
  function mix(a, b, t) { var A = rgb(a), B = rgb(b); return 'rgb(' + Math.round(A[0] + (B[0] - A[0]) * t) + ',' + Math.round(A[1] + (B[1] - A[1]) * t) + ',' + Math.round(A[2] + (B[2] - A[2]) * t) + ')'; }
  function mixh(a, b, t) { var A = rgb(a), B = rgb(b), s = '#'; for (var i = 0; i < 3; i++) s += ('0' + Math.round(A[i] + (B[i] - A[i]) * t).toString(16)).slice(-2); return s; }
  function rgba(h, a) { var c = rgb(h); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }

  /* ================= text ================= */
  var L = {
    es: {
      subtitle: 'La Ruta', play: 'Jugar', rank: 'Rango', best: 'Récord', credLbl: 'Credibilidad', missions: 'Misiones', shop: 'Tienda', team: 'Equipo',
      rotate: 'Se juega mejor con el teléfono en horizontal', evidence: 'Evidencia', paused: 'Pausa', menu: 'Menú', resume: 'Seguir', score: 'Puntos',
      newBest: 'Mejor puntaje', distance: 'Distancia', docsLbl: 'Documentos', storiesLbl: 'Historias publicadas', placeLbl: 'Llegaste a', again: 'Otra vez',
      close: 'Cerrar', tabUp: 'Mejoras', tabStyle: 'Estilo', settings: 'Ajustes', music: 'Música', sounds: 'Sonidos', language: 'Idioma',
      helpText: '<b>Saltar:</b> toca la mitad derecha de la pantalla, o Espacio / ↑. Mantén para saltar más alto.<br><b>Deslizarte:</b> toca la mitad izquierda, o ↓. En el aire te baja rápido.<br><b>Pausa:</b> P o Esc.<br>Junta documentos seguidos para hacer rachas: con 10, 25 y 50 seguidos tus puntos se multiplican. Llena la evidencia y publica: es tu <b>Primicia</b>, seis segundos en que nada te detiene. Si tropiezas dos veces seguidas, te alcanzan.',
      reset: 'Borrar progreso', resetBtn: 'Borrar', resetConfirm: '¿Seguro? Se borran tus documentos, misiones y compras.', giftTitle: 'Regalo del día', giftAria: 'Regalo diario',
      claim: 'Recoger', giftText: 'Día {d} de 7. Vuelve mañana: el regalo crece cada día seguido.', giftDone: 'Ya recogiste el regalo de hoy. Vuelve mañana.', published: 'Publicado',
      backSite: 'Volver a la web', pause: 'Pausa', caught: 'Te alcanzaron', runCody: '¡Corre, Cody!', missionDone: 'Misión cumplida', levelUp: '¡Credibilidad x{n}!',
      equip: 'Usar', inUse: 'En uso', maxed: 'Al máximo', needMore: 'Te faltan {n} documentos', lvl: 'Nivel {n}', buy: 'Comprar', bought: '¡Listo!',
      p0: 'Cusco', p1: 'Valle Sagrado', p2: 'Puno', p3: 'La Paz', p4: 'Lima', k0: 'Perú', k1: 'Perú', k2: 'Perú · Lago Titicaca', k3: 'Bolivia', k4: 'Perú · Miraflores',
      border: 'Frontera Perú · Bolivia', borderSub: 'Sin fronteras',
      mic: 'Micrófono', mega: 'Megáfono', moto: 'Mototaxi', alpaca: 'Alpaca amiga', shoes: 'Zapatillas',
      micD: 'Los testigos te traen los documentos.', megaD: 'Tu voz derriba lo que bloquea el camino.', motoD: 'Rápido, sin tropiezos, y lo juntas todo.', alpacaD: 'Te cuida de un tropiezo.', shoesD: 'Doble salto: toca otra vez en el aire.',
      secs: '{s} s', owned: 'Tuyo',
      codyD: 'El de siempre. Sin miedo.', keanuD: 'Profe de inglés y amigo. +15% documentos.', rosaD: 'Periodista. Publica con 4 evidencias.', mateoD: 'Hacker. El micrófono dura el doble.', luchaD: 'Vendedora del mercado. Empieza con alpaca.',
      none: 'Sin accesorio', noneD: 'Tal cual.', gorra: 'Gorra Sin Fronteras', gorraD: 'Para el sol de Lima.', lentes: 'Lentes de sol', lentesD: 'Nadie te reconoce. Casi.',
      chullo: 'Chullo de Cusco', chulloD: 'Tejido a mano, como el de la foto.', poncho: 'Poncho andino', ponchoD: 'Abriga en el altiplano.',
      m_dist: 'Corre {n} m en una carrera', m_docs: 'Junta {n} documentos en una carrera', m_pub: 'Publica {n} historias en una carrera', m_pub1: 'Publica una historia en una carrera',
      m_alp: 'Salta sobre {n} alpacas en una carrera', m_slide: 'Deslízate {n} veces en una carrera', m_power: 'Usa {n} poderes en una carrera', m_power1: 'Usa un poder en una carrera',
      m_clean: 'Corre {n} m sin tropezar', m_biome: 'Llega a {p} en una carrera', m_moto: 'Sube {n} veces al mototaxi', m_moto1: 'Sube al mototaxi en una carrera',
      m_mega: 'Derriba {n} obstáculos con el megáfono', m_tdocs: 'Junta {n} documentos en total', m_runs: 'Juega {n} carreras',
      r0: 'Novato', r1: 'Reportero', r2: 'Cronista', r3: 'Investigador', r4: 'Corresponsal', r5: 'Editor', r6: 'Leyenda Sin Fronteras',
      lvlText: 'Cumple las 3 misiones para subir tu credibilidad. Cada nivel multiplica tus puntos. Rango: {r}.',
      quips: ['La verdad siempre encuentra otro camino. Vuelve a correr.', 'Un tropiezo no es el final de la historia.', 'Los documentos están a salvo. Mañana se publica.', 'Respira, ajusta los cordones y sal otra vez.', 'Cada carrera junta más pruebas.', 'Ellos tienen maletines. Tú tienes la verdad.'],
      heads: ['Documentos revelan obra fantasma en la sierra', 'Testigos rompen el silencio en el mercado', 'Siguen el rastro de los fondos desaparecidos', 'La factura que nadie quería que vieras', 'Contratos inflados: aquí están las pruebas', 'El puente que costó tres veces más', 'Vecinos exigen respuestas y las consiguen', 'Lo que había en la carpeta azul', 'El maletín que cambió de dueño', 'Una firma, dos sueldos, cero obras'],
      byline: 'Cody Brown · Investigación Sin Fronteras', stop: '¡Alto ahí!', jumpHint: 'Saltar', slideHint: 'Deslizarte', keysHint: 'Espacio / ↑ saltar · ↓ deslizarte', newPower: '¡{p}!',
      levelDone: 'Subiste a credibilidad x{n}', archive: 'Archivo', archLocked: 'Llena la evidencia en una carrera para publicarla',
            friends: 'Amigos', frTitle: 'Corre con tus amigos', frPitch: 'La misma ruta para todos. Reta a tus amigos, corre contra su mejor carrera o en vivo hasta cuatro.',
      yourName: 'Tu nombre de corredor', namePh: 'Ej. Ana', ready: 'Listo', nameNote: 'Solo lo ven tus amigos. Sin correo y sin contraseña.', change: 'Cambiar',
      invitedBy: '{n} te invitó a correr', invitedRoom: 'Te invitaron a una carrera en vivo', nameFirst: 'Primero elige tu nombre',
      invite: 'Invitar amigos', inviteSub: 'Comparte tu enlace', liveRace: 'Carrera en vivo', liveSub: 'Hasta 4, la misma ruta', daily: 'Ruta del día', dailySub: 'Tu mejor hoy: {n} m', dailyNew: 'Nueva ruta cada día',
      tabBest: 'Récord', tabToday: 'Hoy', challenge: 'Retar', vsMe: 'Contra mí', you: 'tú', yourCode: 'Tu código', addPh: 'Código de un amigo', add: 'Agregar', friendBtn: 'Amigo',
      emptyFr: 'Todavía no hay amigos aquí. Invita a alguien: corren la misma ruta y ven quién llega más lejos.',
      inPass: '{n} superó tu récord: {m} m', inFriend: '{n} aceptó tu invitación', revenge: 'Revancha', nowFriends: 'Ahora tú y {n} son amigos',
      badCode: 'No encontramos ese código', selfCode: 'Ese es tu propio código', copied: 'Enlace copiado', netErr: 'Sin conexión. Inténtalo otra vez.', nameBad: 'Elige otro nombre (2 a 14 letras)',
      inviteText: 'Corre conmigo en La Ruta, el juego de Cody Brown. Mi récord: {m} m. ¿Me ganas?', roomText: 'Carrera en vivo en La Ruta. Entra a mi sala {c}:',
      roomCode: 'Sala', inviteRoom: 'Invitar', host: 'Anfitrión', startRace: '¡Empezar carrera!', waitFriends: 'Esperando amigos', waitHost: 'El anfitrión empieza', racing: 'Carrera en curso', freeSpot: 'Lugar libre',
      roomNote: 'Todos corren la misma ruta al mismo tiempo. Gana quien llega más lejos.', roomBusy: 'Hay una carrera en curso. Entras en la revancha.', roomFull: 'La sala está llena (máximo 4)', roomGone: 'Esa sala ya no existe',
      leave: 'Salir', go: '¡YA!', sameRoute: 'Misma ruta para todos', raceWait: 'Esperando a los demás', raceWin: '¡Ganaste la carrera!', raceWon: '¡Ganó {n}!', running: 'corriendo',
      together: 'Juntos: {m} m y {d} documentos', waitRematch: 'Esperando la revancha del anfitrión', place: '{p}º de {n}',
      ghostWin: '¡Le ganaste a {n} por {m} m!', ghostLose: 'Te faltaron {m} m para ganarle a {n}', passGhost: '¡Pasaste a {n}!', passed: '¡Superaste a {n}!', dailyDone: 'Ruta del día: {m} m',
      ghostNone: '{n} todavía no tiene una carrera guardada', myGhostNone: 'Termina una carrera para tener tu fantasma',
      m_combo: 'Haz una racha de {n} documentos', streakLbl: 'Racha', skStreak: 'Racha máx.', skClose: 'Por poco', skNew: '¡récord!', skBest: 'Tu mejor racha', m_close: 'Esquiva por poco {n} veces en una carrera',
      streak: '¡Racha x{n}!', close: ['¡Uff!', '¡Por poco!', '¡Justo!', '¡Qué reflejos!'], fever: 'Primicia ×2', feverGo: '¡Primicia! Nada te detiene',
      recFlag: 'RÉCORD', recHud: 'Récord {n} m', recNew: '¡Nuevo récord!', recBeat: 'Superaste tu récord por {n} m', recTo: 'Te faltaron {n} m para tu récord', recFirst: 'Tu primer récord: {n} m',
      nextLbl: 'Próximo', nextReady: '¡Ya te alcanza para {p}!', toShop: 'Ir a la tienda', allOwned: 'Tienes todo. Leyenda total.',
      reviveT: '¿Una más?', reviveP: 'Usa tus documentos y sigue corriendo desde aquí.', revive: 'Seguir', noThanks: 'No, gracias', goOn: '¡Sigue, Cody!', haveLbl: 'Tienes'
    },
    en: {
      subtitle: 'The Route', play: 'Play', rank: 'Rank', best: 'Best', credLbl: 'Credibility', missions: 'Missions', shop: 'Shop', team: 'Team',
      rotate: 'Best played with your phone sideways', evidence: 'Evidence', paused: 'Paused', menu: 'Menu', resume: 'Resume', score: 'Score',
      newBest: 'Best score', distance: 'Distance', docsLbl: 'Documents', storiesLbl: 'Stories published', placeLbl: 'You reached', again: 'Run again',
      close: 'Close', tabUp: 'Upgrades', tabStyle: 'Style', settings: 'Settings', music: 'Music', sounds: 'Sounds', language: 'Language',
      helpText: '<b>Jump:</b> tap the right half of the screen, or Space / ↑. Hold to jump higher.<br><b>Slide:</b> tap the left half, or ↓. In the air it drops you fast.<br><b>Pause:</b> P or Esc.<br>Grab documents in a row to build streaks: at 10, 25 and 50 in a row your points multiply. Fill the evidence bar and publish: that is your <b>Scoop</b>, six seconds where nothing can stop you. Trip twice in a row and they catch up.',
      reset: 'Reset progress', resetBtn: 'Reset', resetConfirm: 'Sure? This deletes your documents, missions and purchases.', giftTitle: 'Daily gift', giftAria: 'Daily gift',
      claim: 'Collect', giftText: 'Day {d} of 7. Come back tomorrow: the gift grows every day in a row.', giftDone: 'You already collected today’s gift. Come back tomorrow.', published: 'Published',
      backSite: 'Back to the website', pause: 'Pause', caught: 'They caught up', runCody: 'Run, Cody!', missionDone: 'Mission complete', levelUp: 'Credibility x{n}!',
      equip: 'Use', inUse: 'In use', maxed: 'Maxed', needMore: 'You need {n} more documents', lvl: 'Level {n}', buy: 'Buy', bought: 'Done!',
      p0: 'Cusco', p1: 'Sacred Valley', p2: 'Puno', p3: 'La Paz', p4: 'Lima', k0: 'Peru', k1: 'Peru', k2: 'Peru · Lake Titicaca', k3: 'Bolivia', k4: 'Peru · Miraflores',
      border: 'Peru · Bolivia border', borderSub: 'No borders',
      mic: 'Microphone', mega: 'Megaphone', moto: 'Mototaxi', alpaca: 'Alpaca friend', shoes: 'Running shoes',
      micD: 'Witnesses bring the documents to you.', megaD: 'Your voice knocks down whatever blocks the way.', motoD: 'Fast, no tripping, and you grab everything.', alpacaD: 'Saves you from one trip.', shoesD: 'Double jump: tap again in the air.',
      secs: '{s} s', owned: 'Yours',
      codyD: 'The original. No fear.', keanuD: 'English teacher and friend. +15% documents.', rosaD: 'Journalist. Publishes with 4 pieces of evidence.', mateoD: 'Hacker. The microphone lasts twice as long.', luchaD: 'Market vendor. Starts with an alpaca.',
      none: 'No accessory', noneD: 'As he is.', gorra: 'Sin Fronteras cap', gorraD: 'For the Lima sun.', lentes: 'Sunglasses', lentesD: 'Nobody recognizes you. Almost.',
      chullo: 'Cusco chullo', chulloD: 'Hand-knit, like the one in the photo.', poncho: 'Andean poncho', ponchoD: 'Warm on the altiplano.',
      m_dist: 'Run {n} m in one run', m_docs: 'Collect {n} documents in one run', m_pub: 'Publish {n} stories in one run', m_pub1: 'Publish a story in one run',
      m_alp: 'Jump over {n} alpacas in one run', m_slide: 'Slide {n} times in one run', m_power: 'Use {n} power-ups in one run', m_power1: 'Use a power-up in one run',
      m_clean: 'Run {n} m without tripping', m_biome: 'Reach {p} in one run', m_moto: 'Ride the mototaxi {n} times', m_moto1: 'Ride the mototaxi in one run',
      m_mega: 'Knock down {n} obstacles with the megaphone', m_tdocs: 'Collect {n} documents in total', m_runs: 'Play {n} runs',
      r0: 'Rookie', r1: 'Reporter', r2: 'Chronicler', r3: 'Investigator', r4: 'Correspondent', r5: 'Editor', r6: 'Sin Fronteras Legend',
      lvlText: 'Complete all 3 missions to raise your credibility. Each level multiplies your score. Rank: {r}.',
      quips: ['The truth always finds another way. Run again.', 'One trip is not the end of the story.', 'The documents are safe. It goes to print tomorrow.', 'Breathe, tie your laces and go again.', 'Every run gathers more proof.', 'They have briefcases. You have the truth.'],
      heads: ['Documents reveal a ghost project in the highlands', 'Witnesses break their silence at the market', 'On the trail of the missing funds', 'The invoice nobody wanted you to see', 'Inflated contracts: here is the proof', 'The bridge that cost three times more', 'Neighbors demand answers and get them', 'What was in the blue folder', 'The briefcase that changed hands', 'One signature, two salaries, zero roads'],
      byline: 'Cody Brown · Sin Fronteras investigation', stop: 'Stop right there!', jumpHint: 'Jump', slideHint: 'Slide', keysHint: 'Space / ↑ jump · ↓ slide', newPower: '{p}!',
      levelDone: 'You reached credibility x{n}', archive: 'Archive', archLocked: 'Fill the evidence bar in a run to publish it',
            friends: 'Friends', frTitle: 'Run with your friends', frPitch: 'The same route for everyone. Challenge friends, race their best run, or go live with up to four.',
      yourName: 'Your runner name', namePh: 'e.g. Sam', ready: 'Done', nameNote: 'Only your friends see it. No email, no password.', change: 'Change',
      invitedBy: '{n} invited you to run', invitedRoom: 'You were invited to a live race', nameFirst: 'Pick your name first',
      invite: 'Invite friends', inviteSub: 'Share your link', liveRace: 'Live race', liveSub: 'Up to 4, same route', daily: 'Route of the day', dailySub: 'Your best today: {n} m', dailyNew: 'A new route every day',
      tabBest: 'Best', tabToday: 'Today', challenge: 'Race', vsMe: 'Beat me', you: 'you', yourCode: 'Your code', addPh: "A friend's code", add: 'Add', friendBtn: 'Friend',
      emptyFr: 'No friends here yet. Invite someone: you run the same route and see who gets further.',
      inPass: '{n} beat your best: {m} m', inFriend: '{n} accepted your invite', revenge: 'Rematch', nowFriends: 'You and {n} are now friends',
      badCode: "We couldn't find that code", selfCode: "That's your own code", copied: 'Link copied', netErr: 'No connection. Try again.', nameBad: 'Pick another name (2 to 14 letters)',
      inviteText: "Run with me in La Ruta, Cody Brown's game. My best: {m} m. Can you beat me?", roomText: 'Live race in La Ruta. Join my room {c}:',
      roomCode: 'Room', inviteRoom: 'Invite', host: 'Host', startRace: 'Start the race!', waitFriends: 'Waiting for friends', waitHost: 'The host starts it', racing: 'Race in progress', freeSpot: 'Free spot',
      roomNote: 'Everyone runs the same route at the same time. Whoever gets furthest wins.', roomBusy: 'A race is on. You join the rematch.', roomFull: 'The room is full (4 max)', roomGone: 'That room no longer exists',
      leave: 'Leave', go: 'GO!', sameRoute: 'Same route for everyone', raceWait: 'Waiting for the others', raceWin: 'You won the race!', raceWon: '{n} wins!', running: 'running',
      together: 'Together: {m} m and {d} documents', waitRematch: 'Waiting for the host to start a rematch', place: '#{p} of {n}',
      ghostWin: 'You beat {n} by {m} m!', ghostLose: 'Only {m} m short of beating {n}', passGhost: 'You passed {n}!', passed: 'You passed {n}!', dailyDone: 'Route of the day: {m} m',
      ghostNone: '{n} has no saved run yet', myGhostNone: 'Finish a run to get your ghost',
      m_combo: 'Make a streak of {n} documents', streakLbl: 'Streak', skStreak: 'Top streak', skClose: 'Close calls', skNew: 'record!', skBest: 'Your best streak', m_close: 'Dodge {n} close calls in one run',
      streak: 'Streak x{n}!', close: ['Close one!', 'Phew!', 'Just in time!', 'Nice reflexes!'], fever: 'Scoop ×2', feverGo: 'Scoop! Nothing can stop you',
      recFlag: 'BEST', recHud: 'Best {n} m', recNew: 'New best!', recBeat: 'You beat your best by {n} m', recTo: 'Only {n} m short of your best', recFirst: 'Your first best: {n} m',
      nextLbl: 'Next', nextReady: 'You can now afford {p}!', toShop: 'Go to the shop', allOwned: 'You own everything. Total legend.',
      reviveT: 'One more?', reviveP: 'Spend documents and keep running from here.', revive: 'Keep going', noThanks: 'No thanks', goOn: 'Keep going, Cody!', haveLbl: 'You have'
    }
  };
  var lang = 'es';
  try { var sl = localStorage.getItem('sf-lang'); if (sl === 'en' || sl === 'es') lang = sl; else if ((navigator.language || '').toLowerCase().indexOf('en') === 0) lang = 'en'; } catch (e) {}
  function t(k, v) { var s = L[lang][k]; if (s === undefined) s = L.es[k]; if (s === undefined) return k; if (v) for (var x in v) s = s.split('{' + x + '}').join(v[x]); return s; }
  function fmt(n) { return Math.floor(n).toLocaleString(lang === 'en' ? 'en-US' : 'es-PE'); }

  /* ================= save ================= */
  var KEY = 'sf-ruta-v1';
  function fresh() { return { docs: 0, best: 0, bestScore: 0, level: 1, mis: [], up: { mic: 0, mega: 0, moto: 0, alpaca: 0 }, shoes: false, chars: { cody: true }, char: 'cody', fits: { none: true }, fit: 'none', music: true, sfx: true, runs: 0, total: 0, gift: { last: '', streak: 0 }, hints: 0, stories: [] }; }
  var save = fresh();
  try {
    var raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (raw && typeof raw === 'object') { var f0 = fresh(); for (var k0 in raw) f0[k0] = raw[k0]; f0.up = Object.assign(fresh().up, raw.up || {}); f0.gift = Object.assign(fresh().gift, raw.gift || {}); f0.chars = Object.assign({ cody: true }, raw.chars || {}); f0.fits = Object.assign({ none: true }, raw.fits || {}); if (!Array.isArray(f0.mis)) f0.mis = []; if (!Array.isArray(f0.stories)) f0.stories = []; save = f0; }
  } catch (e) {}
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} }

  /* ================= game data ================= */
  var UNIT_M = 50, BIOME_M = 900, NB = 5, TW = 1400, DAY = 300, STEP = 1 / 120, PX = 0.24;
  var G_ACC = 3600, JUMP_V = 1260, DJUMP_V = 1080, CUT_V = 620, FALL_V = 1900, SPEED0 = 600, SPEEDMAX = 1080, MINJ = 0.12;
  var STREAK = { 10: 5, 25: 15, 50: 40, 75: 60, 100: 100, 150: 150, 200: 250 }, FEVER = 6;
  var UP_COST = [200, 450, 900, 1800, 3500];
  var POW = { mic: function (l) { return 8 + l * 2.5; }, mega: function (l) { return 6 + l * 1.5; }, moto: function (l) { return 5 + l * 1.2; }, alpaca: function (l) { return 16 + l * 6; } };
  var CHARS = {
    cody: { price: 0, look: { skin: '#f1c6a0', hair: '#dcb565', hairS: '#b8913f', style: 'long', top: '#7c2833', sleeve: 0, pants: '#3e4c66', shorts: 0, shoes: '#efe9dc' } },
    keanu: { price: 2000, look: { skin: '#b4805a', hair: '#1b1512', hairS: '#000000', style: 'short', top: '#2f6e8e', sleeve: 1, pants: '#2a2a2e', shorts: 0, shoes: '#d8503c' } },
    rosa: { price: 3500, look: { skin: '#c9936b', hair: '#2b1b13', hairS: '#160d08', style: 'pony', top: '#e3a72a', sleeve: 1, pants: '#3a4f2c', shorts: 0, shoes: '#f2ede2' } },
    mateo: { price: 5000, look: { skin: '#d9a77f', hair: '#3a2a1f', hairS: '#22170f', style: 'hood', top: '#3c418c', sleeve: 1, pants: '#1f2024', shorts: 0, shoes: '#9fd3c7' } },
    lucha: { price: 7500, look: { skin: '#b9845b', hair: '#17110e', hairS: '#000000', style: 'braids', top: '#c23b2e', sleeve: 1, pants: '#2f7a66', skirt: 1, shoes: '#2a211c', hat: 'bowler' } }
  };
  var FITS = { none: 0, gorra: 500, lentes: 400, chullo: 900, poncho: 1600 };
  var MT = {
    dist: { run: 1, tg: [400, 700, 1000, 1400, 1900, 2600, 3500] }, docs: { run: 1, tg: [50, 90, 140, 200, 280, 380, 500] }, pub: { run: 1, tg: [1, 1, 2, 2, 3, 3, 4] },
    alp: { run: 1, tg: [2, 4, 6, 9, 12, 16, 20] }, slide: { run: 1, tg: [4, 8, 12, 16, 22, 30, 40] }, power: { run: 1, tg: [1, 2, 2, 3, 4, 5, 6] },
    clean: { run: 1, tg: [200, 350, 500, 700, 900, 1200, 1600] }, biome: { run: 1, tg: [1, 1, 2, 2, 3, 3, 4] }, moto: { run: 1, tg: [1, 1, 1, 2, 2, 3, 3] },
    mega: { run: 1, tg: [2, 4, 6, 9, 12, 16, 20] }, combo: { run: 1, tg: [15, 25, 35, 50, 70, 90, 120] }, close: { run: 1, tg: [2, 3, 4, 6, 8, 10, 12] }, tdocs: { run: 0, tg: [250, 500, 900, 1500, 2500, 4000, 6000] }, runs: { run: 0, tg: [2, 3, 3, 4, 5, 6, 8] }
  };
  var RANKS = [[1, 'r0'], [3, 'r1'], [6, 'r2'], [10, 'r3'], [15, 'r4'], [21, 'r5'], [30, 'r6']];
  function rankName(l) { var k = 'r0'; for (var i = 0; i < RANKS.length; i++) if (l >= RANKS[i][0]) k = RANKS[i][1]; return t(k); }
  function tier() { return clamp(Math.floor((save.level - 1) / 2), 0, 6); }
  function newMission(ex) {
    var ids = Object.keys(MT).filter(function (k) { return ex.indexOf(k) < 0; });
    var id = pick(ids), tg = MT[id].tg, n = tg[clamp(tier() + ri(-1, 0), 0, tg.length - 1)];
    return { id: id, n: n, base: id === 'tdocs' ? save.total : id === 'runs' ? save.runs : 0, done: false };
  }
  function ensureMissions() { save.mis = save.mis.filter(function (m) { return m && MT[m.id]; }); while (save.mis.length < 3) save.mis.push(newMission(save.mis.map(function (m) { return m.id; }))); }
  function misReward() { return 40 + tier() * 30; }
  function misText(m) {
    if (m.id === 'biome') return t('m_biome', { p: t('p' + clamp(m.n, 1, 4)) });
    if ((m.id === 'pub' || m.id === 'power' || m.id === 'moto') && m.n === 1) return t('m_' + m.id + '1');
    return t('m_' + m.id, { n: fmt(m.n) });
  }
  function misValue(m) {
    if (m.id === 'tdocs') return save.total + (R && !R.banked ? R.docs : 0) - m.base;
    if (m.id === 'runs') return save.runs - m.base;
    return R ? R.st[m.id] || 0 : 0;
  }

  /* ================= audio ================= */
  var AU = { c: null, master: null, mus: null, sfx: null, rev: null, ks: {}, noise: null, step: 0, next: 0, timer: 0, mood: -1, song: null, seed: 1 };
  var MOODS = [
    { root: 57, tempo: 92, drums: 1, flute: 1, prog: [0, 2, 4, 0] }, // Cusco: A minor pentatonic
    { root: 62, tempo: 86, drums: 1, flute: 1, prog: [0, 3, 2, 0] }, // Valle: D
    { root: 52, tempo: 82, drums: 0, flute: 1, prog: [0, 4, 3, 2] }, // Puno: E, airy
    { root: 55, tempo: 100, drums: 2, flute: 1, prog: [0, 2, 3, 4] }, // La Paz: G, livelier
    { root: 60, tempo: 80, drums: 1, flute: 0, prog: [0, 3, 4, 2] }, // Lima: C, laid back
    { root: 57, tempo: 72, drums: 0, flute: 1, prog: [0, 4, 2, 3] }  // menu
  ];
  var PENTA = [0, 3, 5, 7, 10];
  function deg(root, d) { var o = Math.floor(d / 5), i = ((d % 5) + 5) % 5; return root + o * 12 + PENTA[i]; }
  function auInit() {
    if (AU.c) { if (AU.c.state === 'suspended') AU.c.resume(); return; }
    var C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    var c; try { c = AU.c = new C(); } catch (e) { return; }
    var comp = c.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3; comp.connect(c.destination);
    AU.master = c.createGain(); AU.master.gain.value = 0.85; AU.master.connect(comp);
    var len = Math.floor(c.sampleRate * 2.2), ir = c.createBuffer(2, len, c.sampleRate);
    for (var ch = 0; ch < 2; ch++) { var d = ir.getChannelData(ch); for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.8); }
    AU.rev = c.createConvolver(); AU.rev.buffer = ir; var rg = c.createGain(); rg.gain.value = 0.34; AU.rev.connect(rg); rg.connect(AU.master);
    AU.mus = c.createGain(); AU.mus.gain.value = save.music ? 0.42 : 0; AU.mus.connect(AU.master); var ms = c.createGain(); ms.gain.value = 0.55; AU.mus.connect(ms); ms.connect(AU.rev);
    AU.sfx = c.createGain(); AU.sfx.gain.value = save.sfx ? 0.62 : 0; AU.sfx.connect(AU.master); var ss = c.createGain(); ss.gain.value = 0.3; AU.sfx.connect(ss); ss.connect(AU.rev);
    var nb = c.createBuffer(1, c.sampleRate, c.sampleRate), nd = nb.getChannelData(0); for (var j = 0; j < nd.length; j++) nd[j] = Math.random() * 2 - 1; AU.noise = nb;
    AU.next = c.currentTime + 0.12; AU.timer = setInterval(auTick, 40);
    if (c.state === 'suspended') c.resume();
  }
  function auVol() { if (!AU.c) return; var n = AU.c.currentTime; AU.mus.gain.setTargetAtTime(save.music ? (state === 'play' ? 0.42 : 0.34) : 0, n, 0.15); AU.sfx.gain.setTargetAtTime(save.sfx ? 0.62 : 0, n, 0.05); }
  function ksBuf(m) {
    if (AU.ks[m]) return AU.ks[m];
    var c = AU.c, sr = c.sampleRate, f = 440 * Math.pow(2, (m - 69) / 12), N = Math.max(2, Math.round(sr / f)), len = Math.floor(sr * 1.5);
    var b = c.createBuffer(1, len, sr), d = b.getChannelData(0), r = new Float32Array(N), i;
    for (i = 0; i < N; i++) r[i] = Math.random() * 2 - 1;
    for (i = 1; i < N; i++) r[i] = (r[i] + r[i - 1]) * 0.5;
    var p = 0, damp = m > 80 ? 0.4975 : 0.4988;
    for (i = 0; i < len; i++) { var q = p + 1 === N ? 0 : p + 1; d[i] = r[p]; r[p] = (r[p] + r[q]) * damp; p = q; }
    for (i = len - 3000; i < len; i++) d[i] *= (len - i) / 3000;
    return (AU.ks[m] = b);
  }
  function pluck(m, tt, vol, bus, pan) {
    var c = AU.c, s = c.createBufferSource(); s.buffer = ksBuf(m);
    var g = c.createGain(); g.gain.value = vol; s.connect(g);
    if (pan && c.createStereoPanner) { var pn = c.createStereoPanner(); pn.pan.value = pan; g.connect(pn); pn.connect(bus || AU.mus); } else g.connect(bus || AU.mus);
    s.start(tt);
  }
  function flute(m, tt, dur, vol) {
    var c = AU.c, f = 440 * Math.pow(2, (m - 69) / 12);
    var o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f;
    var o2 = c.createOscillator(); o2.type = 'triangle'; o2.frequency.value = f * 2; var g2 = c.createGain(); g2.gain.value = 0.1; o2.connect(g2);
    var vib = c.createOscillator(); vib.frequency.value = 5.1; var vg = c.createGain(); vg.gain.setValueAtTime(0, tt); vg.gain.linearRampToValueAtTime(f * 0.007, tt + 0.25); vib.connect(vg); vg.connect(o.frequency); vg.connect(o2.frequency);
    var env = c.createGain(); env.gain.setValueAtTime(0.0001, tt); env.gain.exponentialRampToValueAtTime(vol, tt + 0.06); env.gain.setValueAtTime(vol, tt + Math.max(0.07, dur - 0.1)); env.gain.exponentialRampToValueAtTime(0.0001, tt + dur + 0.28);
    var br = c.createBufferSource(); br.buffer = AU.noise; br.loop = true; var bf = c.createBiquadFilter(); bf.type = 'bandpass'; bf.frequency.value = f * 1.5; bf.Q.value = 2.5; var bg = c.createGain(); bg.gain.value = 0.05; br.connect(bf); bf.connect(bg); bg.connect(env);
    o.connect(env); g2.connect(env); env.connect(AU.mus);
    var end = tt + dur + 0.32; o.start(tt); o2.start(tt); vib.start(tt); br.start(tt); o.stop(end); o2.stop(end); vib.stop(end); br.stop(end);
  }
  function bombo(tt, vol) { var c = AU.c, o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(105, tt); o.frequency.exponentialRampToValueAtTime(44, tt + 0.2); g.gain.setValueAtTime(vol, tt); g.gain.exponentialRampToValueAtTime(0.001, tt + 0.38); o.connect(g); g.connect(AU.mus); o.start(tt); o.stop(tt + 0.42); }
  function shaker(tt, vol, bus) { var c = AU.c, s = c.createBufferSource(); s.buffer = AU.noise; var f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 6500; var g = c.createGain(); g.gain.setValueAtTime(vol, tt); g.gain.exponentialRampToValueAtTime(0.0005, tt + 0.07); s.connect(f); f.connect(g); g.connect(bus || AU.mus); s.start(tt, Math.random() * 0.5); s.stop(tt + 0.09); }
  function makeSong(mood) {
    var r = mulberry(AU.seed++ * 7919 + mood * 31), M = MOODS[mood], bars = [];
    function phrase() {
      var notes = [], pos = 0, d = 5 + Math.floor(r() * 3);
      var rhythms = [[4, 2, 2, 4, 4], [2, 2, 4, 2, 2, 4], [6, 2, 4, 4], [4, 4, 2, 2, 4], [3, 1, 4, 4, 4], [2, 2, 2, 2, 8]];
      for (var b = 0; b < 4; b++) {
        var rh = rhythms[Math.floor(r() * rhythms.length)];
        for (var i = 0; i < rh.length; i++) {
          if (b === 3 && i === rh.length - 1) { notes.push([pos, rh[i] + 4, 5]); pos += rh[i]; continue; }
          d = clamp(d + Math.round((r() - 0.5) * 3.2), 3, 10);
          if (r() < 0.18) notes.push([pos, rh[i], -99]); else notes.push([pos, rh[i], d]);
          pos += rh[i];
        }
      }
      return notes;
    }
    var A = phrase(), B = phrase();
    var A2 = A.map(function (n, i) { return i === A.length - 1 ? n : [n[0], n[1], n[2] === -99 ? -99 : n[2] + (r() < 0.25 ? 1 : 0)]; });
    var form = [A, A2, B, A];
    for (var s = 0; s < 4; s++) for (var bb = 0; bb < 4; bb++) bars.push({ mel: form[s].filter(function (n) { return n[0] >= bb * 16 && n[0] < bb * 16 + 16; }).map(function (n) { return [n[0] - bb * 16, n[1], n[2]]; }), chord: M.prog[bb % 4] });
    return { mood: mood, bars: bars };
  }
  function auTick() {
    var c = AU.c; if (!c || c.state !== 'running') return;
    var mood = state === 'menu' || state === 'over' ? 5 : (R ? R.biome : 0);
    if (mood !== AU.mood) { AU.mood = mood; AU.song = makeSong(mood); AU.step = 0; }
    var M = MOODS[mood], spb = 60 / M.tempo / 4;
    while (AU.next < c.currentTime + 0.2) { playStep(AU.step, AU.next, M); AU.next += spb; AU.step++; if (AU.step >= AU.song.bars.length * 16) { AU.step = 0; AU.song = makeSong(mood); } }
  }
  function playStep(st, tt, M) {
    if (!save.music) return;
    var bar = AU.song.bars[Math.floor(st / 16) % AU.song.bars.length], s = st % 16, root = M.root, ch = bar.chord;
    var calm = AU.mood === 5;
    if (s % 2 === 0) {
      var arp = [0, 2, 4, 2, 5, 2, 4, 2], d = ch + arp[(s / 2) % 8];
      pluck(deg(root, d), tt, calm ? 0.16 : 0.2, AU.mus, ((s / 2) % 2 ? 0.25 : -0.25));
      if (!calm && s % 4 === 0 && Math.random() < 0.35) pluck(deg(root, d + 2), tt + 0.012, 0.1, AU.mus, 0.1);
    }
    if (s === 0 || (s === 8 && !calm)) pluck(deg(root - 12, ch), tt, 0.34, AU.mus, 0);
    if (M.drums && !calm) {
      if (s === 0 || s === 6 || s === 8 || (M.drums === 2 && s === 14)) bombo(tt, s === 0 ? 0.5 : 0.32);
      if (s % 2 === 0) shaker(tt, s % 4 === 0 ? 0.035 : 0.022);
    }
    if (R && R.fever > 0 && state === 'play' && !calm) { shaker(tt, 0.03); if (s % 2 === 1) pluck(deg(root + 12, ch + [4, 5, 7, 5][(s >> 1) % 4]), tt, 0.07, AU.mus, 0.3); if (s % 4 === 0) bombo(tt, 0.22); }
    if (M.flute || calm) {
      for (var i = 0; i < bar.mel.length; i++) { var n = bar.mel[i]; if (n[0] === s && n[2] !== -99) flute(deg(root + 12, n[2] - 5), tt, n[1] * (60 / M.tempo / 4), calm ? 0.09 : 0.11); }
    } else {
      for (var j = 0; j < bar.mel.length; j++) { var n2 = bar.mel[j]; if (n2[0] === s && n2[2] !== -99) pluck(deg(root + 12, n2[2] - 5), tt, 0.16, AU.mus, 0.15); }
    }
  }
  function sNow() { return AU.c ? AU.c.currentTime + 0.005 : 0; }
  function curRoot() { return MOODS[AU.mood < 0 ? 0 : AU.mood].root; }
  var SFX = {
    jump: function () { if (!AU.c || !save.sfx) return; var c = AU.c, tt = sNow(), o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(330, tt); o.frequency.exponentialRampToValueAtTime(620, tt + 0.11); g.gain.setValueAtTime(0.09, tt); g.gain.exponentialRampToValueAtTime(0.001, tt + 0.16); o.connect(g); g.connect(AU.sfx); o.start(tt); o.stop(tt + 0.18); },
    doc: function (combo) { if (!AU.c || !save.sfx) return; var n = combo - 1, d = n < 10 ? n : 8 + (n % 2); pluck(deg(curRoot(), 5 + d), sNow(), 0.24, AU.sfx, 0.2); },
    ev: function () { if (!AU.c || !save.sfx) return; var tt = sNow(), r = curRoot() + 24; pluck(r, tt, 0.3, AU.sfx); pluck(r + 7, tt + 0.09, 0.28, AU.sfx); pluck(r + 12, tt + 0.18, 0.24, AU.sfx); },
    pub: function () { if (!AU.c || !save.sfx) return; var tt = sNow(), r = curRoot() + 12; for (var i = 0; i < 7; i++) pluck(deg(r, i * 2 % 11), tt + i * 0.06, 0.26, AU.sfx, (i % 2 ? 0.3 : -0.3)); bombo(tt, 0.45); },
    hit: function () { if (!AU.c || !save.sfx) return; var c = AU.c, tt = sNow(), o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(150, tt); o.frequency.exponentialRampToValueAtTime(55, tt + 0.18); g.gain.setValueAtTime(0.4, tt); g.gain.exponentialRampToValueAtTime(0.001, tt + 0.3); o.connect(g); g.connect(AU.sfx); o.start(tt); o.stop(tt + 0.32); shaker(tt, 0.12, AU.sfx); },
    pw: function () { if (!AU.c || !save.sfx) return; var tt = sNow(), r = curRoot() + 24; [0, 4, 7, 12].forEach(function (x, i) { pluck(r + x, tt + i * 0.05, 0.22, AU.sfx); }); },
    caught: function () { if (!AU.c || !save.sfx) return; var tt = sNow(), r = curRoot() + 12; [7, 5, 3, 0].forEach(function (x, i) { pluck(r + x, tt + i * 0.14, 0.26, AU.sfx); }); },
    ui: function () { if (!AU.c || !save.sfx) return; var c = AU.c, tt = sNow(), o = c.createOscillator(), g = c.createGain(); o.frequency.value = 880; g.gain.setValueAtTime(0.05, tt); g.gain.exponentialRampToValueAtTime(0.001, tt + 0.06); o.connect(g); g.connect(AU.sfx); o.start(tt); o.stop(tt + 0.07); },
    wave: function () { if (!AU.c || !save.sfx) return; var c = AU.c, tt = sNow(), s = c.createBufferSource(); s.buffer = AU.noise; var f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.4; f.frequency.setValueAtTime(400, tt); f.frequency.exponentialRampToValueAtTime(1600, tt + 0.25); var g = c.createGain(); g.gain.setValueAtTime(0.12, tt); g.gain.exponentialRampToValueAtTime(0.001, tt + 0.3); s.connect(f); f.connect(g); g.connect(AU.sfx); s.start(tt); s.stop(tt + 0.32); },
    smash: function () { if (!AU.c || !save.sfx) return; shaker(sNow(), 0.16, AU.sfx); pluck(curRoot() + 31, sNow() + 0.02, 0.14, AU.sfx); },
    close: function () { if (!AU.c || !save.sfx) return; var c = AU.c, tt = sNow(), s = c.createBufferSource(); s.buffer = AU.noise; var f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 2; f.frequency.setValueAtTime(2400, tt); f.frequency.exponentialRampToValueAtTime(380, tt + 0.28); var g = c.createGain(); g.gain.setValueAtTime(0.0001, tt); g.gain.exponentialRampToValueAtTime(0.16, tt + 0.05); g.gain.exponentialRampToValueAtTime(0.001, tt + 0.3); s.connect(f); f.connect(g); g.connect(AU.sfx); s.start(tt, Math.random() * 0.4); s.stop(tt + 0.32); pluck(curRoot() + 31, tt + 0.03, 0.12, AU.sfx, 0.3); },
    streak: function () { if (!AU.c || !save.sfx) return; var tt = sNow(), r = curRoot() + 24; [0, 3, 7, 12, 15].forEach(function (x, i) { pluck(r + x, tt + i * 0.04, 0.2, AU.sfx, i % 2 ? 0.3 : -0.3); }); },
    record: function () { if (!AU.c || !save.sfx) return; var tt = sNow(), r = curRoot() + 12; [0, 4, 7, 12, 7, 12, 16, 19].forEach(function (x, i) { pluck(r + x, tt + i * 0.07, 0.26, AU.sfx, i % 2 ? 0.35 : -0.35); }); bombo(tt, 0.5); bombo(tt + 0.28, 0.4); },
    mile: function () { if (!AU.c || !save.sfx) return; var tt = sNow(), r = curRoot() + 24; pluck(r + 7, tt, 0.13, AU.sfx, -0.2); pluck(r + 12, tt + 0.08, 0.13, AU.sfx, 0.2); }
  };

  /* ================= canvas ================= */
  var cv = $('#game'), ctx = cv.getContext('2d');
  var W = 0, H = 0, DPR = 1, LDPR = 1, S = 1, gY = 0, viewW = 1000;
  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2); LDPR = Math.min(DPR, 1.5);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    S = Math.min(H / 720, W / 860); gY = Math.round(H - Math.max(H * 0.19, 78)); viewW = W / S;
    cache = {}; clouds = null;
  }

  /* ================= biomes ================= */
  var LAY = [{ f: 0.1, band: 430, dy: -30 }, { f: 0.28, band: 330, dy: -10 }, { f: 0.62, band: 310, dy: 0 }];
  var cache = {};
  function wrapX(g, x, w, fn) { fn(x); if (x + w > TW) fn(x - TW); if (x < 0) fn(x + TW); }
  function peaks(r, base, amp, n) {
    var hs = []; for (var k = 0; k < n; k++) hs.push([[2, 3, 4, 5, 7, 9][k % 6], r() * Math.PI, 0.45 + r() * 0.7]);
    var norm = 0; hs.forEach(function (h) { norm += h[2]; });
    return function (x) { var s = 0; for (var i = 0; i < hs.length; i++) s += hs[i][2] * Math.pow(1 - Math.abs(Math.sin(Math.PI * hs[i][0] * x / TW + hs[i][1])), 1.7); return base + amp * s / norm; };
  }
  function hills(r, base, amp, n) {
    var hs = []; for (var k = 1; k <= n; k++) hs.push([k + (k > 2 ? 1 : 0), r() * TAU, (0.5 + r() * 0.5) / k]);
    var norm = 0; hs.forEach(function (h) { norm += h[2]; });
    return function (x) { var s = 0; for (var i = 0; i < hs.length; i++) s += hs[i][2] * Math.sin(TAU * hs[i][0] * x / TW + hs[i][1]); return base + amp * (s / norm * 0.5 + 0.5); };
  }
  function ridgePath(g, fn, step) { g.beginPath(); g.moveTo(-2, 0); for (var x = -2; x <= TW + 2; x += step) g.lineTo(x, -fn(x)); g.lineTo(TW + 2, 0); g.closePath(); }
  function vgrad(g, top, bottom, c1, c2) { var gr = g.createLinearGradient(0, -top, 0, -bottom); gr.addColorStop(0, c1); gr.addColorStop(1, c2); return gr; }
  function snow(g, fn, line, depth, col) {
    g.beginPath(); var x;
    for (x = -2; x <= TW + 2; x += 4) g.lineTo(x, -fn(x));
    for (x = TW + 2; x >= -2; x -= 4) { var h = fn(x), d = depth * (0.7 + 0.3 * Math.sin(x * 0.11) + 0.2 * Math.sin(x * 0.37)); g.lineTo(x, -(h > line ? Math.max(line, h - d) : h)); }
    g.closePath(); g.fillStyle = col; g.fill();
  }
  function mountains(g, r, base, amp, col1, col2, snowLine, snowCol) {
    var fn = peaks(r, base, amp, 5); ridgePath(g, fn, 4); g.fillStyle = vgrad(g, base + amp, 0, col1, col2); g.fill();
    if (snowLine) snow(g, fn, snowLine, 46, snowCol || '#f3f6fb');
    g.globalAlpha = 0.18; g.fillStyle = col2; var fn2 = peaks(r, base * 0.55, amp * 0.5, 4); ridgePath(g, fn2, 6); g.fill(); g.globalAlpha = 1;
    return fn;
  }
  function tree(g, x, h, c1, c2) { g.fillStyle = '#4a3a2a'; g.fillRect(x - 3, -h * 0.45, 6, h * 0.45); g.fillStyle = c1; g.beginPath(); g.ellipse(x, -h * 0.62, h * 0.2, h * 0.36, 0, 0, TAU); g.fill(); g.fillStyle = c2; g.beginPath(); g.ellipse(x + h * 0.06, -h * 0.55, h * 0.12, h * 0.25, 0, 0, TAU); g.fill(); }
  function house(g, x, y, w, h, wall, roof) { g.fillStyle = wall; g.fillRect(x, y - h, w, h); g.fillStyle = roof; g.beginPath(); g.moveTo(x - 3, y - h); g.lineTo(x + w / 2, y - h - h * 0.55); g.lineTo(x + w + 3, y - h); g.closePath(); g.fill(); g.fillStyle = 'rgba(40,30,20,.55)'; g.fillRect(x + w * 0.38, y - h * 0.62, w * 0.24, h * 0.62); }
  function incaStones(g, x, w, h, r) {
    g.fillStyle = '#8f897c'; g.fillRect(x, -h, w, h);
    var rows = Math.max(2, Math.round(h / 24)), rh = h / rows;
    for (var row = 0; row < rows; row++) {
      var cx = x - r() * 20;
      while (cx < x + w) {
        var sw = 26 + r() * 30, y0 = -h + row * rh, j = 3;
        g.beginPath();
        g.moveTo(Math.max(x, cx + r() * j), y0 + r() * j); g.lineTo(Math.min(x + w, cx + sw - r() * j), y0 + r() * j);
        g.lineTo(Math.min(x + w, cx + sw - r() * j), y0 + rh - r() * j); g.lineTo(Math.max(x, cx + r() * j), y0 + rh - r() * j); g.closePath();
        g.fillStyle = mixh('#a39d8e', '#7d776a', r()); g.fill(); g.strokeStyle = 'rgba(50,45,38,.55)'; g.lineWidth = 1.6; g.stroke();
        cx += sw;
      }
    }
  }
  function peruFlag(g, x, y, w, h) { g.fillStyle = '#d91023'; g.fillRect(x, y, w, h); g.fillStyle = '#ffffff'; g.fillRect(x + w / 3, y, w / 3, h); }
  function buildings(g, r, walls, opt) {
    var x = 0, list = [];
    while (x < TW) { var w = 150 + r() * 110; if (TW - (x + w) < 140) w = TW - x; list.push([x, w]); x += w; }
    list.forEach(function (b, i) {
      var bx = b[0], bw = b[1], bh = opt.minH + r() * opt.varH, wall = walls[i % walls.length];
      g.fillStyle = wall; g.fillRect(bx, -bh, bw + 1, bh);
      g.fillStyle = 'rgba(0,0,0,.06)'; g.fillRect(bx + bw - 6, -bh, 6, bh);
      if (opt.inca) incaStones(g, bx, bw + 1, 46 + r() * 18, r);
      var win = opt.win[i % opt.win.length], floors = Math.max(1, Math.floor((bh - 70) / 70));
      for (var f = 0; f < floors; f++) {
        var wy = -bh + 34 + f * 70, n = Math.max(1, Math.floor(bw / 75));
        for (var k = 0; k < n; k++) {
          var wx = bx + (bw / n) * (k + 0.5) - 13;
          if (opt.balcony && f === 0 && k === Math.floor(n / 2) && bw > 160) {
            var bwid = 76 + r() * 30, bxx = bx + bw / 2 - bwid / 2;
            g.fillStyle = opt.balcony[i % opt.balcony.length]; g.fillRect(bxx, wy - 8, bwid, 56); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(bxx, wy + 44, bwid, 6);
            g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 2; for (var lx = bxx + 8; lx < bxx + bwid - 4; lx += 9) { g.beginPath(); g.moveTo(lx, wy + 20); g.lineTo(lx, wy + 44); g.stroke(); }
            g.fillStyle = 'rgba(25,20,14,.55)'; g.fillRect(bxx + 8, wy, bwid - 16, 16);
            if (opt.flags && r() < 0.5) { g.strokeStyle = '#5b4a35'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(bxx + bwid, wy + 4); g.lineTo(bxx + bwid + 26, wy - 40); g.stroke(); peruFlag(g, bxx + bwid + 26, wy - 40, 36, 24); }
            continue;
          }
          g.fillStyle = win; g.fillRect(wx, wy, 26, 36); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(wx + 2, wy + 2, 10, 32);
        }
      }
      if (opt.door) { var dx = bx + bw * (0.2 + r() * 0.5), dh = 64; g.fillStyle = opt.door; g.beginPath(); g.moveTo(dx, 0); g.lineTo(dx, -dh + 14); g.quadraticCurveTo(dx + 18, -dh - 4, dx + 36, -dh + 14); g.lineTo(dx + 36, 0); g.closePath(); g.fill(); }
      if (opt.roof) { g.fillStyle = opt.roof; g.fillRect(bx - 4, -bh - 12, bw + 9, 14); g.fillStyle = 'rgba(0,0,0,.18)'; for (var tx = bx - 2; tx < bx + bw + 4; tx += 10) { g.beginPath(); g.arc(tx + 5, -bh + 2, 5, 0, Math.PI); g.fill(); } }
      if (opt.signs && r() < 0.7) { var sc = pick2(r, opt.signs), sw2 = bw * (0.4 + r() * 0.3); g.fillStyle = sc; g.fillRect(bx + (bw - sw2) / 2, -96, sw2, 26); g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(bx + (bw - sw2) / 2 + 10, -86, sw2 * 0.5, 5); }
    });
  }
  function pick2(r, a) { return a[Math.floor(r() * a.length)]; }

  var BIOMES = [
    { // 0 Cusco
      sky: ['#5f9bd6', '#cfe5f1'], ground: '#8d7f6c', ground2: '#6f6455', edge: '#b3a58c', lamp: 1,
      paint: [
        function (g, r) { mountains(g, r, 170, 230, '#8b9cb6', '#6b7d98', 300, '#f2f5fa'); },
        function (g, r) {
          var fn = hills(r, 70, 150, 4); ridgePath(g, fn, 6); g.fillStyle = vgrad(g, 220, 0, '#7f9a58', '#5d7a3f'); g.fill();
          g.save(); ridgePath(g, fn, 6); g.clip(); g.strokeStyle = 'rgba(60,80,35,.35)'; g.lineWidth = 2;
          for (var k = 1; k < 9; k++) { g.beginPath(); for (var x = 0; x <= TW; x += 10) g.lineTo(x, -fn(x) + k * 16 + Math.sin(x * 0.01 + k) * 3); g.stroke(); }
          g.restore();
          for (var i = 0; i < 22; i++) { var hx = r() * TW, hy = -fn(hx) + 10 + r() * 40; wrapX(g, hx, 30, function (xx) { house(g, xx, hy, 16 + r() * 8, 10 + r() * 6, '#efe6d6', '#b4513a'); }); }
          for (var j = 0; j < 14; j++) { var tx = r() * TW; (function (tx) { wrapX(g, tx, 20, function (xx) { tree(g, xx, 46 + r() * 20, '#3f5e2e', '#4d7238'); }); })(tx); }
        },
        function (g, r) { buildings(g, r, ['#f1ead9', '#efe1c0', '#e9dcc6', '#f3e4cf'], { minH: 170, varH: 110, inca: 1, win: ['#2d4f6b', '#3a5a3f', '#5a3a28'], balcony: ['#2f5d4f', '#3d4f7d', '#6b3f22'], roof: '#a8452d', door: '#4a3020', flags: 1 }); }
      ]
    },
    { // 1 Valle Sagrado
      sky: ['#68a6dc', '#d6ecf3'], ground: '#9a7f5e', ground2: '#7a6449', edge: '#b9a07a',
      paint: [
        function (g, r) { mountains(g, r, 200, 230, '#8494ad', '#64748f', 300, '#f5f8fb'); },
        function (g, r) {
          var fn = hills(r, 80, 170, 3); ridgePath(g, fn, 6); g.fillStyle = vgrad(g, 250, 0, '#8aa35c', '#6b8743'); g.fill();
          g.save(); ridgePath(g, fn, 6); g.clip();
          for (var k = 0; k < 18; k++) { g.fillStyle = k % 2 ? 'rgba(120,150,70,.55)' : 'rgba(150,170,90,.45)'; g.beginPath(); for (var x = 0; x <= TW; x += 10) g.lineTo(x, -fn(x) + k * 13 + 4); for (var x2 = TW; x2 >= 0; x2 -= 10) g.lineTo(x2, -fn(x2) + k * 13 + 11); g.closePath(); g.fill(); g.strokeStyle = 'rgba(110,95,70,.45)'; g.lineWidth = 1.5; g.beginPath(); for (var x3 = 0; x3 <= TW; x3 += 10) g.lineTo(x3, -fn(x3) + k * 13 + 11); g.stroke(); }
          g.restore();
        },
        function (g, r) {
          for (var i = 0; i < 7; i++) { var ax = i * 200 + r() * 60; (function (ax) { wrapX(g, ax, 150, function (xx) { g.fillStyle = '#b98b5e'; g.fillRect(xx, -70, 130, 70); g.fillStyle = '#8f6a45'; for (var b = 0; b < 4; b++) g.fillRect(xx, -70 + b * 18, 130, 2); g.fillStyle = '#d9b45e'; g.beginPath(); g.moveTo(xx - 8, -68); g.lineTo(xx + 65, -98); g.lineTo(xx + 138, -68); g.closePath(); g.fill(); }); })(ax); }
          for (var j = 0; j < 9; j++) { var tx = r() * TW, h = 170 + r() * 90; (function (tx, h) { wrapX(g, tx, 40, function (xx) { g.fillStyle = '#6b5a48'; g.fillRect(xx - 4, -h, 8, h); g.fillStyle = '#5c7f55'; g.beginPath(); g.ellipse(xx, -h + 10, 30, 56, 0, 0, TAU); g.fill(); g.fillStyle = '#719868'; g.beginPath(); g.ellipse(xx + 8, -h + 20, 18, 36, 0, 0, TAU); g.fill(); }); })(tx, h); }
          for (var a = 0; a < 10; a++) { var px = r() * TW; (function (px) { wrapX(g, px, 30, function (xx) { g.fillStyle = '#6f8f6a'; for (var l = 0; l < 7; l++) { var an = -1.2 + l * 0.4; g.beginPath(); g.moveTo(xx, 0); g.quadraticCurveTo(xx + Math.sin(an) * 18, -20, xx + Math.sin(an) * 30, -38 + Math.abs(an) * 10); g.lineTo(xx + 3, 0); g.fill(); } }); })(px); }
        }
      ]
    },
    { // 2 Puno · Titicaca
      sky: ['#3d84d6', '#bcdcf3'], ground: '#a58c64', ground2: '#83704f', edge: '#c4a979',
      paint: [
        function (g, r) { mountains(g, r, 60, 120, '#9d9184', '#837869', 0); g.globalAlpha = 0.5; mountains(g, r, 110, 90, '#c9d2de', '#aab5c4', 160, '#ffffff'); g.globalAlpha = 1; },
        function (g, r) {
          g.fillStyle = vgrad(g, 150, 0, '#2a5f93', '#3f7fb0'); g.fillRect(-2, -150, TW + 4, 152);
          g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.5; for (var i = 0; i < 60; i++) { var sx = r() * TW, sy = -10 - r() * 130; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + 8 + r() * 14, sy); g.stroke(); }
          for (var k = 0; k < 4; k++) { var ix = k * 350 + r() * 120; (function (ix) { wrapX(g, ix, 180, function (xx) { g.fillStyle = '#d9b860'; g.beginPath(); g.ellipse(xx + 80, -42, 95, 14, 0, 0, TAU); g.fill(); for (var hh = 0; hh < 3; hh++) { var hx = xx + 30 + hh * 42; g.fillStyle = '#c9a24f'; g.beginPath(); g.moveTo(hx, -46); g.lineTo(hx + 16, -78); g.lineTo(hx + 32, -46); g.closePath(); g.fill(); g.fillStyle = 'rgba(80,60,30,.5)'; g.fillRect(hx + 12, -58, 8, 12); } }); })(ix); }
          for (var b = 0; b < 3; b++) { var bx = b * 470 + 220 + r() * 80; (function (bx) { wrapX(g, bx, 90, function (xx) { g.fillStyle = '#caa553'; g.beginPath(); g.moveTo(xx, -24); g.quadraticCurveTo(xx + 40, -6, xx + 80, -24); g.lineTo(xx + 86, -40); g.quadraticCurveTo(xx + 40, -20, xx - 4, -38); g.closePath(); g.fill(); g.fillStyle = '#b48e3e'; g.beginPath(); g.arc(xx + 84, -44, 6, 0, TAU); g.fill(); }); })(bx); }
        },
        function (g, r) {
          for (var i = 0; i < 26; i++) { var cx = r() * TW, n = 8 + Math.floor(r() * 8), hh = 70 + r() * 80; (function (cx, n, hh) { wrapX(g, cx, 60, function (xx) { for (var k = 0; k < n; k++) { var x0 = xx + k * 4 - n * 2, h = hh * (0.6 + r() * 0.5), lean = (r() - 0.5) * 14; g.strokeStyle = mixh('#9fb04f', '#c9b45a', r()); g.lineWidth = 3; g.beginPath(); g.moveTo(x0, 0); g.quadraticCurveTo(x0 + lean * 0.3, -h * 0.6, x0 + lean, -h); g.stroke(); } }); })(cx, n, hh); }
          for (var p = 0; p < 6; p++) { var px = p * 240 + r() * 80; (function (px) { wrapX(g, px, 12, function (xx) { g.fillStyle = '#6a5238'; g.fillRect(xx, -96, 10, 96); g.fillStyle = '#7f6545'; g.fillRect(xx - 2, -100, 14, 6); }); })(px); }
        }
      ]
    },
    { // 3 La Paz
      sky: ['#4a8fd8', '#c6e1f2'], ground: '#5b5b5e', ground2: '#46464a', edge: '#9a9894', lamp: 1, cable: 1,
      paint: [
        function (g, r) {
          var fn = function (x) { var u = ((x % TW) + TW) % TW / TW; var a = Math.max(0, 1 - Math.abs(u - 0.5) * 3.2); var s = Math.pow(1 - Math.abs(Math.sin(u * Math.PI * 7)), 2) * 40; return 90 + a * 260 + s * a + Math.sin(u * TAU * 3) * 18; };
          ridgePath(g, fn, 4); g.fillStyle = vgrad(g, 360, 0, '#9aaac2', '#7b8aa3'); g.fill(); snow(g, fn, 210, 70, '#f6f8fc');
          g.globalAlpha = 0.25; g.fillStyle = '#7b8aa3'; ridgePath(g, peaks(r, 50, 70, 4), 6); g.fill(); g.globalAlpha = 1;
        },
        function (g, r) {
          var fn = hills(r, 110, 140, 3); ridgePath(g, fn, 6); g.fillStyle = vgrad(g, 260, 0, '#a2734f', '#7d5537'); g.fill();
          g.save(); ridgePath(g, fn, 6); g.clip();
          for (var i = 0; i < 520; i++) { var hx = r() * TW, hy = -fn(hx) + 6 + r() * 250, w = 10 + r() * 14, h = 8 + r() * 12; g.fillStyle = pick2(r, ['#b66a3c', '#c98a5a', '#9e5733', '#d9a77a', '#8b4a2b', '#e3c7a5']); g.fillRect(hx, hy, w, h); g.fillStyle = 'rgba(40,25,15,.45)'; g.fillRect(hx + 2, hy + 3, 3, 3); }
          g.restore();
          g.strokeStyle = 'rgba(40,40,45,.65)'; g.lineWidth = 1.6;
          CABLES.forEach(function (cb) { g.beginPath(); g.moveTo(cb[0], cb[1]); g.quadraticCurveTo((cb[0] + cb[2]) / 2, (cb[1] + cb[3]) / 2 + 16, cb[2], cb[3]); g.stroke(); g.fillStyle = '#5a5a60'; g.fillRect(cb[0] - 2, cb[1], 4, -cb[1]); g.fillRect(cb[2] - 2, cb[3], 4, -cb[3]); });
        },
        function (g, r) {
          buildings(g, r, ['#d9c7a8', '#c7b08e', '#e4d6bd', '#b7a184', '#cdb79a'], { minH: 112, varH: 70, win: ['#3a4a5c', '#2f3c48'], roof: '#8b8478', door: '#3a2c22', signs: ['#c0392b', '#2e86c1', '#27ae60', '#f39c12', '#8e44ad'] });
          for (var p = 0; p < 5; p++) { var px = p * 280 + 40; (function (px) { wrapX(g, px, 10, function (xx) { g.fillStyle = '#4a4a4f'; g.fillRect(xx, -250, 7, 250); g.fillRect(xx - 16, -238, 40, 5); }); })(px); }
          g.strokeStyle = 'rgba(30,30,34,.7)'; g.lineWidth = 1.3; for (var q = 0; q < 5; q++) { var x0 = q * 280 + 43, x1 = x0 + 280; for (var wv = 0; wv < 3; wv++) { g.beginPath(); g.moveTo(x0 - 12 + wv * 14, -235); g.quadraticCurveTo((x0 + x1) / 2, -205 + wv * 3, x1 - 12 + wv * 14, -235); g.stroke(); } }
        }
      ]
    },
    { // 4 Lima · Miraflores
      sky: ['#8db5d7', '#e8eef0'], ground: '#cfc3ad', ground2: '#b3a68e', edge: '#e6dcc6', lamp: 1, para: 1,
      paint: [
        function (g, r) { g.fillStyle = vgrad(g, 120, 0, '#7fa6c4', '#5f8db0'); g.fillRect(-2, -120, TW + 4, 122); g.globalAlpha = 0.55; g.fillStyle = '#9aaebc'; g.beginPath(); g.moveTo(820, -120); g.quadraticCurveTo(900, -168, 1010, -150); g.quadraticCurveTo(1080, -140, 1120, -120); g.closePath(); g.fill(); g.globalAlpha = 1; g.fillStyle = 'rgba(255,255,255,.45)'; for (var i = 0; i < 40; i++) g.fillRect(r() * TW, -10 - r() * 100, 6 + r() * 10, 1.5); },
        function (g, r) {
          var fn = function (x) { return 150 + Math.sin(x / TW * TAU * 2 + 1) * 14 + Math.sin(x / TW * TAU * 5) * 6; };
          ridgePath(g, fn, 6); g.fillStyle = vgrad(g, 170, 0, '#c9a678', '#a8845a'); g.fill();
          g.strokeStyle = 'rgba(120,90,55,.35)'; g.lineWidth = 2; for (var k = 1; k < 8; k++) { g.beginPath(); for (var x = 0; x <= TW; x += 12) g.lineTo(x, -fn(x) + k * 18 + Math.sin(x * 0.02 + k) * 4); g.stroke(); }
          g.fillStyle = '#6f9a4f'; g.beginPath(); for (var x2 = -2; x2 <= TW + 2; x2 += 6) g.lineTo(x2, -fn(x2)); for (var x3 = TW + 2; x3 >= -2; x3 -= 6) g.lineTo(x3, -fn(x3) + 9); g.closePath(); g.fill();
          var bx = 0; while (bx < TW - 40) { var w = 40 + r() * 50, h = 50 + r() * 140, base = -fn(bx + w / 2) + 2; g.fillStyle = pick2(r, ['#eef1f3', '#d6dee6', '#b9c9d8', '#e6e1d6']); g.fillRect(bx, base - h, w, h); g.fillStyle = 'rgba(70,110,150,.35)'; for (var wy = base - h + 8; wy < base - 8; wy += 12) g.fillRect(bx + 5, wy, w - 10, 5); bx += w + 8 + r() * 30; }
          var lx = 640; g.fillStyle = '#f4f1ec'; g.fillRect(lx, -fn(lx) - 92, 22, 92); g.fillStyle = '#c0392b'; for (var s = 0; s < 4; s++) g.fillRect(lx, -fn(lx) - 92 + s * 24, 22, 11); g.fillStyle = '#2f3e46'; g.fillRect(lx - 3, -fn(lx) - 104, 28, 12); g.fillStyle = '#f7d774'; g.fillRect(lx + 4, -fn(lx) - 101, 14, 6);
        },
        function (g, r) {
          g.fillStyle = '#e9e4d8'; g.fillRect(-2, -52, TW + 4, 6); for (var x = 0; x < TW; x += 36) g.fillRect(x, -52, 5, 52);
          for (var i = 0; i < 6; i++) { var px = i * 235 + r() * 60; (function (px) { wrapX(g, px, 80, function (xx) { g.strokeStyle = '#8a6a48'; g.lineWidth = 9; g.beginPath(); g.moveTo(xx, 0); g.quadraticCurveTo(xx + 8, -120, xx + 2, -230); g.stroke(); g.fillStyle = '#4f8a4a'; for (var l = 0; l < 7; l++) { var a = l / 7 * TAU; g.beginPath(); g.ellipse(xx + 2 + Math.cos(a) * 34, -236 + Math.sin(a) * 12 + 10, 40, 9, a, 0, TAU); g.fill(); } }); })(px); }
          for (var k = 0; k < 5; k++) { var lx = k * 280 + 150; (function (lx) { wrapX(g, lx, 10, function (xx) { g.fillStyle = '#3e4a4f'; g.fillRect(xx, -170, 6, 170); g.fillRect(xx - 12, -172, 30, 6); g.fillStyle = '#f6e6a6'; g.fillRect(xx - 10, -166, 8, 6); g.fillRect(xx + 8, -166, 8, 6); }); })(lx); }
          for (var f = 0; f < 8; f++) { var fx = r() * TW; (function (fx) { wrapX(g, fx, 70, function (xx) { g.fillStyle = '#5e8f4e'; g.beginPath(); g.ellipse(xx + 30, -10, 34, 12, 0, 0, TAU); g.fill(); g.fillStyle = pick2(r, ['#e74c3c', '#f1c40f', '#e67e22', '#ff8fb1']); for (var fl = 0; fl < 6; fl++) { g.beginPath(); g.arc(xx + 8 + fl * 9, -16 - r() * 6, 3, 0, TAU); g.fill(); } }); })(fx); }
        }
      ]
    }
  ];
  var CABLES = [[60, -230, 420, -150], [420, -150, 780, -250], [860, -200, 1240, -120], [1240, -120, 1460, -210]];

  function layers(b) {
    if (cache[b]) return cache[b];
    var arr = LAY.map(function (Ly, i) {
      var k = S * LDPR, c = D.createElement('canvas'); c.width = Math.ceil(TW * k); c.height = Math.ceil(Ly.band * k);
      var g = c.getContext('2d'); g.setTransform(k, 0, 0, k, 0, Ly.band * k);
      try { BIOMES[b].paint[i](g, mulberry(b * 977 + i * 131 + 17)); } catch (e) { if (window.console) console.error(e); }
      return c;
    });
    var keys = Object.keys(cache); if (keys.length >= 2) keys.forEach(function (kk) { if (+kk !== b && +kk !== curBiome) delete cache[kk]; });
    cache[b] = arr; return arr;
  }

  /* ================= characters ================= */
  function seg(g, x1, y1, a1, l1, a2, l2, w1, w2, c1, c2) {
    var x2 = x1 + Math.sin(a1) * l1, y2 = y1 + Math.cos(a1) * l1, x3 = x2 + Math.sin(a2) * l2, y3 = y2 + Math.cos(a2) * l2;
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = c1; g.lineWidth = w1; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
    g.strokeStyle = c2; g.lineWidth = w2; g.beginPath(); g.moveTo(x2, y2); g.lineTo(x3, y3); g.stroke();
    return [x2, y2, x3, y3];
  }
  function pose(m, p, tt) {
    var o = { hipY: -58, lean: 0.18, fl: [0, 0], bl: [0, 0], fa: [0, 0], ba: [0, 0] };
    if (m === 'run' || m === 'idle' || m === 'stumble') {
      var amp = m === 'idle' ? 0.7 : 1, s = Math.sin(p), c = Math.cos(p);
      o.hipY = -58 - Math.abs(Math.sin(p)) * 3.5 * amp;
      o.fl = [0.9 * s * amp, 0.9 * s * amp - (0.25 + 1.1 * Math.max(0, c)) * amp];
      var s2 = Math.sin(p + Math.PI), c2 = Math.cos(p + Math.PI);
      o.bl = [0.9 * s2 * amp, 0.9 * s2 * amp - (0.25 + 1.1 * Math.max(0, c2)) * amp];
      o.fa = [-0.85 * s * amp, -0.85 * s * amp + 1.45]; o.ba = [0.85 * s * amp, 0.85 * s * amp + 1.45];
      if (m === 'stumble') { o.lean = 0.7; o.fa = [2.4 + Math.sin(tt * 22) * 0.5, 2.9]; o.ba = [-2.2 + Math.cos(tt * 19) * 0.5, -2.6]; }
    } else if (m === 'jump') { o.hipY = -60; o.lean = 0.1; o.fl = [1.15, 0.15]; o.bl = [-0.35, -1.45]; o.fa = [2.25, 2.7]; o.ba = [-0.9, -0.35]; }
    else if (m === 'fall') { o.hipY = -60; o.lean = 0.12; o.fl = [0.55, 0.2]; o.bl = [-0.2, -0.65]; o.fa = [1.95, 2.3]; o.ba = [-1.4, -1.0]; }
    else if (m === 'slide') { o.hipY = -21; o.lean = -1.08; o.fl = [1.52, 1.56]; o.bl = [1.05, -0.35]; o.fa = [1.25, 1.65]; o.ba = [-0.55, -0.15]; }
    else if (m === 'ride') { o.hipY = -50; o.lean = 0.16; o.fl = [1.45, 0.3]; o.bl = [1.3, 0.2]; o.fa = [1.35, 1.6]; o.ba = [1.25, 1.5]; }
    else if (m === 'caught') { o.hipY = -56; o.lean = -0.35; o.fl = [0.4, 0.1]; o.bl = [-0.5, -0.2]; o.fa = [2.7, 3.0]; o.ba = [2.5, 2.9]; }
    return o;
  }
  function drawRunner(g, Lk, m, p, tt, fit) {
    var o = pose(m, p, tt), hipX = 0, hipY = o.hipY;
    var shX = hipX + Math.sin(o.lean) * 40, shY = hipY - Math.cos(o.lean) * 40;
    var hdX = shX + Math.sin(o.lean) * 17, hdY = shY - Math.cos(o.lean) * 17;
    var legC = Lk.pants, shinC = Lk.shorts ? Lk.skin : Lk.pants, armC = Lk.sleeve ? Lk.top : Lk.skin;
    var darker = function (h) { return mixh(h, '#000000', 0.28); };
    // back arm & leg
    var ba = seg(g, shX - 2, shY + 4, o.ba[0], 21, o.ba[1], 20, 9, 8, darker(armC), darker(Lk.skin));
    g.fillStyle = darker(Lk.skin); g.beginPath(); g.arc(ba[2], ba[3], 4.5, 0, TAU); g.fill();
    var bl = seg(g, hipX - 2, hipY, o.bl[0], 30, o.bl[1], 30, 13, 11, darker(legC), darker(Lk.skirt ? Lk.skin : shinC));
    shoe(g, bl[2], bl[3], o.bl[1], darker(Lk.shoes));
    // hair behind
    if (Lk.style === 'long') hairLong(g, hdX, hdY, tt, Lk, m);
    if (Lk.style === 'pony') { var sw = Math.sin(tt * 9) * 6; g.fillStyle = Lk.hair; g.beginPath(); g.moveTo(hdX - 8, hdY - 8); g.quadraticCurveTo(hdX - 26, hdY - 4 + sw, hdX - 30, hdY + 16 + sw); g.quadraticCurveTo(hdX - 18, hdY + 6, hdX - 6, hdY + 2); g.fill(); }
    if (Lk.style === 'braids') { g.strokeStyle = Lk.hair; g.lineWidth = 5; g.lineCap = 'round'; var bs = Math.sin(tt * 8) * 4; g.beginPath(); g.moveTo(hdX - 9, hdY + 2); g.quadraticCurveTo(hdX - 16, hdY + 20, hdX - 14 + bs, hdY + 36); g.stroke(); }
    if (Lk.style === 'hood') { g.fillStyle = darker(Lk.top); g.beginPath(); g.ellipse(hdX - 9, hdY + 8, 11, 9, -0.4, 0, TAU); g.fill(); }
    // torso
    g.lineCap = 'round'; g.strokeStyle = Lk.top; g.lineWidth = 25; g.beginPath(); g.moveTo(hipX + Math.sin(o.lean) * 6, hipY - Math.cos(o.lean) * 6); g.lineTo(shX, shY + 2); g.stroke();
    if (Lk.skirt) { g.fillStyle = Lk.pants; g.beginPath(); var ax = Math.cos(o.lean), ay = Math.sin(o.lean); g.moveTo(hipX - 14 * ax, hipY - 8 - 14 * ay); g.lineTo(hipX + 14 * ax, hipY - 8 + 14 * ay); g.lineTo(hipX + 26 + Math.sin(tt * 12) * 2, hipY + 30); g.lineTo(hipX - 24, hipY + 30); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(hipX - 22, hipY + 22, 46, 3); }
    if (!Lk.sleeve) { g.strokeStyle = Lk.skin; g.lineWidth = 7; g.beginPath(); g.moveTo(shX - 2, shY + 3); g.lineTo(shX + 3, shY - 1); g.stroke(); }
    if (fit === 'poncho') { g.save(); g.translate(shX, shY); g.rotate(o.lean); g.fillStyle = '#c0392b'; g.beginPath(); g.moveTo(-16, -2); g.lineTo(16, -2); g.lineTo(22, 30); g.lineTo(-22, 30); g.closePath(); g.fill(); g.fillStyle = '#f4c430'; g.fillRect(-21, 12, 42, 4); g.fillStyle = '#2e86c1'; g.fillRect(-22, 20, 44, 3); g.fillStyle = '#27ae60'; g.fillRect(-20, 6, 40, 2); g.restore(); }
    // front leg
    var fl = seg(g, hipX + 2, hipY, o.fl[0], 30, o.fl[1], 30, 13, 11, legC, Lk.skirt ? Lk.skin : shinC);
    shoe(g, fl[2], fl[3], o.fl[1], Lk.shoes);
    // neck + head
    g.strokeStyle = Lk.skin; g.lineWidth = 8; g.beginPath(); g.moveTo(shX, shY); g.lineTo(hdX - Math.sin(o.lean) * 6, hdY + Math.cos(o.lean) * 6); g.stroke();
    g.fillStyle = Lk.skin; g.beginPath(); g.arc(hdX, hdY, 12.5, 0, TAU); g.fill();
    g.fillStyle = mixh(Lk.skin, '#7a4a2a', 0.25); g.beginPath(); g.arc(hdX + 11.5, hdY + 1.5, 3, 0, TAU); g.fill();
    g.fillStyle = '#2a1d14'; g.beginPath(); g.arc(hdX + 6.5, hdY - 2, 1.8, 0, TAU); g.fill();
    if (m === 'caught' || m === 'stumble') { g.strokeStyle = '#2a1d14'; g.lineWidth = 1.6; g.beginPath(); g.arc(hdX + 7, hdY + 6, 2.6, 0, TAU); g.stroke(); }
    // hair on top
    hairTop(g, hdX, hdY, Lk);
    if (fit === 'lentes' || Lk.glasses) { g.fillStyle = '#16181c'; g.fillRect(hdX + 3, hdY - 5, 10, 5); g.fillRect(hdX - 2, hdY - 4, 6, 2); }
    if (fit === 'chullo') chullo(g, hdX, hdY, tt);
    else if (fit === 'gorra') { g.fillStyle = '#e9c373'; g.beginPath(); g.arc(hdX, hdY - 3, 13, Math.PI, TAU); g.fill(); g.fillRect(hdX, hdY - 5, 21, 4.5); g.fillStyle = '#14170c'; g.font = 'bold 7px Inter, sans-serif'; g.fillText('SF', hdX - 4, hdY - 7); }
    else if (Lk.hat === 'bowler') { g.fillStyle = '#3b2f26'; g.beginPath(); g.ellipse(hdX, hdY - 10, 15, 3.5, 0, 0, TAU); g.fill(); g.beginPath(); g.arc(hdX, hdY - 12, 8.5, Math.PI, TAU); g.fill(); g.fillStyle = '#c0392b'; g.fillRect(hdX - 8.5, hdY - 13.5, 17, 2.5); }
    // front arm
    var fa = seg(g, shX + 2, shY + 4, o.fa[0], 21, o.fa[1], 20, 9, 8, armC, Lk.skin);
    g.fillStyle = Lk.skin; g.beginPath(); g.arc(fa[2], fa[3], 4.6, 0, TAU); g.fill();
    return { fa: fa, ba: ba, hd: [hdX, hdY] };
  }
  function shoe(g, x, y, a, col) { g.save(); g.translate(x, y); g.rotate(-a + 0.0); g.fillStyle = col; g.beginPath(); g.ellipse(4, 2, 9, 4.6, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(-4, 4.5, 16, 2); g.restore(); }
  function hairLong(g, x, y, tt, Lk, m) {
    var wv = Math.sin(tt * 10) * 3, back = m === 'slide' ? 4 : 0;
    g.fillStyle = Lk.hairS; g.beginPath(); g.moveTo(x - 4, y - 12); g.quadraticCurveTo(x - 22, y - 6, x - 26 + wv, y + 18 + back); g.quadraticCurveTo(x - 18, y + 22, x - 6, y + 10); g.closePath(); g.fill();
    g.fillStyle = Lk.hair; g.beginPath(); g.moveTo(x + 2, y - 13); g.quadraticCurveTo(x - 18, y - 12, x - 22 + wv * 0.7, y + 14 + back); g.quadraticCurveTo(x - 12, y + 16, x - 4, y + 6); g.closePath(); g.fill();
  }
  function hairTop(g, x, y, Lk) {
    g.fillStyle = Lk.hair;
    if (Lk.style === 'long') { g.beginPath(); g.arc(x - 1, y - 3, 13, Math.PI * 0.95, Math.PI * 2.08); g.quadraticCurveTo(x + 6, y - 6, x - 2, y - 2); g.closePath(); g.fill(); g.beginPath(); g.moveTo(x + 9, y - 10); g.quadraticCurveTo(x + 14, y - 4, x + 11, y + 2); g.lineTo(x + 8, y - 6); g.fill(); }
    else if (Lk.style === 'short') { g.beginPath(); g.arc(x, y - 3, 13, Math.PI * 1.02, Math.PI * 1.98); g.quadraticCurveTo(x + 4, y - 9, x - 12, y - 1); g.closePath(); g.fill(); }
    else if (Lk.style === 'pony' || Lk.style === 'braids') { g.beginPath(); g.arc(x, y - 2, 13.2, Math.PI * 0.95, Math.PI * 2.02); g.quadraticCurveTo(x + 2, y - 8, x - 12, y + 2); g.closePath(); g.fill(); }
    else if (Lk.style === 'hood') { g.beginPath(); g.arc(x, y - 3, 13, Math.PI * 1.05, Math.PI * 1.95); g.closePath(); g.fill(); }
  }
  function chullo(g, x, y, tt) {
    g.fillStyle = '#c0392b'; g.beginPath(); g.arc(x, y - 4, 14, Math.PI, TAU); g.lineTo(x + 14, y - 1); g.lineTo(x - 14, y - 1); g.closePath(); g.fill();
    g.fillStyle = '#f4c430'; g.fillRect(x - 14, y - 8, 28, 3); g.fillStyle = '#2e86c1'; g.fillRect(x - 13, y - 13, 26, 2.5); g.fillStyle = '#ffffff'; for (var i = -10; i <= 10; i += 5) g.fillRect(x + i, y - 5, 2, 2);
    g.fillStyle = '#c0392b'; g.beginPath(); g.moveTo(x - 12, y - 2); g.lineTo(x - 9, y + 12); g.lineTo(x - 4, y - 2); g.fill();
    g.strokeStyle = '#f4c430'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 9, y + 12); g.lineTo(x - 10 + Math.sin(tt * 9) * 2, y + 20); g.stroke();
    g.fillStyle = '#f4c430'; g.beginPath(); g.arc(x + 1, y - 19, 4, 0, TAU); g.fill();
  }
  var CHASER = { skin: '#e3b48e', hair: '#2a2420', hairS: '#000000', style: 'short', top: '#2c3036', sleeve: 1, pants: '#24272c', shorts: 0, shoes: '#111111', glasses: 1 };
  var CHASER2 = { skin: '#c99872', hair: '#5c5c5c', hairS: '#333333', style: 'short', top: '#3a3530', sleeve: 1, pants: '#2e2a26', shorts: 0, shoes: '#1a1310', glasses: 1 };
  function drawChaser(g, Lk, p, tt, big) {
    var r = drawRunner(g, Lk, 'run', p, tt, null);
    var sh = r.hd; g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.beginPath(); g.moveTo(sh[0] - 6, sh[1] + 22); g.lineTo(sh[0] - 2, sh[1] + 28); g.stroke();
    g.strokeStyle = '#b3321b'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(sh[0] - 3, sh[1] + 24); g.lineTo(sh[0] - 7, sh[1] + 44); g.stroke();
    var b = r.ba; g.save(); g.translate(b[2], b[3]); g.fillStyle = '#5b3a1e'; g.fillRect(-14, 2, 30, 22); g.fillStyle = '#3e2712'; g.fillRect(-4, -2, 10, 5); g.fillStyle = '#7bb661'; g.fillRect(-12, 0, 8, 4); g.fillRect(4, -1, 9, 4); g.fillStyle = '#c9a13c'; g.fillRect(-2, 11, 6, 4); g.restore();
  }
  function drawAlpaca(g, tt, col, walk) {
    var c = col || '#efe3c8', d = mixh(c, '#6b5339', 0.3), ph = tt * (walk ? 9 : 0);
    for (var i = 0; i < 4; i++) { var lx = -22 + i * 15, sw = Math.sin(ph + i * 1.7) * (walk ? 8 : 0); g.strokeStyle = i % 2 ? d : c; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(lx, -44); g.lineTo(lx + sw, -6); g.stroke(); g.fillStyle = '#3a2c20'; g.beginPath(); g.arc(lx + sw, -4, 3.4, 0, TAU); g.fill(); }
    g.fillStyle = c; var puffs = [[-26, -58, 14], [-12, -64, 16], [6, -62, 16], [20, -56, 13], [-18, -48, 12], [2, -48, 14], [16, -46, 11]];
    puffs.forEach(function (q) { g.beginPath(); g.arc(q[0], q[1], q[2], 0, TAU); g.fill(); });
    g.beginPath(); g.arc(-34, -62, 6, 0, TAU); g.fill();
    g.save(); g.translate(22, -66); g.rotate(-0.12 + Math.sin(tt * 3) * 0.04); g.fillStyle = c; g.beginPath(); g.roundRect ? g.roundRect(-7, -48, 16, 52, 8) : g.rect(-7, -48, 16, 52); g.fill();
    g.beginPath(); g.ellipse(4, -52, 12, 10, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(14, -49, 7, 6, 0, 0, TAU); g.fill();
    g.fillStyle = d; g.beginPath(); g.moveTo(-2, -60); g.lineTo(0, -72); g.lineTo(4, -60); g.fill(); g.beginPath(); g.moveTo(5, -61); g.lineTo(8, -72); g.lineTo(10, -60); g.fill();
    g.fillStyle = '#2a1d14'; g.beginPath(); g.arc(8, -54, 2, 0, TAU); g.fill(); g.beginPath(); g.arc(19, -48, 1.3, 0, TAU); g.fill();
    g.fillStyle = '#e27b8c'; g.beginPath(); g.arc(-5, -40, 2.5, 0, TAU); g.fill(); g.fillStyle = '#5aa64b'; g.beginPath(); g.arc(-1, -40, 2.5, 0, TAU); g.fill(); g.fillStyle = '#f4c430'; g.beginPath(); g.arc(3, -40, 2.5, 0, TAU); g.fill();
    g.restore();
  }
  function drawMoto(g, tt) {
    var bob = Math.sin(tt * 30) * 0.8;
    g.save(); g.translate(0, bob);
    wheel(g, -84, -15, 15, tt); wheel(g, 66, -15, 15, tt);
    g.fillStyle = '#c0392b'; g.beginPath(); g.moveTo(-118, -26); g.lineTo(-118, -92); g.quadraticCurveTo(-118, -112, -96, -114); g.lineTo(-28, -114); g.quadraticCurveTo(-14, -112, -12, -96); g.lineTo(-10, -28); g.closePath(); g.fill();
    g.fillStyle = '#f4c430'; g.fillRect(-118, -60, 108, 9); g.fillStyle = '#1e5f8f'; g.fillRect(-118, -50, 108, 4);
    g.fillStyle = 'rgba(200,230,255,.55)'; g.fillRect(-104, -104, 34, 30); g.fillRect(-64, -104, 40, 30);
    g.fillStyle = '#2c2f33'; g.fillRect(-112, -122, 104, 10);
    g.fillStyle = '#34495e'; g.beginPath(); g.moveTo(-12, -30); g.lineTo(40, -30); g.lineTo(58, -40); g.lineTo(20, -52); g.lineTo(-12, -50); g.closePath(); g.fill();
    g.fillStyle = '#c0392b'; g.beginPath(); g.ellipse(26, -52, 20, 9, -0.12, 0, TAU); g.fill();
    g.strokeStyle = '#2c2f33'; g.lineWidth = 5; g.beginPath(); g.moveTo(66, -15); g.lineTo(50, -70); g.lineTo(38, -78); g.stroke();
    g.fillStyle = '#f7e08a'; g.beginPath(); g.arc(56, -62, 5, 0, TAU); g.fill();
    g.restore();
  }
  function wheel(g, x, y, r, tt) { g.fillStyle = '#1d1f22'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = '#9aa0a6'; g.beginPath(); g.arc(x, y, r * 0.45, 0, TAU); g.fill(); g.strokeStyle = '#5f656b'; g.lineWidth = 2; var a = tt * 18; g.beginPath(); g.moveTo(x + Math.cos(a) * r * 0.42, y + Math.sin(a) * r * 0.42); g.lineTo(x - Math.cos(a) * r * 0.42, y - Math.sin(a) * r * 0.42); g.stroke(); }

  /* ================= icons ================= */
  function icon(g, kind, s) {
    g.save(); g.scale(s, s); g.lineCap = 'round'; g.lineJoin = 'round';
    if (kind === 'mic') { g.fillStyle = '#d5d9de'; g.beginPath(); g.roundRect ? g.roundRect(-6, -14, 12, 18, 6) : g.rect(-6, -14, 12, 18); g.fill(); g.fillStyle = '#5f656b'; for (var i = -11; i < 2; i += 3.4) g.fillRect(-5, i, 10, 1.4); g.strokeStyle = '#d5d9de'; g.lineWidth = 2.4; g.beginPath(); g.arc(0, -2, 10, 0.2, Math.PI - 0.2); g.stroke(); g.beginPath(); g.moveTo(0, 8); g.lineTo(0, 14); g.moveTo(-6, 14); g.lineTo(6, 14); g.stroke(); }
    else if (kind === 'mega') { g.fillStyle = '#c0392b'; g.beginPath(); g.moveTo(-12, -5); g.lineTo(8, -14); g.lineTo(8, 14); g.lineTo(-12, 5); g.closePath(); g.fill(); g.fillStyle = '#2c3036'; g.fillRect(-16, -5, 5, 10); g.strokeStyle = '#f4c430'; g.lineWidth = 2.4; g.beginPath(); g.arc(9, 0, 7, -0.8, 0.8); g.stroke(); g.beginPath(); g.arc(9, 0, 12, -0.7, 0.7); g.stroke(); }
    else if (kind === 'moto') { g.fillStyle = '#c0392b'; g.beginPath(); g.moveTo(-15, 6); g.lineTo(-15, -9); g.quadraticCurveTo(-15, -13, -10, -13); g.lineTo(-1, -13); g.lineTo(1, 6); g.closePath(); g.fill(); g.fillStyle = '#f4c430'; g.fillRect(-15, -3, 16, 2.5); g.fillStyle = '#34495e'; g.beginPath(); g.moveTo(1, 4); g.lineTo(11, 4); g.lineTo(8, -4); g.lineTo(1, -3); g.fill(); g.fillStyle = '#1d1f22'; g.beginPath(); g.arc(-10, 8, 4, 0, TAU); g.arc(11, 8, 4, 0, TAU); g.fill(); }
    else if (kind === 'alpaca') { g.fillStyle = '#efe3c8'; g.beginPath(); g.ellipse(0, 2, 8, 12, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(3, -9, 9, 7, 0, 0, TAU); g.fill(); g.fillStyle = '#a8865e'; g.beginPath(); g.moveTo(-3, -14); g.lineTo(-2, -21); g.lineTo(1, -14); g.fill(); g.beginPath(); g.moveTo(3, -15); g.lineTo(5, -22); g.lineTo(7, -14); g.fill(); g.fillStyle = '#2a1d14'; g.beginPath(); g.arc(5, -10, 1.6, 0, TAU); g.fill(); }
    else if (kind === 'shoes') { g.fillStyle = '#e9c373'; g.beginPath(); g.moveTo(-14, 6); g.lineTo(-12, -6); g.lineTo(-2, -6); g.quadraticCurveTo(2, 0, 14, 2); g.lineTo(14, 6); g.closePath(); g.fill(); g.fillStyle = '#f8f1df'; g.fillRect(-14, 6, 28, 4); g.strokeStyle = '#14170c'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-8, -3); g.lineTo(-3, -1); g.moveTo(-8, 1); g.lineTo(-2, 2); g.stroke(); }
    g.restore();
  }
  function docShape(g, s, rot) { g.save(); g.rotate(rot); g.scale(s, s); g.fillStyle = '#fbf6ea'; g.beginPath(); g.moveTo(-10, -13); g.lineTo(5, -13); g.lineTo(10, -8); g.lineTo(10, 13); g.lineTo(-10, 13); g.closePath(); g.fill(); g.fillStyle = '#ddd0b0'; g.beginPath(); g.moveTo(5, -13); g.lineTo(5, -8); g.lineTo(10, -8); g.fill(); g.strokeStyle = '#9a8a66'; g.lineWidth = 1.4; for (var i = -5; i <= 7; i += 4) { g.beginPath(); g.moveTo(-6, i); g.lineTo(6, i); g.stroke(); } g.restore(); }
  function folderShape(g, s) { g.save(); g.scale(s, s); g.fillStyle = '#d9a94e'; g.beginPath(); g.moveTo(-17, -11); g.lineTo(-6, -11); g.lineTo(-3, -15); g.lineTo(8, -15); g.lineTo(8, -11); g.lineTo(17, -11); g.lineTo(17, 13); g.lineTo(-17, 13); g.closePath(); g.fill(); g.fillStyle = '#e8bd62'; g.fillRect(-17, -6, 34, 19); g.strokeStyle = '#b3321b'; g.lineWidth = 2; g.strokeRect(-9, -1, 18, 9); g.fillStyle = '#b3321b'; g.font = 'bold 7px Inter, sans-serif'; g.textAlign = 'center'; g.fillText('EV', 0, 6.4); g.restore(); }

  /* ================= state ================= */
  var state = 'menu', R = null, curBiome = 0, prevBiome = 0, blendU = 1;
  var P = { x: 0, y: 0, vy: 0, ride: 0, ground: true, jumps: 0, slide: 0, slideHeld: false, slideQ: false, jumpBuf: 0, stumble: 0, inv: 0, phase: 0, holdJ: false, look: CHARS.cody.look, caughtT: 0, jumpT: 0, cutQ: false, sqT: 0, sqK: 0 };
  var obs = [], items = [], parts = [], floats = [], genX = 0, camX = 0, lastCam = 0, tod = 0.14, shake = 0, slowmo = 0, clock = 0, hitStop = 0, flash = 0, flashCol = '255,255,255', lines = [], rvT = 0;
  var scroll = [0, 0, 0], gscroll = 0, clouds = null, chase = { off: 420, p: 0 }, border = null, stars = [];
  for (var si = 0; si < 90; si++) stars.push([Math.random(), Math.random(), Math.random() * 1.4 + 0.4, Math.random() * TAU]);

  function lookFor() { return (CHARS[save.char] || CHARS.cody).look; }
  function biomeAt(m) { return Math.floor(Math.max(0, m) / BIOME_M) % NB; }

  /* ================= run ================= */
  function newRun() {
    R = { dist: 0, x0: 0, speed: SPEED0, time: 0, docs: 0, ev: 0, pubs: 0, score: 0, heat: 0, heatT: 0, biome: 0, cleanFrom: 0, combo: 0, comboT: 0,
      st: { dist: 0, docs: 0, pub: 0, alp: 0, slide: 0, power: 0, clean: 0, biome: 0, moto: 0, mega: 0, combo: 0, close: 0 }, pw: { mic: 0, mega: 0, moto: 0, alpaca: 0 }, pwMax: { mic: 1, mega: 1, moto: 1, alpaca: 1 },
      megaT: 0, mult: save.level, evNeed: save.char === 'rosa' ? 4 : 5, nextPw: 380, nextEv: 120, done: {}, hits: 0, lastBanner: 0, over: false, hintT: save.hints < 3 ? 9 : 0, pubNext: 0, bannerQ: null, intro: save.runs < 2 ? ['line', 'crate', 'wave', 'banner', 'line', 'alpaca'] : ['line'],
      fever: 0, revived: false, recBest: save.best, recX: save.best >= 40 ? save.best * UNIT_M : 0, recHit: false, nextMile: 250, lastClose: -9 };
    R.seed = NET.mode ? NET.seed : 1 + Math.floor(Math.random() * 2147483645); grnd = mulberry(R.seed);
    if (NET.mode) R.intro = [];
    R.rec = { lx: 0, xs: [], ys: [], ms: [] }; R.recT = 0;
    if (NET.mode === 'ghost' && NET.ghost) { R.recX = NET.ghost.d * UNIT_M; R.recBest = NET.ghost.d; R.flagName = NET.ghost.name; }
    P.x = 0; P.y = 0; P.vy = 0; P.ground = true; P.jumps = 0; P.slide = 0; P.slideQ = false; P.jumpBuf = 0; P.stumble = 0; P.inv = 0; P.look = lookFor(); P.caughtT = 0; P.ride = 0; P.jumpT = 0; P.cutQ = false; P.sqT = 0;
    obs = []; items = []; floats = []; lines = []; hitStop = 0; flash = 0; genX = 900; camX = P.x - viewW * PX; lastCam = camX; chase.off = 150; border = null;
    curBiome = 0; prevBiome = 0; blendU = 1;
    if (save.char === 'lucha') givePower('alpaca', true);
    ensureMissions();
  }
  function speedFor(m) { return SPEED0 + (SPEEDMAX - SPEED0) * (1 - Math.exp(-m / 1700)); }

  /* ---------- generator ---------- */
  function addObs(type, x, extra) {
    var b = biomeAt(x / UNIT_M), o = { type: type, x: x, b: b, dead: false, hit: false, vx: 0, t: rnd() * 10, seed: rnd(), passed: false, fly: null };
    if (type === 'crate') { o.w = rr(70, 96); o.h = rr(58, 84); }
    else if (type === 'wall') { o.w = rr(60, 80); o.h = rr(108, 134); }
    else if (type === 'cart') { o.w = rr(140, 170); o.h = rr(50, 60); }
    else if (type === 'banner') { o.w = rr(110, 145); o.h = 330; o.y0 = 94; }
    else if (type === 'alpaca') { o.w = 84; o.h = 96; o.vx = -rr(30, 70); o.col = pick(['#efe3c8', '#f7f3ea', '#b88a5c', '#8c6a4c', '#d9c8a6']); }
    if (extra) for (var k in extra) o[k] = extra[k];
    obs.push(o); return o;
  }
  function addDoc(x, y) { items.push({ k: 'doc', x: x, y: y, t: rnd() * 6, taken: false, vx: 0, vy: 0 }); }
  function arc(cx, n, apexH, sp) {
    var air = 2 * JUMP_V / G_ACC, take = cx - sp * air / 2;
    for (var i = 0; i < n; i++) { var tt = (i + 0.5) / n * air, x = take + sp * tt, y = -(JUMP_V * tt - G_ACC * tt * tt / 2); addDoc(x, y * (apexH / (JUMP_V * JUMP_V / (2 * G_ACC))) - 52); }
  }
  function line(x, n, y) { for (var i = 0; i < n; i++) addDoc(x + i * 48, y); return x + n * 48; }
  function pattern() {
    var dm = genX / UNIT_M, sp = speedFor(dm), d = clamp(dm / 3200, 0, 1), x = genX, end = x;
    var nbM = (Math.floor(dm / BIOME_M) + 1) * BIOME_M;
    if (biomeAt(dm) === 2 && biomeAt(nbM) === 3 && (!border || border.x !== nbM * UNIT_M) && nbM * UNIT_M - x < 2200) border = { x: nbM * UNIT_M };
    if (border && x > border.x - 760 && x < border.x + 700) { end = line(x, 8, -60); genX = end + 200; return; }
    if (dm > R.nextPw) { R.nextPw = dm + rr(380, 560); var kinds = ['mic', 'mega', 'moto', 'alpaca']; items.push({ k: 'pw', kind: pick(kinds), x: x + 60, y: -150, t: 0, taken: false }); end = line(x + 160, 4, -60); genX = end + rr(320, 460); return; }
    var w = [['line', 1.8], ['crate', 3], ['wall', 1.4 + d], ['banner', 1.5 + d * 0.6], ['alpaca', 1.3], ['cart', 1.1], ['double', 0.7 + d * 1.6], ['combo', 0.4 + d * 1.5], ['wave', 1.1], ['rhythm', 0.15 + d * 1.3]];
    var tot = 0; w.forEach(function (a) { tot += a[1]; }); var q = rnd() * tot, kind = 'line';
    for (var i = 0; i < w.length; i++) { q -= w[i][1]; if (q <= 0) { kind = w[i][0]; break; } }
    if (R.intro && R.intro.length) kind = R.intro.shift();
    var evHere = dm > R.nextEv;
    if (kind === 'line') { end = line(x, ri(6, 9), -48); }
    else if (kind === 'wave') { for (var j = 0; j < 9; j++) addDoc(x + j * 46, -60 - Math.sin(j / 8 * Math.PI) * 120); end = x + 9 * 46; }
    else if (kind === 'crate') { var o = addObs('crate', x + 80); arc(o.x + o.w / 2, 6, 230, sp); end = o.x + o.w; if (evHere) placeEv(o.x + o.w / 2, -300); }
    else if (kind === 'wall') { var o2 = addObs('wall', x + 80); arc(o2.x + o2.w / 2, 7, 270, sp); end = o2.x + o2.w; if (evHere) placeEv(o2.x + o2.w / 2, -330); }
    else if (kind === 'cart') { var o3 = addObs('cart', x + 80); arc(o3.x + o3.w / 2, 7, 220, sp); end = o3.x + o3.w; }
    else if (kind === 'banner') { var o4 = addObs('banner', x + 80); for (var k2 = 0; k2 < 5; k2++) addDoc(o4.x - 40 + k2 * 44, -30); end = o4.x + o4.w; if (evHere) placeEv(o4.x + o4.w / 2, -34); }
    else if (kind === 'alpaca') { var o5 = addObs('alpaca', x + 140); arc(o5.x + o5.w / 2 - 40, 6, 240, sp); end = o5.x + o5.w; }
    else if (kind === 'double') { var gap = sp * 0.95 + 90; var a1 = addObs('crate', x + 80); var a2 = addObs(rnd() < 0.5 ? 'crate' : 'wall', a1.x + a1.w + gap); arc(a1.x + a1.w / 2, 5, 220, sp); arc(a2.x + a2.w / 2, 5, 240, sp); end = a2.x + a2.w; if (evHere) placeEv(a2.x + a2.w / 2, -320); }
    else if (kind === 'combo') { var c1 = addObs('crate', x + 80), gap2 = sp * 1.0 + 110, c2 = addObs('banner', c1.x + c1.w + gap2); arc(c1.x + c1.w / 2, 5, 220, sp); for (var k3 = 0; k3 < 4; k3++) addDoc(c2.x - 20 + k3 * 44, -30); end = c2.x + c2.w; }
    else if (kind === 'rhythm') { var q1 = addObs('crate', x + 80), q2 = addObs('banner', q1.x + q1.w + sp * 0.92 + 110), q3 = addObs(rnd() < 0.5 ? 'crate' : 'cart', q2.x + q2.w + sp * 0.85 + 130); arc(q1.x + q1.w / 2, 5, 220, sp); for (var k4 = 0; k4 < 4; k4++) addDoc(q2.x - 20 + k4 * 44, -30); arc(q3.x + q3.w / 2, 5, 220, sp); end = q3.x + q3.w; }
    var minGap = Math.max(380, sp * 0.74) - d * 60;
    genX = end + rr(minGap, minGap * (1.55 - d * 0.25));
    if (evHere && kind !== 'crate' && kind !== 'wall' && kind !== 'banner' && kind !== 'double') { placeEv(genX - minGap * 0.5, -150); }
  }
  function placeEv(x, y) { items.push({ k: 'ev', x: x, y: y, t: 0, taken: false }); R.nextEv = x / UNIT_M + rr(110, 170); }
  function genAhead() { var keep = rnd; rnd = grnd; try { var guard = 0; while (genX < camX + viewW + 900 && guard++ < 40) pattern(); } finally { rnd = keep; } }

  /* ---------- input ---------- */
  function pressJump() {
    if (state !== 'play') return;
    if (P.ride > 0) return;
    P.holdJ = true; R.usedJ = (R.usedJ || 0) + 1;
    if (P.slide > 0) { P.slide = 0; }
    if (P.ground) { doJump(JUMP_V); P.jumps = 1; }
    else if (save.shoes && P.jumps < 2) { doJump(DJUMP_V); P.jumps = 2; burst(P.x, -10, '#f8e9c9', 8); }
    else P.jumpBuf = 0.16;
  }
  /* a quick tap still clears the tallest wall: the jump can only be cut after MINJ seconds */
  function doJump(v) { P.vy = -v; P.ground = false; P.slideQ = false; P.jumpT = 0; P.cutQ = !P.holdJ; P.sqT = 0.14; P.sqK = 1; SFX.jump(); }
  function releaseJump() { P.holdJ = false; if (P.ground) return; if (P.jumpT < MINJ) { P.cutQ = true; return; } if (P.vy < -CUT_V) P.vy = -CUT_V; }
  function pressSlide() {
    if (state !== 'play' || P.ride > 0) return;
    R.usedS = (R.usedS || 0) + 1;
    if (!P.ground) { P.vy = Math.max(P.vy, FALL_V); P.slideQ = true; return; }
    if (P.slide <= 0) { R.st.slide++; burst(P.x + 20, -6, '#d9ccab', 6); }
    P.slide = 0.62; P.slideHeld = true;
  }
  function releaseSlide() { P.slideHeld = false; }

  /* ---------- power-ups ---------- */
  function givePower(k, silent) {
    var lvl = save.up[k] || 0, dur = POW[k](lvl); if (k === 'mic' && save.char === 'mateo') dur *= 2;
    R.pw[k] = dur; R.pwMax[k] = dur;
    if (!silent) { R.st.power++; if (k === 'moto') { R.st.moto++; P.slide = 0; P.jumps = 0; P.slideQ = false; } SFX.pw(); toast(t('newPower', { p: t(k) })); }
    buildPw();
  }

  /* ---------- update ---------- */
  function hitbox() {
    if (P.ride > 0) return [P.x - 110, P.y - 120, P.x + 80, P.y];
    if (P.slide > 0) return [P.x - 26, P.y - 54, P.x + 42, P.y];
    return [P.x - 17, P.y - 112, P.x + 19, P.y];
  }
  function obsBox(o) {
    if (o.type === 'banner') return [o.x + 6, -o.h, o.x + o.w - 6, -o.y0];
    if (o.type === 'alpaca') return [o.x - 30, -o.h + 6, o.x + 34, 0];
    var m = 6; return [o.x + m, -o.h + 4, o.x + o.w - m, 0];
  }
  function overlap(a, b) { return a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1]; }

  function stepRun(dt) {
    var r = R; if (!r || (state !== 'play' && state !== 'caught')) return;
    if (state === 'caught') {
      P.caughtT += dt; r.speed *= Math.pow(0.04, dt); P.x += r.speed * dt; chase.off = lerp(chase.off, 26, 1 - Math.exp(-dt * 5)); chase.p += dt * 16;
      if (!P.ground) { P.vy += G_ACC * dt; P.y += P.vy * dt; if (P.y >= 0) { P.y = 0; P.ground = true; } }
      if (P.caughtT > 1.15) { if (canRevive()) offerRevive(); else endRun(); }
      return;
    }
    r.time += dt;
    if (r.rec) { r.recT += dt; if (r.recT >= 0.1) { r.recT -= 0.1; var gdx = Math.round(P.x - r.rec.lx); r.rec.lx += gdx; r.rec.xs.push(gdx); r.rec.ys.push(Math.round(P.y)); r.rec.ms.push(modeCode()); if (r.rec.xs.length > 6500) r.rec = null; } }
    var base = speedFor(r.dist), mul = 1;
    if (P.stumble > 0) { mul *= 0.55 + 0.45 * (1 - P.stumble / 0.5); P.stumble -= dt; }
    if (P.ride > 0) mul *= 1.45;
    if (r.fever > 0) mul *= 1.2;
    r.speed = base * mul;
    P.x += r.speed * dt; r.dist = P.x / UNIT_M; r.st.dist = r.dist;
    r.score += r.speed * dt / UNIT_M * curMult();
    if (r.combo >= 25 && state === 'play' && !RM && Math.random() < dt * 34) parts.push({ x: P.x - 16 + rr(-6, 6), y: P.y - rr(20, 100), vx: -rr(60, 160), vy: -rr(10, 60), life: 0.45, max: 0.45, col: r.combo >= 50 ? '#ffd76a' : '#f4c430', s: 1, r: 0, k: 'spark' });
    P.phase += r.speed / 190 * TAU * dt * (P.ride > 0 ? 0 : 1);
    if (P.inv > 0) P.inv -= dt;
    // biome
    var b = biomeAt(r.dist);
    if (b !== r.biome) { prevBiome = r.biome; r.biome = b; curBiome = b; blendU = 0; r.st.biome = Math.max(r.st.biome, Math.min(4, Math.floor(r.dist / BIOME_M))); if (b === 3 && border) { showBanner(-1); r.bannerQ = { b: 3, t: 2.7 }; } else showBanner(b); }
    if (r.bannerQ) { r.bannerQ.t -= dt; if (r.bannerQ.t <= 0) { showBanner(r.bannerQ.b); r.bannerQ = null; } }
    if (r.dist % BIOME_M > BIOME_M - 150) { var nx = biomeAt(r.dist + 160); if (!cache[nx]) layers(nx); }
    if (blendU < 1) blendU = Math.min(1, blendU + dt / 2.2);
    // physics
    if (P.ride > 0) { P.ride -= dt; r.pw.moto = P.ride; if (P.ride <= 0) { P.inv = 1.2; burst(P.x - 40, -40, '#c0392b', 14); buildPw(); } }
    if (P.sqT > 0) P.sqT -= dt;
    if (!P.ground) {
      P.jumpT += dt; if (P.cutQ && P.jumpT >= MINJ) { P.cutQ = false; if (P.vy < -CUT_V) P.vy = -CUT_V; }
      P.vy += G_ACC * dt; P.y += P.vy * dt;
      if (P.y >= 0) { var hard = P.vy > 1500; P.y = 0; P.vy = 0; P.ground = true; P.jumps = 0; P.sqT = 0.12; P.sqK = hard ? 3 : 2; burst(P.x, -4, '#d9ccab', hard ? 9 : 5); if (P.jumpBuf > 0) { doJump(JUMP_V); P.jumps = 1; } else if (P.slideQ) { P.slideQ = false; P.slide = 0.62; r.st.slide++; } }
    }
    if (P.jumpBuf > 0) P.jumpBuf -= dt;
    if (P.slide > 0) { P.slide -= dt; if (P.slideHeld && P.slide < 0.1 && P.slide > 0) P.slide = Math.min(P.slide + dt, 0.1); }
    // power timers
    ['mic', 'mega', 'alpaca'].forEach(function (k) { if (r.pw[k] > 0) { r.pw[k] -= dt; if (r.pw[k] <= 0) { r.pw[k] = 0; buildPw(); } } });
    if (r.pw.mega > 0) { r.megaT -= dt; if (r.megaT <= 0) { r.megaT = 0.5; megaWave(); } }
    if (r.fever > 0) { r.fever -= dt; if (r.fever <= 0) { r.fever = 0; P.inv = Math.max(P.inv, 0.9); $('#h-fever').classList.remove('on'); } }
    // generator + cleanup
    camX = P.x - viewW * PX;
    genAhead();
    // obstacles
    var hb = hitbox();
    for (var i = 0; i < obs.length; i++) {
      var o = obs[i];
      if (o.fly) { o.fly.t += dt; o.fly.vy += 2400 * dt; o.fly.x += o.fly.vx * dt; o.fly.y += o.fly.vy * dt; o.fly.r += o.fly.vr * dt; continue; }
      if (o.type === 'alpaca') { o.x += o.vx * dt; o.t += dt; }
      if (o.dead) continue;
      var ob = obsBox(o);
      if (!o.hit && overlap(hb, ob)) {
        if (P.ride > 0 || r.fever > 0) { smash(o, 1); }
        else if (P.inv <= 0) { hitObs(o); }
      }
      if (!o.dead && ob[0] < hb[2] && ob[2] > hb[0]) {
        if (o.type === 'banner') { if (o.nm === undefined) o.nm = P.slide > 0 && P.inv <= 0 ? 0.62 - P.slide : 9; }
        else { var cl = ob[1] - hb[3]; if (o.minC === undefined || cl < o.minC) o.minC = cl; if (P.inv > 0) o.minC = -1; }
      }
      if (!o.passed && ob[2] < hb[0]) {
        o.passed = true; if (o.type === 'alpaca' && !o.hit) r.st.alp++;
        if (!o.hit && !o.dead && P.ride <= 0 && ((o.type === 'banner' && o.nm < 0.1) || (o.type !== 'banner' && o.minC >= 0 && o.minC < 26))) nearMiss();
      }
    }
    obs = obs.filter(function (o) { return o.x > camX - 600 && !(o.fly && o.fly.t > 2.5); });
    // items
    var magnet = r.pw.mic > 0 || r.fever > 0 ? 300 : 0, mx = P.x + 10, my = P.y - 60;
    for (var j = 0; j < items.length; j++) {
      var it = items[j]; if (it.taken) continue; it.t += dt;
      var dx = mx - it.x, dy = my - it.y, dist2 = dx * dx + dy * dy;
      if ((magnet && it.k === 'doc' && dist2 < magnet * magnet) || (P.ride > 0 && it.k === 'doc' && Math.abs(dx) < 140)) { var dd = Math.sqrt(dist2) || 1, sp2 = 900 + r.speed; it.x += dx / dd * sp2 * dt; it.y += dy / dd * sp2 * dt; }
      var rad = it.k === 'pw' ? 52 : it.k === 'ev' ? 44 : 36;
      if (it.x > hb[0] - rad && it.x < hb[2] + rad * 0.6 && it.y > hb[1] - rad && it.y < hb[3] + rad * 0.3) collect(it);
    }
    items = items.filter(function (it) { return !it.taken && it.x > camX - 200; });
    if (r.comboT > 0) { r.comboT -= dt; if (r.comboT <= 0) { r.combo = 0; comboUi(); } }
    // heat & chasers
    r.heatT += dt;
    if (r.heat > 0 && r.heatT > 6) { r.heat--; r.heatT = 0; }
    var target = [Math.min(420, viewW * PX - 26), 170, 40][r.heat]; chase.off = lerp(chase.off, target, 1 - Math.exp(-dt * 1.6)); chase.p += r.speed / 175 * TAU * dt;
    r.st.clean = Math.max(r.st.clean, r.dist - r.cleanFrom);
    if (r.recX && !r.recHit && P.x > r.recX) { r.recHit = true; newRecord(); }
    if (r.dist >= r.nextMile) { var mm = r.nextMile; r.nextMile += 250; mile(mm); }
    if (r.hintT > 0) r.hintT -= dt;
    if (r.pubNext > 0) { r.pubNext -= dt; if (r.pubNext <= 0) publish(); }
    checkMissions(false);
  }
  function stepMenu(dt) {
    var sp = 300; P.x += sp * dt; P.phase += sp / 150 * TAU * dt; P.y = 0; P.ground = true; P.slide = 0;
    camX = P.x - viewW * PX; chase.off = 600;
  }
  function stepParts(dt) {
    for (var i = 0; i < parts.length; i++) { var q = parts[i]; q.life -= dt; q.vy += (q.g || 0) * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.r += (q.vr || 0) * dt; }
    parts = parts.filter(function (q) { return q.life > 0; });
    for (var j = 0; j < floats.length; j++) floats[j].life -= dt;
    floats = floats.filter(function (q) { return q.life > 0; });
  }
  function burst(x, y, col, n) { if (RM) n = Math.ceil(n / 3); for (var i = 0; i < n; i++) parts.push({ x: x + rr(-8, 8), y: y + rr(-4, 4), vx: rr(-140, 60), vy: rr(-200, -40), g: 900, life: rr(0.3, 0.6), max: 0.6, col: col, s: rr(2, 4.5), r: 0, k: 'dot' }); }
  function confetti(x, y, n) { var cols = ['#d64933', '#ee8a2a', '#f4c430', '#5aa64b', '#3a86c8', '#7b4fb0', '#f8e9c9']; if (RM) n = Math.ceil(n / 3); for (var i = 0; i < n; i++) parts.push({ x: x + rr(-30, 30), y: y + rr(-20, 20), vx: rr(-260, 260), vy: rr(-620, -160), g: 1100, life: rr(0.8, 1.5), max: 1.5, col: pick(cols), s: rr(4, 8), r: rr(0, 6), vr: rr(-12, 12), k: 'conf' }); }
  function papers(x, y, n) { for (var i = 0; i < n; i++) parts.push({ x: x + rr(-20, 20), y: y + rr(-30, 10), vx: rr(-120, 220), vy: rr(-520, -200), g: 800, life: rr(0.9, 1.4), max: 1.4, col: '#fbf6ea', s: rr(0.6, 0.9), r: rr(0, 6), vr: rr(-8, 8), k: 'paper' }); }
  function floatText(x, y, s, col) { floats.push({ x: x, y: y, s: s, col: col || '#f8e9c9', life: 1.1, max: 1.1 }); }
  function comboUi(hide) {
    var el = $('#h-combo'); if (!el) return; var c = R && !hide ? R.combo : 0;
    if (c >= 5) { el.innerHTML = '<small>' + t('streakLbl') + '</small>' + c; el.classList.add('on'); el.classList.toggle('hot', c >= 25); if (el.animate && !RM) el.animate([{ transform: 'scale(1.32)' }, { transform: 'scale(1)' }], { duration: 170, easing: 'ease-out' }); }
    else { el.classList.remove('on'); el.classList.remove('hot'); }
  }
  var bumpT = 0;
  function bump(sel) { var now = performance.now(); if (RM || now - bumpT < 70) return; bumpT = now; var el = $(sel); if (el && el.parentNode && el.parentNode.animate) el.parentNode.animate([{ transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 150, easing: 'ease-out' }); }
  function mile(m) {
    SFX.mile(); var el = $('#h-dist');
    if (el && el.parentNode.animate && !RM) el.parentNode.animate([{ transform: 'scale(1.16)', color: '#f4c430' }, { transform: 'scale(1)', color: '#f8e9c9' }], { duration: 460, easing: 'ease-out' });
    if (m % 1000 === 0) floatText(P.x + 60, -270, fmt(m) + ' m', '#f4c430');
  }
  function newRecord() {
    var msg = R.flagName ? t('passGhost', { n: R.flagName }) : t('recNew');
    SFX.record(); buzz([20, 40, 20, 40, 30]); confetti(P.x + 160, -240, 30); flash = 0.3; flashCol = '255,236,170'; toast(msg);
    var el = $('#h-rec'); if (el) { el.textContent = msg; el.classList.add('new'); }
  }
  function nearMiss() {
    var r = R; if (r.time - r.lastClose < 1.1) return; r.lastClose = r.time;
    r.st.close++; r.score += 15 * curMult(); buzz(8); floatText(P.x + 30, -250, pick(t('close')), '#a8e6ff'); SFX.close();
    if (!RM) slowmo = Math.max(slowmo, 0.1);
    for (var i = 0; i < 6; i++) parts.push({ x: P.x - 10, y: P.y - 30 - i * 14, vx: -rr(520, 820), vy: 0, g: 0, life: 0.26, max: 0.26, col: 'rgba(210,244,255,.9)', s: rr(20, 40), r: 0, k: 'streak' });
  }
  function tier() { var c = R ? R.combo : 0; return c >= 50 ? 3 : c >= 25 ? 2 : c >= 10 ? 1 : 0; }
  function curMult() { return R ? R.mult + tier() : 1; }
  function buzz(p) { if (!save.sfx || !navigator.vibrate) return; try { navigator.vibrate(p); } catch (e) {} }
  function reviveCost() { return clamp(100 + Math.floor((R ? R.dist : 0) / 8), 100, 600); }
  function canRevive() { return !!R && !R.revived && !NET.mode && save.docs >= reviveCost(); }
  function offerRevive() { state = 'revive'; rvT = 5; rvUi.n = -1; $('#rv-cost').textContent = fmt(reviveCost()); $('#rv-have').textContent = fmt(save.docs); show('revive'); rvUi(); auVol(); }
  function rvUi() {
    var n = Math.max(0, Math.ceil(rvT)); if (n !== rvUi.n) { rvUi.n = n; $('#rv-n').textContent = n; }
    $('#rv-ring').style.strokeDashoffset = String((339.3 * (1 - clamp(rvT, 0, 5) / 5)).toFixed(1));
  }
  function doRevive() {
    if (state !== 'revive' || !R) return; var cost = reviveCost(); if (save.docs < cost) { endRun(); return; }
    save.docs -= cost; persist(); R.revived = true; hidePanels(); state = 'play'; last = 0; acc = 0;
    P.inv = 2.6; P.stumble = 0; P.y = 0; P.vy = 0; P.ground = true; P.slide = 0; P.caughtT = 0; P.jumpBuf = 0; P.slideQ = false;
    R.heat = 0; R.heatT = 0; chase.off = 440;
    for (var i = 0; i < obs.length; i++) { var o = obs[i]; if (!o.dead && o.x > P.x - 300 && o.x < P.x + 1100) smash(o, 1); }
    $('#hud').classList.add('on'); flash = 0.4; flashCol = '255,236,170'; SFX.pw(); floatText(P.x, -230, t('goOn'), '#f4c430'); updHud(); auVol();
  }

  function hitObs(o) {
    var r = R; o.hit = true; smash(o, 0);
    if (r.pw.alpaca > 0) { r.pw.alpaca = 0; buildPw(); P.inv = 1.1; flash = 0.25; flashCol = '255,255,255'; hitStop = RM ? 0 : 0.05; burst(P.x - 60, -60, '#efe3c8', 16); floatText(P.x - 40, -150, '¡Uy!', '#f8e9c9'); SFX.smash(); return; }
    P.stumble = 0.5; P.inv = 1.15; shake = RM ? 0 : 11; hitStop = RM ? 0 : 0.09; flash = 0.32; flashCol = '214,52,38'; SFX.hit(); buzz(32); r.hits++; r.cleanFrom = r.dist; r.combo = 0; r.comboT = 0; comboUi();
    r.heat++; r.heatT = 0;
    if (r.heat >= 2) { caught(); return; }
    floatText(P.x - 230, -170, t('stop'), '#ffffff');
  }
  function smash(o, byPower) {
    o.dead = true; o.fly = { x: 0, y: 0, vx: rr(260, 520), vy: -rr(500, 900), r: 0, vr: rr(-6, 6), t: 0 };
    if (byPower) { SFX.smash(); papers(o.x + o.w / 2, -o.h / 2, 5); if (R.pw.mega > 0 && byPower === 2) R.st.mega++; }
  }
  function megaWave() {
    SFX.wave(); parts.push({ x: P.x + 30, y: -70, vx: 900, vy: 0, life: 0.55, max: 0.55, col: '#f4c430', s: 1, r: 0, k: 'ring' });
    for (var i = 0; i < obs.length; i++) { var o = obs[i]; if (!o.dead && o.x > P.x && o.x < P.x + 560) smash(o, 2); }
  }
  function collect(it) {
    var r = R; it.taken = true;
    if (it.k === 'doc') {
      var val = r.fever > 0 ? 2 : 1;
      r.docs += val; r.st.docs = r.docs; r.combo++; r.comboT = 1.5; if (r.combo > r.st.combo) r.st.combo = r.combo; r.score += 5 * curMult() * val; SFX.doc(r.combo);
      parts.push({ x: it.x, y: it.y, vx: 0, vy: -60, life: 0.35, max: 0.35, col: val > 1 ? '#ffd76a' : '#fff7d6', s: 1, r: 0, k: 'spark' });
      comboUi(); bump('#h-docs');
      var sb = STREAK[r.combo]; if (sb) { r.docsBonus = (r.docsBonus || 0) + sb; floatText(P.x + 40, -235, t('streak', { n: r.combo }) + ' +' + sb, '#f4c430'); SFX.streak(); buzz(14); burst(P.x, -80, '#f4c430', 12); if (r.combo === 10 || r.combo === 25 || r.combo === 50) { var hm = $('#h-mult'); if (hm.animate && !RM) hm.animate([{ transform: 'scale(1.5)' }, { transform: 'scale(1)' }], { duration: 380, easing: 'cubic-bezier(.3,1.6,.5,1)' }); } }
    } else if (it.k === 'ev') {
      r.ev++; SFX.ev(); confetti(it.x, it.y, 10); floatText(it.x, it.y - 30, t('evidence') + ' ' + r.ev + '/' + r.evNeed, '#f4c430');
      if (r.ev >= r.evNeed) { r.pubNext = 0.35; }
      buildEv();
    } else if (it.k === 'pw') {
      confetti(it.x, it.y, 12);
      if (it.kind === 'moto') { P.ride = POW.moto(save.up.moto || 0); givePower('moto'); R.pwMax.moto = P.ride; R.pw.moto = P.ride; }
      else givePower(it.kind);
    }
  }
  function publish() {
    var r = R; r.ev = 0; r.pubs++; r.st.pub = r.pubs; var bonus = 25 * Math.max(1, Math.floor(r.mult / 2)); r.docsBonus = (r.docsBonus || 0) + bonus; r.score += 250 * r.mult;
    r.heat = 0; r.heatT = 0; SFX.pub(); confetti(P.x + 100, -220, 46); slowmo = 0.7;
    r.fever = FEVER; flash = 0.45; flashCol = '255,236,170'; shake = RM ? 0 : 6; $('#h-fever').classList.add('on'); updHud();
    setTimeout(function () { if (state === 'play' && R && R.fever > 0) toast(t('feverGo')); }, 700);
    var hs = t('heads'), un = [];
    for (var hi = 0; hi < hs.length; hi++) if (save.stories.indexOf(hi) < 0) un.push(hi);
    var idx = un.length ? pick(un) : ri(0, hs.length - 1);
    if (save.stories.indexOf(idx) < 0) { save.stories.push(idx); persist(); setTimeout(function () { if (state === 'play') toast(t('archive') + ' · ' + save.stories.length + ' / ' + hs.length); }, 2500); }
    $('#nw-h').textContent = hs[idx]; $('#nw-p').textContent = t('byline') + ' · +' + bonus;
    var dd = new Date(); $('#nw-date').textContent = dd.toLocaleDateString(lang === 'en' ? 'en-US' : 'es-PE', { day: 'numeric', month: 'short', year: 'numeric' });
    var n = $('#news'); n.classList.remove('on'); void n.offsetWidth; n.classList.add('on');
    buildEv();
  }
  function caught() {
    state = 'caught'; P.caughtT = 0; SFX.caught(); P.vy = -500; P.ground = false; shake = RM ? 0 : 12; slowmo = 0.5; hitStop = RM ? 0 : 0.12; flash = 0.4; flashCol = '214,52,38';
    if (R) R.fever = 0; $('#h-fever').classList.remove('on'); comboUi(true); buzz([40, 50, 70]);
    $('#hud').classList.remove('on');
  }
  function bank() {
    var r = R; if (!r || r.banked) return null; r.banked = true;
    var gained = Math.round(r.docs * (save.char === 'keanu' ? 1.15 : 1)) + (r.docsBonus || 0);
    save.docs += gained; save.total += r.docs; save.runs++;
    var score = Math.floor(r.score), dist = Math.floor(r.dist), newBest = score > save.bestScore;
    if (newBest) save.bestScore = score;
    if (dist > save.best) save.best = dist;
    save.hints++;
    checkMissions(true);
    var shown = save.mis.map(function (m) { return Object.assign({}, m); }), lvlUp = false;
    if (save.mis.length && save.mis.every(function (m) { return m.done; })) { save.level++; save.mis = []; ensureMissions(); lvlUp = true; }
    persist();
    return { gained: gained, score: score, dist: dist, newBest: newBest, shown: shown, lvlUp: lvlUp };
  }
  function endRun() {
    var r = R; r.over = true; state = 'over'; quiet(); comboUi(true);
    var prevBest = r.recBest, prevCombo = save.bestCombo || 0, b = bank();
    if (r.st.combo > prevCombo) { save.bestCombo = r.st.combo; persist(); }
    $('#o-title').textContent = t('caught');
    $('#o-quip').textContent = pick(t('quips'));
    $('#o-score').textContent = fmt(b.score); $('#o-best').hidden = !b.newBest;
    $('#o-dist').textContent = fmt(b.dist) + ' m'; countUp($('#o-docs'), b.gained, '+'); $('#o-stories').textContent = r.pubs;
    var goal = $('#o-goal');
    if (!prevBest) { goal.textContent = t('recFirst', { n: fmt(b.dist) }); goal.className = 'goal is-new'; }
    else if (b.dist > prevBest) { goal.textContent = t('recBeat', { n: fmt(b.dist - prevBest) }); goal.className = 'goal is-new'; }
    else { goal.textContent = t('recTo', { n: fmt(prevBest - b.dist) }); goal.className = 'goal'; }
    renderNext();
    var sk = $('#o-skills'), newC = r.st.combo > prevCombo && prevCombo > 0;
    sk.innerHTML = '<span class="sk' + (newC ? ' is-new' : '') + '">' + t('skStreak') + ' <b>' + fmt(r.st.combo) + '</b>' + (newC ? ' · ' + t('skNew') : '') + '</span><span class="sk">' + t('skClose') + ' <b>' + fmt(r.st.close) + '</b></span>' + (prevCombo && !newC ? '<span class="sk sk--dim">' + t('skBest') + ' <b>' + fmt(prevCombo) + '</b></span>' : '');
    $('#o-place').textContent = t('p' + biomeAt(r.dist));
    renderMis($('#o-miss'), true, b.shown);
    if (b.lvlUp) { var p = D.createElement('p'); p.className = 'quip'; p.style.cssText = 'color:var(--gold);font-weight:700;margin:4px 0 0'; p.textContent = t('levelDone', { n: save.level }); $('#o-miss').appendChild(p); }
    show('over'); auVol(); updateMenu();
    netAfterRun(r, b);
  }

  function countUp(el, n, pre) {
    var t0 = performance.now(), dur = Math.min(900, 300 + n * 4);
    (function tick(now) { var u = Math.min(1, (now - t0) / dur); el.textContent = (pre || '') + fmt(n * (1 - Math.pow(1 - u, 3))); if (u < 1) requestAnimationFrame(tick); })(t0);
  }
  function charName(k) { return k === 'lucha' ? 'Doña Lucha' : k.charAt(0).toUpperCase() + k.slice(1); }
  function nextGoal() {
    var c = [];
    ['mic', 'mega', 'moto', 'alpaca'].forEach(function (k) { var l = save.up[k] || 0; if (l < 5) c.push({ n: t(k) + ' · ' + t('lvl', { n: l + 1 }), p: UP_COST[l], tab: 'up' }); });
    if (!save.shoes) c.push({ n: t('shoes'), p: 1500, tab: 'up' });
    Object.keys(CHARS).forEach(function (k) { if (!save.chars[k] && CHARS[k].price) c.push({ n: charName(k), p: CHARS[k].price, tab: 'team' }); });
    Object.keys(FITS).forEach(function (k) { if (!save.fits[k] && FITS[k]) c.push({ n: t(k), p: FITS[k], tab: 'style' }); });
    if (!c.length) return null;
    var aff = c.filter(function (x) { return x.p <= save.docs; }).sort(function (a, b) { return b.p - a.p; });
    if (aff.length) { aff[0].ready = true; return aff[0]; }
    c.sort(function (a, b) { return a.p - b.p; }); return c[0];
  }
  function renderNext() {
    var box = $('#o-next'), g = nextGoal(); if (!box) return;
    if (!g) { box.innerHTML = '<p class="next__all">' + t('allOwned') + '</p>'; return; }
    var pct = Math.min(100, Math.round(save.docs / g.p * 100));
    box.innerHTML = g.ready
      ? '<div class="next__row is-ready"><b>' + t('nextReady', { p: g.n }) + '</b><button class="btn btn--line btn--sm" type="button" data-shop="' + g.tab + '">' + t('toShop') + '</button></div>'
      : '<div class="next__row"><small>' + t('nextLbl') + '</small><b>' + g.n + '</b><span>' + fmt(save.docs) + ' / ' + fmt(g.p) + '</span></div><div class="bar"><i style="width:0%"></i></div>';
    var bi = box.querySelector('.bar i'); if (bi) setTimeout(function () { bi.style.width = pct + '%'; }, 120);
  }

  /* ---------- missions ---------- */
  function checkMissions(final) {
    if (!R) return;
    var changed = false;
    save.mis.forEach(function (m) {
      if (m.done) return;
      var v = misValue(m), ok = m.id === 'biome' ? Math.floor(R.dist / BIOME_M) >= m.n : v >= m.n;
      if (ok) { m.done = true; changed = true; save.docs += misReward(); if (!final) { toast(t('missionDone') + ' · +' + misReward()); SFX.ev(); } }
    });
    if (changed) persist();
    return changed;
  }

  /* ================= render ================= */
  function skyCols() {
    var B = BIOMES[curBiome], Bp = BIOMES[prevBiome], u = blendU;
    var day = [mixh(Bp.sky[0], B.sky[0], u), mixh(Bp.sky[1], B.sky[1], u)];
    var k = [[0, ['#6f7fb4', '#f2b38b']], [0.07, day], [0.42, day], [0.5, ['#4d528f', '#f49a6a']], [0.58, ['#22305d', '#3d4f7d']], [0.92, ['#22305d', '#3d4f7d']], [1, ['#6f7fb4', '#f2b38b']]];
    var tt = tod; for (var i = 0; i < k.length - 1; i++) if (tt >= k[i][0] && tt <= k[i + 1][0]) { var f = smooth((tt - k[i][0]) / (k[i + 1][0] - k[i][0])); return [mixh(k[i][1][0], k[i + 1][1][0], f), mixh(k[i][1][1], k[i + 1][1][1], f)]; }
    return day;
  }
  function nightF() { var tt = tod; if (tt < 0.5) return tt < 0.05 ? 1 - tt / 0.05 : 0; if (tt < 0.6) return (tt - 0.5) / 0.1; if (tt < 0.95) return 1; return 1 - (tt - 0.95) / 0.05; }
  function duskF() { var tt = tod; return Math.max(0, 1 - Math.abs(tt - 0.5) / 0.07, 1 - Math.min(Math.abs(tt), Math.abs(1 - tt)) / 0.06); }
  function makeClouds() { clouds = []; for (var i = 0; i < 7; i++) { var c = D.createElement('canvas'), w = 260, h = 110; c.width = w * LDPR; c.height = h * LDPR; var g = c.getContext('2d'); g.scale(LDPR, LDPR); g.fillStyle = 'rgba(255,255,255,.9)'; for (var k = 0; k < 7; k++) { g.beginPath(); g.arc(40 + k * 28 + Math.random() * 10, 64 - Math.sin(k / 6 * Math.PI) * 26 + Math.random() * 8, 22 + Math.random() * 16, 0, TAU); g.fill(); } clouds.push({ c: c, w: w, h: h, x: Math.random() * 3000, y: 0.12 + Math.random() * 0.4, s: 0.6 + Math.random() * 0.7, v: 6 + Math.random() * 10 }); } }

  function render(dt) {
    var g = ctx; g.setTransform(DPR, 0, 0, DPR, 0, 0);
    var sh = shake > 0 ? shake : 0; if (sh) { g.translate(rr(-sh, sh), rr(-sh, sh)); shake = Math.max(0, shake - dt * 40); }
    var sc = skyCols(), gr = g.createLinearGradient(0, 0, 0, gY); gr.addColorStop(0, sc[0]); gr.addColorStop(1, sc[1]); g.fillStyle = gr; g.fillRect(-20, -20, W + 40, gY + 40);
    var night = nightF(), dusk = duskF();
    // sun
    if (tod < 0.52 || tod > 0.98) { var u = tod > 0.98 ? (tod - 1) / 0.5 : tod / 0.52, sx = W * (0.08 + 0.84 * u), sy = gY - Math.sin(Math.PI * clamp(u, 0, 1)) * (gY * 0.72) - 30 * S; var sg = g.createRadialGradient(sx, sy, 0, sx, sy, 90 * S); sg.addColorStop(0, 'rgba(255,248,220,.95)'); sg.addColorStop(0.25, 'rgba(255,236,180,.55)'); sg.addColorStop(1, 'rgba(255,230,170,0)'); g.fillStyle = sg; g.fillRect(sx - 90 * S, sy - 90 * S, 180 * S, 180 * S); g.fillStyle = mix('#fff6d8', '#ffb37a', dusk); g.beginPath(); g.arc(sx, sy, 26 * S, 0, TAU); g.fill(); }
    // clouds
    if (!clouds) makeClouds();
    g.globalAlpha = 0.75 * (1 - night * 0.6);
    for (var ci = 0; ci < clouds.length; ci++) { var cl = clouds[ci]; cl.x -= cl.v * dt; var cx = (((cl.x - camX * 0.04) % (W / S + 600)) + (W / S + 600)) % (W / S + 600) - 300; g.drawImage(cl.c, cx * S, cl.y * gY, cl.w * S * cl.s, cl.h * S * cl.s); }
    g.globalAlpha = 1;
    // layers
    var dx = camX - lastCam; lastCam = camX;
    if (Math.abs(dx) > 5000) dx = 0;
    for (var li = 0; li < 3; li++) scroll[li] = ((scroll[li] + dx * LAY[li].f) % TW + TW) % TW;
    gscroll = ((gscroll + dx) % 1400 + 1400) % 1400;
    var cur = layers(curBiome), prev = blendU < 1 ? layers(prevBiome) : null;
    for (var l = 0; l < 3; l++) { drawLayer(g, cur[l], l, 1); if (prev) drawLayer(g, prev[l], l, 1 - smooth(blendU)); if (l === 1) dynDeco(g, l); }
    // ground
    drawGround(g, curBiome, 1); if (prev) { g.globalAlpha = 1 - smooth(blendU); drawGround(g, prevBiome, 1); g.globalAlpha = 1; }
    if (border) drawBorder(g);
    drawRecord(g);
    // items, obstacles
    for (var i = 0; i < items.length; i++) drawItem(g, items[i]);
    for (var j = 0; j < obs.length; j++) drawObs(g, obs[j]);
    // chasers
    if (state === 'play' || state === 'caught') {
      var cxw = P.x - chase.off, csx = (cxw - camX) * S;
      if (csx > -160 * S) {
        g.save(); g.translate(csx - 70 * S, gY); g.scale(S * 0.98, S * 0.98); drawChaser(g, CHASER2, chase.p + 1.4, clock, 0); g.restore();
        g.save(); g.translate(csx, gY); g.scale(S, S); drawChaser(g, CHASER, chase.p, clock, 1); g.restore();
      }
    }
    // alpaca friend
    if (R && R.pw.alpaca > 0 && (state === 'play' || state === 'caught')) { g.save(); g.translate((P.x - 92 - camX) * S, gY + 0); g.scale(S * 0.82, S * 0.82); drawAlpaca(g, clock, '#f7f3ea', true); g.restore(); }
    drawRacers(g);
    // player
    drawPlayer(g);
    // particles
    for (var pi = 0; pi < parts.length; pi++) drawPart(g, parts[pi]);
    for (var fi = 0; fi < floats.length; fi++) { var fl = floats[fi], a = Math.min(1, fl.life / fl.max * 1.6); g.globalAlpha = a; g.font = '700 ' + Math.round(18 * Math.max(0.8, S)) + 'px Inter, sans-serif'; g.textAlign = 'center'; g.fillStyle = 'rgba(13,15,8,.55)'; var fx = (fl.x - camX) * S, fy = gY + (fl.y - (1 - fl.life / fl.max) * 60) * S; g.fillText(fl.s, fx + 1.5, fy + 1.5); g.fillStyle = fl.col; g.fillText(fl.s, fx, fy); g.globalAlpha = 1; }
    // night tint
    if (night > 0) { g.fillStyle = 'rgba(10,14,34,' + (0.4 * night) + ')'; g.fillRect(-20, -20, W + 40, H + 40); }
    if (dusk > 0) { g.fillStyle = 'rgba(255,128,70,' + (0.1 * dusk) + ')'; g.fillRect(-20, -20, W + 40, H + 40); }
    if (night > 0.02) nightLights(g, night);
    if (R && (state === 'play' || state === 'caught')) {
      drawLines(g, dt);
      if (R.fever > 0) vignette(g, '244,196,48', 0.2 + Math.sin(clock * 9) * 0.05);
      else if (R.heat > 0 && state === 'play') vignette(g, '200,30,20', 0.22 + Math.sin(clock * 6.5) * 0.08);
    }
    if (flash > 0) { g.fillStyle = 'rgba(' + flashCol + ',' + flash.toFixed(3) + ')'; g.fillRect(-20, -20, W + 40, H + 40); flash = Math.max(0, flash - dt * 2.4); }
    // hint
    if (R && state === 'play' && R.hintT > 0) drawHints(g, Math.min(1, R.hintT / 1.5));
  }
  function drawLayer(g, img, l, alpha) {
    if (alpha <= 0.01) return;
    var Ly = LAY[l], w = TW * S, h = Ly.band * S, y = gY + Ly.dy * S - h, x = -scroll[l] * S;
    g.globalAlpha = alpha;
    while (x < W) { g.drawImage(img, x, y, w + 0.5, h); x += w; }
    g.globalAlpha = 1;
  }
  function dynDeco(g, l) {
    var B = BIOMES[curBiome], a = blendU;
    if (B.cable) {
      var Ly = LAY[1], base = gY + Ly.dy * S;
      g.globalAlpha = a;
      CABLES.forEach(function (cb, i) {
        for (var k = 0; k < 2; k++) {
          var u = ((clock * 0.035 + i * 0.37 + k * 0.5) % 1), x = lerp(cb[0], cb[2], u), y = lerp(cb[1], cb[3], u) + Math.sin(u * Math.PI) * 16 * 0.5 * 2 * (1 - Math.abs(0.5 - u)) ;
          var ys = (cb[1] + cb[3]) / 2 + 16; var bx = (1 - u) * (1 - u) * cb[0] + 2 * (1 - u) * u * ((cb[0] + cb[2]) / 2) + u * u * cb[2], by = (1 - u) * (1 - u) * cb[1] + 2 * (1 - u) * u * ys + u * u * cb[3];
          var col = ['#e74c3c', '#f1c40f', '#27ae60', '#3498db'][i % 4];
          for (var rep = -1; rep <= Math.ceil(W / (TW * S)); rep++) { var sx = (bx - scroll[1] + rep * TW) * S, sy = base + by * S; if (sx < -40 || sx > W + 40) continue; g.strokeStyle = '#333'; g.lineWidth = 1.2 * S; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx, sy + 8 * S); g.stroke(); g.fillStyle = col; g.fillRect(sx - 9 * S, sy + 8 * S, 18 * S, 13 * S); g.fillStyle = 'rgba(220,240,255,.8)'; g.fillRect(sx - 6 * S, sy + 10 * S, 12 * S, 5 * S); }
        }
      });
      g.globalAlpha = 1;
    }
    if (B.para) {
      g.globalAlpha = a;
      for (var p = 0; p < 3; p++) { var px = ((clock * (14 + p * 5) + p * 420 - camX * 0.18) % (W / S + 400) + (W / S + 400)) % (W / S + 400) - 200, py = gY * (0.22 + p * 0.12) + Math.sin(clock * 0.6 + p) * 12 * S; var cs = ['#e74c3c', '#f39c12', '#16a085'][p]; g.fillStyle = cs; g.beginPath(); g.ellipse(px * S, py, 34 * S, 10 * S, 0, Math.PI, TAU); g.fill(); g.strokeStyle = 'rgba(30,30,30,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(px * S - 30 * S, py); g.lineTo(px * S, py + 34 * S); g.lineTo(px * S + 30 * S, py); g.stroke(); g.fillStyle = '#2c3e50'; g.fillRect(px * S - 3 * S, py + 32 * S, 6 * S, 9 * S); }
      g.globalAlpha = 1;
    }
  }
  function drawGround(g, b, alpha) {
    var B = BIOMES[b], top = gY;
    g.fillStyle = B.ground; g.fillRect(-20, top, W + 40, H - top + 20);
    var gr = g.createLinearGradient(0, top, 0, H); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.28)'); g.fillStyle = gr; g.fillRect(-20, top, W + 40, H - top + 20);
    g.fillStyle = B.edge; g.fillRect(-20, top - 2, W + 40, 6 * S + 2);
    var off = gscroll, cell, x;
    if (b === 0) { cell = 34; for (var row = 0; row < 3; row++) { var yy = top + (8 + row * 15) * S, o2 = (row % 2) * cell / 2; for (x = -((off + o2) % cell) - cell; x < W / S + cell; x += cell) { g.fillStyle = row % 2 ? '#7f725f' : '#857866'; g.beginPath(); var rx = x * S, ww = (cell - 4) * S, hh = 12 * S; if (g.roundRect) g.roundRect(rx, yy, ww, hh, 5 * S); else g.rect(rx, yy, ww, hh); g.fill(); } } }
    else if (b === 1) { g.fillStyle = '#6f8f47'; for (x = -(off % 22) - 22; x < W / S + 22; x += 22) { var hx = x * S; g.beginPath(); g.moveTo(hx, top + 2); g.lineTo(hx + 4 * S, top - 9 * S); g.lineTo(hx + 8 * S, top + 2); g.fill(); } }
    else if (b === 2) { cell = 64; g.strokeStyle = 'rgba(70,50,30,.45)'; g.lineWidth = 2; for (x = -(off % cell) - cell; x < W / S + cell; x += cell) { g.beginPath(); g.moveTo(x * S, top + 4 * S); g.lineTo(x * S, top + 40 * S); g.stroke(); } g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(-20, top + 18 * S, W + 40, 2); }
    else if (b === 3) { g.fillStyle = '#d9b43a'; cell = 120; for (x = -(off % cell) - cell; x < W / S + cell; x += cell) g.fillRect(x * S, top + 34 * S, 60 * S, 5 * S); g.fillStyle = '#7a7975'; g.fillRect(-20, top + 4 * S, W + 40, 10 * S); }
    else if (b === 4) { cell = 56; g.strokeStyle = 'rgba(120,100,70,.35)'; g.lineWidth = 2; for (x = -(off % cell) - cell; x < W / S + cell; x += cell) { g.beginPath(); g.moveTo(x * S, top + 6 * S); g.lineTo(x * S + 14 * S, top + 46 * S); g.stroke(); } }
  }
  function drawBorder(g) {
    var bx = (border.x - camX) * S; if (bx < -400 * S || bx > W + 400 * S) return;
    g.save(); g.translate(bx, gY); g.scale(S, S);
    g.fillStyle = '#e8e2d2'; g.fillRect(-150, -300, 16, 300); g.fillRect(134, -300, 16, 300);
    g.fillStyle = '#2c3036'; g.fillRect(-170, -350, 340, 60);
    g.fillStyle = '#d91023'; g.fillRect(-160, -342, 70, 44); g.fillStyle = '#ffffff'; g.fillRect(-137, -342, 24, 44); g.fillStyle = '#d91023'; g.fillRect(-113, -342, 23, 44);
    g.fillStyle = '#d52b1e'; g.fillRect(90, -342, 70, 15); g.fillStyle = '#f9e300'; g.fillRect(90, -327, 70, 14); g.fillStyle = '#007934'; g.fillRect(90, -313, 70, 15);
    g.fillStyle = '#f8e9c9'; g.font = '400 24px Anton, Impact, sans-serif'; g.textAlign = 'center'; g.fillText(lang === 'en' ? 'NO BORDERS' : 'SIN FRONTERAS', 0, -312);
    g.restore();
  }
  function drawRecord(g) {
    if (!R || !R.recX || R.recHit && P.x > R.recX + 1600) return;
    var bx = (R.recX - camX) * S; if (bx < -160 * S || bx > W + 160 * S) return;
    g.save(); g.translate(bx, gY); g.scale(S, S);
    g.strokeStyle = 'rgba(244,196,48,.9)'; g.lineWidth = 5; if (g.setLineDash) g.setLineDash([12, 9]); g.beginPath(); g.moveTo(0, 2); g.lineTo(0, 46); g.stroke(); if (g.setLineDash) g.setLineDash([]);
    g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(0, 3, 16, 4, 0, 0, TAU); g.fill();
    g.fillStyle = '#f8e9c9'; g.fillRect(-3, -262, 6, 262); g.fillStyle = '#f4c430'; g.beginPath(); g.arc(0, -264, 6, 0, TAU); g.fill();
    var wv = RM ? 0 : Math.sin(clock * 6) * 5;
    g.fillStyle = R.recHit ? '#5aa64b' : '#f4c430'; g.beginPath(); g.moveTo(3, -258); g.quadraticCurveTo(54, -258 + wv, 110, -250); g.lineTo(110, -206); g.quadraticCurveTo(54, -212 + wv, 3, -206); g.closePath(); g.fill();
    g.fillStyle = '#14170c'; g.font = '400 21px Anton, Impact, sans-serif'; g.textAlign = 'left'; g.fillText(R.flagName ? R.flagName.toUpperCase().slice(0, 8) : t('recFlag'), 13, -228 + wv * 0.4);
    g.font = '700 12px Inter, sans-serif'; g.fillText(fmt(R.recBest) + ' m', 14, -212 + wv * 0.4);
    g.restore();
  }
  function drawLines(g, dt) {
    var r = R; if (!r || RM) return;
    var k = clamp((r.speed - 780) / 280, 0, 1); if (r.fever > 0 || P.ride > 0) k = Math.max(k, 0.85); if (k <= 0) return;
    if (!lines.length) for (var i = 0; i < 16; i++) lines.push({ x: Math.random() * W, y: Math.random(), l: 60 + Math.random() * 160, v: 1.5 + Math.random() * 1.2 });
    g.lineWidth = Math.max(1, 1.6 * S); g.lineCap = 'round';
    g.strokeStyle = r.fever > 0 ? 'rgba(255,224,140,' + (0.42 * k).toFixed(3) + ')' : 'rgba(255,255,255,' + (0.26 * k).toFixed(3) + ')';
    g.beginPath();
    for (var j = 0; j < lines.length; j++) {
      var q = lines[j]; if (state === 'play') q.x -= r.speed * S * q.v * dt;
      if (q.x + q.l * S < 0) { q.x = W + Math.random() * 240; q.y = Math.random(); q.l = 60 + Math.random() * 160; }
      var y = (0.1 + q.y * 0.78) * gY; g.moveTo(q.x, y); g.lineTo(q.x + q.l * S, y);
    }
    g.stroke();
  }
  function vignette(g, col, a) {
    var gr = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.32, W / 2, H / 2, Math.max(W, H) * 0.72);
    gr.addColorStop(0, 'rgba(' + col + ',0)'); gr.addColorStop(1, 'rgba(' + col + ',' + clamp(a, 0, 1).toFixed(3) + ')');
    g.fillStyle = gr; g.fillRect(-20, -20, W + 40, H + 40);
  }
  function drawItem(g, it) {
    var x = (it.x - camX) * S, y = gY + it.y * S; if (x < -60 || x > W + 60) return;
    g.save(); g.translate(x, y + Math.sin(it.t * 3 + it.x * 0.01) * 4 * S);
    if (it.k === 'doc') { var gl = g.createRadialGradient(0, 0, 0, 0, 0, 22 * S); gl.addColorStop(0, 'rgba(255,248,210,.55)'); gl.addColorStop(1, 'rgba(255,248,210,0)'); g.fillStyle = gl; g.fillRect(-22 * S, -22 * S, 44 * S, 44 * S); docShape(g, S, Math.sin(it.t * 2) * 0.18); }
    else if (it.k === 'ev') { var pul = 1 + Math.sin(it.t * 5) * 0.08; g.strokeStyle = 'rgba(244,196,48,.8)'; g.lineWidth = 3 * S; g.beginPath(); g.arc(0, 0, 30 * S * pul, 0, TAU); g.stroke(); var gl2 = g.createRadialGradient(0, 0, 0, 0, 0, 40 * S); gl2.addColorStop(0, 'rgba(244,196,48,.45)'); gl2.addColorStop(1, 'rgba(244,196,48,0)'); g.fillStyle = gl2; g.fillRect(-40 * S, -40 * S, 80 * S, 80 * S); folderShape(g, S * 1.1); }
    else if (it.k === 'pw') { g.fillStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.arc(0, 0, 34 * S, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 3 * S; g.beginPath(); g.arc(0, 0, 34 * S, 0, TAU); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 2 * S; g.beginPath(); g.arc(0, 0, 34 * S + Math.sin(it.t * 4) * 4 * S + 6 * S, 0, TAU); g.stroke(); icon(g, it.kind, S * 1.35); }
    g.restore();
  }
  function drawObs(g, o) {
    var x = (o.x - camX) * S; if (x < -400 * S || x > W + 300) return;
    g.save(); g.translate(x, gY);
    if (o.fly) { g.translate(o.fly.x * S, o.fly.y * S); g.translate(o.w / 2 * S, -o.h / 2 * S); g.rotate(o.fly.r); g.translate(-o.w / 2 * S, o.h / 2 * S); g.globalAlpha = clamp(1 - o.fly.t / 1.2, 0, 1); }
    g.scale(S, S);
    g.fillStyle = 'rgba(0,0,0,.18)'; if (!o.fly) { g.beginPath(); g.ellipse(o.type === 'alpaca' ? 0 : o.w / 2, 2, (o.type === 'alpaca' ? 44 : o.w / 2 + 8), 6, 0, 0, TAU); g.fill(); }
    var b = o.b, sd = o.seed;
    if (o.type === 'crate') {
      if (b === 1) { g.fillStyle = '#d6b45a'; rrect(g, 0, -o.h, o.w, o.h, 12); g.fill(); g.strokeStyle = '#a98a3c'; g.lineWidth = 2; for (var i = 1; i < 4; i++) { g.beginPath(); g.moveTo(4, -o.h + i * o.h / 4); g.lineTo(o.w - 4, -o.h + i * o.h / 4); g.stroke(); } g.strokeStyle = '#7a5a2a'; g.lineWidth = 3; g.beginPath(); g.moveTo(o.w * 0.3, -o.h); g.lineTo(o.w * 0.3, 0); g.moveTo(o.w * 0.7, -o.h); g.lineTo(o.w * 0.7, 0); g.stroke(); }
      else if (b === 2) { for (var k = 0; k < 3; k++) { g.fillStyle = mixh('#c9a24f', '#b08a3a', k / 3); rrect(g, k * o.w / 3 - 2, -o.h, o.w / 3 + 4, o.h, 10); g.fill(); g.strokeStyle = '#7a5a2a'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(k * o.w / 3, -o.h * 0.35); g.lineTo(k * o.w / 3 + o.w / 3, -o.h * 0.35); g.stroke(); } }
      else if (b === 3) { var cols = ['#2e86c1', '#c0392b', '#f39c12']; var hh = o.h / 2; for (var k2 = 0; k2 < 2; k2++) { g.fillStyle = cols[(k2 + Math.floor(sd * 3)) % 3]; g.fillRect(2, -hh * (k2 + 1), o.w - 4, hh - 2); g.fillStyle = 'rgba(0,0,0,.2)'; for (var s = 10; s < o.w - 10; s += 14) g.fillRect(s, -hh * (k2 + 1) + 8, 7, hh - 18); } }
      else if (b === 4) { g.fillStyle = '#2e86c1'; rrect(g, 0, -o.h * 0.75, o.w, o.h * 0.75, 8); g.fill(); g.fillStyle = '#f8f9fa'; g.fillRect(0, -o.h * 0.75, o.w, 12); g.fillStyle = '#e74c3c'; g.fillRect(o.w * 0.35, -o.h * 0.6, o.w * 0.3, 8); g.fillStyle = '#f39c12'; g.beginPath(); g.arc(o.w * 0.3, -o.h * 0.75 - 6, 9, 0, TAU); g.fill(); g.fillStyle = '#16a085'; g.beginPath(); g.arc(o.w * 0.62, -o.h * 0.75 - 7, 10, 0, TAU); g.fill(); }
      else { g.fillStyle = '#9c6b3c'; g.fillRect(0, -o.h, o.w, o.h); g.strokeStyle = '#6e4826'; g.lineWidth = 3; g.strokeRect(2, -o.h + 2, o.w - 4, o.h - 4); g.beginPath(); g.moveTo(2, -o.h + 2); g.lineTo(o.w - 2, -2); g.stroke(); g.fillStyle = '#f39c12'; for (var f = 0; f < 5; f++) { g.beginPath(); g.arc(12 + f * (o.w - 24) / 4, -o.h - 6 - (f % 2) * 4, 9, 0, TAU); g.fill(); } g.fillStyle = '#5aa64b'; g.fillRect(o.w / 2 - 2, -o.h - 22, 4, 8); }
    } else if (o.type === 'wall') {
      if (b === 0) { incaStones(g, 0, o.w, o.h, mulberry(Math.floor(sd * 1e6))); }
      else if (b === 1) { g.fillStyle = '#8d8a80'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-6, -o.h * 0.7, o.w * 0.3, -o.h); g.quadraticCurveTo(o.w * 0.8, -o.h - 8, o.w + 6, -o.h * 0.5); g.lineTo(o.w, 0); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.ellipse(o.w * 0.35, -o.h * 0.72, o.w * 0.2, o.h * 0.12, -0.4, 0, TAU); g.fill(); g.fillStyle = '#6f8f47'; g.fillRect(o.w * 0.1, -6, o.w * 0.8, 6); }
      else if (b === 2) { for (var r2 = 0; r2 < 3; r2++) for (var c2 = 0; c2 < 2; c2++) { g.fillStyle = mixh('#c9a24f', '#a8822e', (r2 + c2) % 2 * 0.5); rrect(g, c2 * o.w / 2, -o.h + r2 * o.h / 3, o.w / 2, o.h / 3 + 1, 9); g.fill(); } g.strokeStyle = '#6e4f22'; g.lineWidth = 2; g.strokeRect(1, -o.h + 1, o.w - 2, o.h - 2); }
      else if (b === 3) { var n = Math.round(o.h / 30); for (var tI = 0; tI < n; tI++) { g.fillStyle = '#26262a'; rrect(g, 0, -o.h + tI * o.h / n, o.w, o.h / n + 1, 12); g.fill(); g.fillStyle = '#4a4a50'; g.fillRect(o.w * 0.3, -o.h + tI * o.h / n + o.h / n * 0.35, o.w * 0.4, o.h / n * 0.3); } }
      else { g.fillStyle = '#8a6a48'; g.fillRect(-4, -20, o.w + 8, 8); g.fillRect(-2, -o.h * 0.7, 6, o.h * 0.7 - 12); g.fillRect(o.w - 4, -o.h * 0.7, 6, o.h * 0.7 - 12); var bcols = ['#f6f1e7', '#f2c14e', '#f6f1e7']; for (var sb = 0; sb < 3; sb++) { var sbx = 13 + sb * (o.w - 26) / 2; g.fillStyle = bcols[sb]; g.beginPath(); g.ellipse(sbx, -o.h / 2 - 4, 10, o.h / 2, 0, 0, TAU); g.fill(); g.strokeStyle = sb === 1 ? 'rgba(120,80,20,.5)' : '#2e86c1'; g.lineWidth = 2; g.beginPath(); g.moveTo(sbx, -o.h + 8); g.lineTo(sbx, -10); g.stroke(); } }
    } else if (o.type === 'cart') {
      wheel(g, 30, -14, 14, P.x * 0.002); wheel(g, o.w - 30, -14, 14, P.x * 0.002);
      var cc = ['#7a4e2d', '#8c6a3c', '#caa553', '#b0503a', '#f1c40f'][b];
      if (b === 2) { g.fillStyle = cc; g.beginPath(); g.moveTo(-6, -o.h + 10); g.quadraticCurveTo(o.w / 2, -10, o.w + 10, -o.h + 6); g.lineTo(o.w + 16, -o.h - 18); g.quadraticCurveTo(o.w / 2, -o.h + 30, -12, -o.h - 14); g.closePath(); g.fill(); g.fillStyle = '#9b7a33'; g.beginPath(); g.arc(o.w + 14, -o.h - 22, 9, 0, TAU); g.fill(); }
      else { g.fillStyle = cc; g.fillRect(0, -o.h, o.w, o.h - 20); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(0, -o.h, o.w, 8); g.fillStyle = mixh(cc, '#000000', 0.25); g.fillRect(0, -26, o.w, 6);
        if (b === 0) { for (var jj = 0; jj < 4; jj++) { g.fillStyle = ['#e74c3c', '#27ae60', '#f39c12', '#8e44ad'][jj]; rrect(g, 18 + jj * (o.w - 36) / 4, -o.h - 22, 18, 24, 5); g.fill(); } }
        if (b === 4) { g.fillStyle = '#ffffff'; g.font = '700 15px Inter, sans-serif'; g.textAlign = 'center'; g.fillText(lang === 'en' ? 'ICE CREAM' : 'HELADOS', o.w / 2, -o.h + 30); }
        if (b === 3) { g.fillStyle = '#e5a84b'; for (var sl = 0; sl < 5; sl++) { g.beginPath(); g.ellipse(22 + sl * (o.w - 44) / 4, -o.h - 6, 12, 7, 0, 0, TAU); g.fill(); } }
        if (b === 1) { g.strokeStyle = '#5a3f22'; g.lineWidth = 3; for (var pl = 0; pl < 5; pl++) { g.beginPath(); g.moveTo(8 + pl * (o.w - 16) / 4, -o.h); g.lineTo(8 + pl * (o.w - 16) / 4, -22); g.stroke(); } } }
    } else if (o.type === 'banner') {
      g.fillStyle = '#5b4a35'; g.fillRect(-4, -o.h - 10, 7, o.h + 10); g.fillRect(o.w - 3, -o.h - 10, 7, o.h + 10);
      var top = -o.h + 30, bot = -o.y0;
      if (b === 2) { g.strokeStyle = 'rgba(60,50,40,.85)'; g.lineWidth = 2; for (var nx = 6; nx < o.w; nx += 12) { g.beginPath(); g.moveTo(nx, top); g.lineTo(nx + Math.sin(clock * 2 + nx) * 2, bot); g.stroke(); } for (var ny = top; ny < bot; ny += 12) { g.beginPath(); g.moveTo(2, ny); g.lineTo(o.w - 2, ny); g.stroke(); } g.fillStyle = '#e67e22'; for (var fb = 0; fb < 4; fb++) { g.beginPath(); g.arc(14 + fb * (o.w - 28) / 3, bot, 6, 0, TAU); g.fill(); } }
      else if (b === 1) { g.fillStyle = '#6b5a48'; g.fillRect(-6, top - 20, o.w + 12, 18); g.fillStyle = '#5c7f55'; for (var lf = 0; lf < 9; lf++) { g.beginPath(); g.ellipse(lf * o.w / 8, top + 10 + (lf % 3) * 18, 26, 20, 0, 0, TAU); g.fill(); } g.fillStyle = '#4b6c44'; g.fillRect(0, top + 20, o.w, bot - top - 20); g.fillStyle = '#719868'; for (var lf2 = 0; lf2 < 6; lf2++) { g.beginPath(); g.ellipse(10 + lf2 * o.w / 5, bot - 8, 14, 10, 0, 0, TAU); g.fill(); } }
      else {
        var cl2 = [['#a8231c', '#d9487a', '#e98b2a', '#1f6b4a'], null, null, ['#8e44ad', '#f39c12', '#16a085', '#c0392b'], ['#2e86c1', '#f8f9fa', '#e74c3c', '#f1c40f']][b] || ['#c0392b', '#f4c430', '#1e8449', '#2e86c1'];
        g.fillStyle = cl2[0]; g.fillRect(0, top, o.w, bot - top);
        var bands = 6, bh = (bot - top) / bands; for (var bI = 0; bI < bands; bI++) { g.fillStyle = cl2[bI % 4]; g.fillRect(0, top + bI * bh, o.w, bh * 0.55); }
        g.fillStyle = 'rgba(255,255,255,.85)'; for (var dI = 0; dI < 4; dI++) { var dx2 = 12 + dI * (o.w - 24) / 3, dy2 = top + bh * 2.6; g.beginPath(); g.moveTo(dx2, dy2 - 9); g.lineTo(dx2 + 8, dy2); g.lineTo(dx2, dy2 + 9); g.lineTo(dx2 - 8, dy2); g.closePath(); g.fill(); }
        g.fillStyle = cl2[1]; for (var tI2 = 0; tI2 < o.w; tI2 += 10) { g.beginPath(); g.moveTo(tI2, bot); g.lineTo(tI2 + 5, bot + 10); g.lineTo(tI2 + 10, bot); g.fill(); }
        if (b === 0) { g.strokeStyle = '#5b4a35'; g.lineWidth = 2; g.beginPath(); g.moveTo(-4, top - 22); g.quadraticCurveTo(o.w / 2, top - 4, o.w + 4, top - 22); g.stroke(); var fc = ['#d91023', '#ffffff', '#f4c430', '#d91023', '#ffffff', '#2e86c1', '#d91023']; for (var fI = 0; fI < 7; fI++) { var fx2 = 6 + fI * (o.w - 12) / 6; g.fillStyle = fc[fI]; g.beginPath(); g.moveTo(fx2 - 6, top - 16 + Math.sin(fI / 6 * Math.PI) * 9); g.lineTo(fx2 + 6, top - 16 + Math.sin(fI / 6 * Math.PI) * 9); g.lineTo(fx2, top - 2 + Math.sin(fI / 6 * Math.PI) * 9); g.fill(); } }
      }
    } else if (o.type === 'alpaca') { g.scale(-1, 1); drawAlpaca(g, o.t, o.col, true); }
    g.restore();
  }
  function rrect(g, x, y, w, h, r) { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); }
  function drawPlayer(g) {
    var x = (P.x - camX) * S, y = gY + P.y * S;
    g.save(); g.translate(x, gY + 2); g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(0, 0, (P.ride > 0 ? 110 : 30) * S * (1 - Math.min(0.5, -P.y / 500)), 6 * S, 0, 0, TAU); g.fill(); g.restore();
    var m = 'run';
    if (state === 'menu' || state === 'over') m = 'idle';
    else if (state === 'caught' || state === 'revive') m = 'caught';
    else if (P.ride > 0) m = 'ride';
    else if (P.stumble > 0) m = 'stumble';
    else if (P.slide > 0) m = 'slide';
    else if (!P.ground) m = P.vy < 0 ? 'jump' : 'fall';
    var fev = R && R.fever > 0 && state === 'play' && P.ride <= 0;
    if (fev) {
      var au = g.createRadialGradient(x, y - 60 * S, 0, x, y - 60 * S, 125 * S); au.addColorStop(0, 'rgba(255,214,110,.5)'); au.addColorStop(1, 'rgba(255,214,110,0)'); g.fillStyle = au; g.fillRect(x - 125 * S, y - 185 * S, 250 * S, 250 * S);
      if (!RM) for (var gh = 3; gh >= 1; gh--) { g.save(); g.globalAlpha = 0.1 + 0.07 * (3 - gh); g.translate(x - gh * 24 * S, y); g.scale(S, S); drawRunner(g, P.look, m, P.phase - gh * 0.45, clock, save.fit); g.restore(); }
    }
    if (P.inv > 0 && state === 'play' && Math.floor(P.inv * 12) % 2 === 0 && P.ride <= 0 && !fev) g.globalAlpha = 0.55;
    var sx = 1, sy = 1;
    if (P.sqT > 0 && !RM && state === 'play') { var su = clamp(P.sqT / (P.sqK === 1 ? 0.14 : 0.12), 0, 1); if (P.sqK === 1) { sx = 1 - 0.09 * su; sy = 1 + 0.11 * su; } else { var sk = P.sqK === 3 ? 0.2 : 0.13; sx = 1 + sk * su; sy = 1 - sk * su; } }
    g.save(); g.translate(x, y); g.scale(S * sx, S * sy);
    if (m === 'ride') { drawMoto(g, clock); g.translate(4, -4); }
    drawRunner(g, P.look, m, P.phase, clock, save.fit);
    g.restore(); g.globalAlpha = 1;
    if (P.ground && (m === 'run') && state === 'play' && Math.random() < 0.35) parts.push({ x: P.x - 14, y: -3, vx: rr(-120, -40), vy: rr(-70, -20), g: 300, life: 0.35, max: 0.35, col: rgba(BIOMES[curBiome].edge, 0.8), s: rr(1.5, 3), r: 0, k: 'dot' });
    if (R && R.pw.mic > 0 && state === 'play') { var hx = x + 24 * S, hy = y - 112 * S; g.lineCap = 'round'; for (var wk = 0; wk < 3; wk++) { var ph = (clock * 1.4 + wk / 3) % 1; g.strokeStyle = 'rgba(248,233,201,' + (0.6 * (1 - ph)).toFixed(3) + ')'; g.lineWidth = 2.6 * S; g.beginPath(); g.arc(hx, hy, (12 + ph * 44) * S, -0.8, 0.8); g.stroke(); } }
  }
  function drawPart(g, q) {
    var x = (q.x - camX) * S, y = gY + q.y * S, a = clamp(q.life / q.max, 0, 1);
    g.globalAlpha = a;
    if (q.k === 'dot') { g.fillStyle = q.col; g.beginPath(); g.arc(x, y, q.s * S, 0, TAU); g.fill(); }
    else if (q.k === 'conf') { g.save(); g.translate(x, y); g.rotate(q.r); g.fillStyle = q.col; g.fillRect(-q.s * S / 2, -q.s * S / 4, q.s * S, q.s * S / 2); g.restore(); }
    else if (q.k === 'paper') { g.save(); g.translate(x, y); docShape(g, S * q.s, q.r); g.restore(); }
    else if (q.k === 'spark') { var rad = (1 - a) * 26 * S + 4; g.strokeStyle = q.col; g.lineWidth = 2.5 * a * S + 0.5; g.beginPath(); g.arc(x, y, rad, 0, TAU); g.stroke(); }
    else if (q.k === 'streak') { g.strokeStyle = q.col; g.lineWidth = 2 * S; g.beginPath(); g.moveTo(x, y); g.lineTo(x + q.s * S, y); g.stroke(); }
    else if (q.k === 'ring') { var rr2 = (1 - a) * 300 * S + 20 * S; g.strokeStyle = 'rgba(244,196,48,' + (a * 0.8) + ')'; g.lineWidth = 6 * S * a + 1; g.beginPath(); g.arc((P.x + 30 - camX) * S, gY - 70 * S, rr2, -0.9, 0.9); g.stroke(); }
    g.globalAlpha = 1;
  }
  function nightLights(g, n) {
    var B = BIOMES[curBiome];
    for (var i = 0; i < stars.length; i++) { var s = stars[i], sx = s[0] * W, sy = s[1] * gY * 0.55; if (sy > gY - 460 * S) continue; g.globalAlpha = n * (0.5 + 0.5 * Math.sin(clock * 1.5 + s[3])); g.fillStyle = '#ffffff'; g.fillRect(sx, sy, s[2], s[2]); }
    var mx = W * 0.78, my = gY * 0.2; g.globalAlpha = n; g.fillStyle = '#f4f1e1'; g.beginPath(); g.arc(mx, my, 22 * Math.max(S, 0.6), 0, TAU); g.fill(); g.fillStyle = 'rgba(20,26,50,.9)'; g.beginPath(); g.arc(mx + 9 * Math.max(S, 0.6), my - 4 * Math.max(S, 0.6), 19 * Math.max(S, 0.6), 0, TAU); g.fill();
    if (B.lamp) {
      g.globalCompositeOperation = 'lighter';
      var cell = 280, f = LAY[2].f, off = scroll[2];
      for (var x = -(off % cell) + 150 - cell; x < W / S + cell; x += cell) { var lx = x * S, ly = gY - 168 * S; var gl = g.createRadialGradient(lx, ly, 0, lx, ly, 70 * S); gl.addColorStop(0, 'rgba(255,214,140,' + (0.55 * n) + ')'); gl.addColorStop(1, 'rgba(255,214,140,0)'); g.fillStyle = gl; g.globalAlpha = 1; g.fillRect(lx - 70 * S, ly - 70 * S, 140 * S, 140 * S); }
      g.globalCompositeOperation = 'source-over';
    }
    if (curBiome === 3) { g.globalAlpha = n * 0.9; var rng = mulberry(77); for (var k = 0; k < 140; k++) { var wx = ((rng() * TW - scroll[1]) % TW + TW) % TW, wy = gY + (LAY[1].dy - 20 - rng() * 220) * S; for (var rep = 0; rep * TW * S < W + TW * S; rep++) { var px = (wx + rep * TW) * S; if (px < W) { g.fillStyle = rng() < 0.5 ? '#ffd27a' : '#fff1c2'; g.fillRect(px, wy, 2.2, 2.2); } } } }
    g.globalAlpha = 1;
  }
  function drawHints(g, a) {
    var touch = matchMedia('(pointer: coarse)').matches; g.globalAlpha = a * 0.9;
    g.font = '700 ' + Math.round(clamp(15 * S + 4, 13, 18)) + 'px Inter, sans-serif'; g.textAlign = 'center';
    if (touch) {
      var y = H - 46; g.fillStyle = 'rgba(13,15,8,.5)'; rrectPx(g, 16, y - 26, W / 2 - 24, 44, 22); g.fill(); rrectPx(g, W / 2 + 8, y - 26, W / 2 - 24, 44, 22); g.fill();
      g.fillStyle = '#f8e9c9'; g.fillText('▼  ' + t('slideHint'), W / 4, y + 2); g.fillText('▲  ' + t('jumpHint'), W * 3 / 4, y + 2);
    } else { g.fillStyle = 'rgba(13,15,8,.5)'; var tw = g.measureText(t('keysHint')).width + 40; rrectPx(g, W / 2 - tw / 2, H - 70, tw, 42, 21); g.fill(); g.fillStyle = '#f8e9c9'; g.fillText(t('keysHint'), W / 2, H - 43); }
    g.globalAlpha = 1;
  }
  function rrectPx(g, x, y, w, h, r) { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); }

  /* ================= loop ================= */
  var last = 0, acc = 0, hudT = 0;
  function frame(ts) {
    requestAnimationFrame(frame);
    var dt = last ? Math.min(0.05, (ts - last) / 1000) : 0.016; last = ts;
    var sdt = dt;
    if (hitStop > 0) { hitStop -= dt; sdt = 0; }
    else if (slowmo > 0) { slowmo -= dt; sdt = dt * 0.35; }
    if (state === 'revive') { rvT -= dt; rvUi(); if (rvT <= 0) endRun(); }
    clock += sdt;
    if (state === 'play' || state === 'caught') { acc += sdt; var n = 0; while (acc >= STEP && n++ < 12 && (state === 'play' || state === 'caught')) { stepRun(STEP); acc -= STEP; } tod = (tod + sdt / DAY) % 1; }
    else if (state === 'menu') { stepMenu(dt); tod = (tod + dt / (DAY * 2)) % 1; }
    stepParts(sdt);
    if (NET.mode === 'live') stepOthers(dt);
    render(dt);
    hudT -= dt; if (hudT <= 0 && state === 'play') { hudT = 0.1; updHud(); }
  }

  /* ================= ONLINE: friends, ghosts, route of the day, live rooms ================= */
  // The site itself is plain files. Friends, ghosts and live rooms need a small server: it lives next to the preview (or next to this file on a host with PHP or on Cloudflare).
  var API = /(^|\.)sinfronterasnetwork\.com$|\.github\.io$/.test(location.hostname) ? 'https://learnenglishwithkeanu.com/sinfronteras/juego/api.php' : 'api.php';
  var NKEY = 'sf-ruta-net', RCOL = ['#a8e6ff', '#ffb38a', '#c9b6ff', '#b6f0a8'];
  var NET = { me: null, data: null, mode: null, ghost: null, seed: 0, code: null, room: null, round: 0, others: {}, off: 0, rtt: 1e9, timer: 0, final: null, tab: 'best', pFriend: null, pRoom: null, cd: 0 };
  try { NET.me = JSON.parse(localStorage.getItem(NKEY) || 'null'); } catch (e) {}
  function utcDay() { return new Date().toISOString().slice(0, 10); }
  function dailySeed() { var s = 'ruta|' + utcDay(), h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) % 2147483646 + 1; }
  function srvNow() { return Date.now() + NET.off; }
  function api(a, body) {
    body = body || {}; body.a = a; if (NET.me) { body.id = NET.me.id; body.tok = NET.me.tok; }
    var t0 = performance.now(), ctl = window.AbortController ? new AbortController() : null, tm = setTimeout(function () { if (ctl) ctl.abort(); }, 9000), data;
    try { data = btoa(unescape(encodeURIComponent(JSON.stringify(body)))); } catch (e) { return Promise.resolve({ e: 'bad' }); }
    return fetch(API, { method: 'POST', body: data, headers: { 'Content-Type': 'text/plain' }, cache: 'no-store', signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.json().catch(function () { return { e: 'bad' }; }); })
      .then(function (j) {
        clearTimeout(tm); j = j || { e: 'bad' };
        var now = j.now || (j.room && j.room.now), rtt = performance.now() - t0;
        if (now && rtt < NET.rtt * 1.6) { NET.rtt = Math.min(NET.rtt, rtt); NET.off = now - (Date.now() - rtt / 2); }
        if (j.e === 'auth' && a !== 'hi') { NET.me = null; NET.data = null; try { localStorage.removeItem(NKEY); } catch (e) {} }
        return j;
      })
      .catch(function () { clearTimeout(tm); return { e: 'net' }; });
  }
  function el(tag, cls, txt) { var e = D.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function avatar(look, name) {
    var c = (CHARS[look] || CHARS.cody).look, a = el('span', 'av', (name || '?').charAt(0).toUpperCase());
    a.style.background = 'radial-gradient(circle at 50% 120%,' + c.top + ' 0 58%,' + c.skin + ' 59% 100%)'; a.style.boxShadow = 'inset 0 0 0 3px ' + c.hair;
    return a;
  }
  function modeCode() { return (R && R.over) || state === 'caught' || state === 'revive' ? 5 : P.ride > 0 ? 4 : P.stumble > 0 ? 3 : P.slide > 0 ? 2 : !P.ground ? 1 : 0; }

  /* ---------- ghosts ---------- */
  function decodeGhost(g) { var X = [], x = 0; for (var i = 0; i < g.xs.length; i++) { x += g.xs[i]; X.push(x); } return { name: g.name, look: g.look, fit: g.fit || 'none', seed: g.seed, d: g.d, X: X, Y: g.ys, M: g.ms }; }
  function ghostAt(G, T) {
    var n = G.X.length, i = Math.max(0, T / 0.1 - 1), i0 = Math.floor(i), f = i - i0;
    if (i0 >= n - 1) return { x: G.X[n - 1], y: 0, m: 5, end: T - n * 0.1 };
    return { x: G.X[i0] + (G.X[i0 + 1] - G.X[i0]) * f, y: G.Y[i0] + (G.Y[i0 + 1] - G.Y[i0]) * f, m: G.M[i0] };
  }
  function racers() {
    var out = [];
    if (!R) return out;
    if (NET.mode === 'ghost' && NET.ghost) { var q = ghostAt(NET.ghost, R.time); out.push({ x: q.x, y: q.y, m: q.m, name: NET.ghost.name, look: NET.ghost.look, fit: NET.ghost.fit, alpha: q.end ? Math.max(0, 0.5 - q.end * 0.35) : 0.5, col: RCOL[0], slot: 0 }); }
    if (NET.mode === 'live') for (var k in NET.others) { var o = NET.others[k]; if (o.x != null && o.tx != null) out.push(o); }
    return out;
  }
  function stepOthers(dt) {
    var now = performance.now();
    for (var k in NET.others) {
      var o = NET.others[k]; if (o.tx == null) continue;
      var est = o.alive ? o.tx + (o.sp || 0) * Math.min(1, (now - o.at) / 1000) : o.tx;
      if (o.x == null || Math.abs(est - o.x) > 900) o.x = est; else o.x += (est - o.x) * Math.min(1, dt * 8);
      o.y += ((o.ty || 0) - o.y) * Math.min(1, dt * 14);
      o.m = o.alive ? o.tm : 5; o.alpha = o.alive ? 0.55 : Math.max(0.2, o.alpha - dt * 0.25);
    }
  }
  function npill(g, x, y, w, h) { var r = h / 2; g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function tagAt(g, s, x, y, col) {
    g.save(); g.font = '700 ' + Math.max(11, Math.round(13 * S)) + 'px Inter, system-ui, sans-serif';
    var w = g.measureText(s).width + 18 * S, h = Math.max(18, 22 * S);
    x = clamp(x, w / 2 + 6, W - w / 2 - 6);
    g.fillStyle = 'rgba(13,15,8,.74)'; npill(g, x - w / 2, y - h, w, h); g.fill();
    g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y - h / 2 + 1); g.restore();
  }
  function drawRacers(g) {
    var list = racers(); if (!list.length) return;
    for (var i = 0; i < list.length; i++) {
      var o = list[i], sx = (o.x - camX) * S, sy = gY + o.y * S, lk = (CHARS[o.look] || CHARS.cody).look, mode = ['run', 'jump', 'slide', 'stumble', 'ride', 'caught'][o.m] || 'run';
      if (sx < -40 * S || sx > W + 40 * S) {
        var dm = Math.round((o.x - P.x) / UNIT_M), left = sx < 0;
        tagAt(g, (left ? '‹ ' : '') + o.name + ' ' + (dm > 0 ? '+' : '') + dm + ' m' + (left ? '' : ' ›'), left ? 0 : W, gY - (236 + (o.slot || 0) * 30) * S, o.col);
        continue;
      }
      if (o.alpha <= 0.01) continue;
      g.save(); g.globalAlpha = o.alpha; g.translate(sx, sy); g.scale(S, S);
      if (mode === 'ride') { drawMoto(g, clock); g.translate(4, -4); }
      drawRunner(g, lk, mode, o.x / 190 * TAU, clock, o.fit || 'none'); g.restore();
      tagAt(g, o.name, sx, sy - 146 * S, o.col);
    }
  }
  function raceLine() {
    var el2 = $('#h-race'); if (!el2) return;
    if (!R || !NET.mode) { el2.hidden = true; return; }
    var txt = '', cls = 'hudrace mono';
    if (NET.mode === 'ghost' && NET.ghost) { var gx = ghostAt(NET.ghost, R.time).x, dm = Math.round((P.x - gx) / UNIT_M); txt = NET.ghost.name + ' ' + (dm >= 0 ? '+' : '') + dm + ' m'; cls += dm >= 0 ? ' is-up' : ' is-down'; }
    else if (NET.mode === 'live') {
      var arr = [{ d: R.dist, me: true }]; for (var k in NET.others) arr.push({ d: NET.others[k].d || 0 });
      arr.sort(function (a, b) { return b.d - a.d; }); var pos = 0; for (var i = 0; i < arr.length; i++) if (arr[i].me) pos = i + 1;
      txt = t('place', { p: pos, n: arr.length }); cls += pos === 1 ? ' is-up' : '';
    } else if (NET.mode === 'daily') txt = t('daily');
    el2.textContent = txt; el2.className = cls; el2.hidden = !txt;
  }

  /* ---------- profile + friends ---------- */
  function netMe() {
    if (!NET.me) return Promise.resolve(null);
    return api('me', { look: save.char, fit: save.fit, best: save.best }).then(function (j) {
      if (j.ok) { NET.data = j; NET.me.name = j.me.name; badgeFr(); }
      return j;
    });
  }
  function badgeFr() { var b = $('#fr-badge'), n = NET.data && NET.data.inbox ? NET.data.inbox.length : 0; if (b) { b.textContent = n; b.hidden = !n; } }
  function openFriends() {
    auInit(); SFX.ui(); show('friends'); renderFriends();
    if (NET.me) netMe().then(function () { renderFriends(); });
  }
  function renderFriends() {
    var has = !!NET.me; $('#fr-join').hidden = has; $('#fr-main').hidden = !has;
    if (!has) {
      var inv = $('#fr-invited'); inv.textContent = NET.pRoom ? t('invitedRoom') : NET.pFriendName ? t('invitedBy', { n: NET.pFriendName }) : '';
      $('#fr-name').placeholder = t('namePh'); return;
    }
    $('#fr-addcode').placeholder = t('addPh');
    $('#fr-myname').textContent = NET.me.name; $('#fr-mycode').textContent = NET.me.code;
    var av = $('#fr-myav'); av.textContent = ''; av.appendChild(avatar(save.char, NET.me.name));
    var Dd = NET.data, today = Dd && Dd.me ? Dd.me.today : 0;
    $('#fr-daily-sub').textContent = today ? t('dailySub', { n: fmt(today) }) : t('dailyNew');
    // inbox
    var ib = $('#fr-inbox'); ib.textContent = '';
    (Dd && Dd.inbox ? Dd.inbox.slice(-3).reverse() : []).forEach(function (n) {
      var row = el('div', 'fr-note'), s = el('span', null, n.k === 'pass' ? t('inPass', { n: n.n, m: fmt(n.d) }) : t('inFriend', { n: n.n }));
      row.appendChild(s);
      var b = el('button', 'btn btn--sm', n.k === 'pass' ? t('revenge') : t('challenge')); b.type = 'button';
      b.addEventListener('click', function () { raceGhost(n.id, n.n); }); row.appendChild(b); ib.appendChild(row);
    });
    if (Dd && Dd.inbox && Dd.inbox.length) { api('seen'); Dd.inbox = []; badgeFr(); }
    // tabs + list
    $$('#friends [data-fr]').forEach(function (b) { b.setAttribute('aria-selected', String(b.getAttribute('data-fr') === NET.tab)); });
    var key = NET.tab === 'today' ? 'today' : 'best', rows = (Dd ? Dd.friends.slice() : []);
    rows.push({ id: NET.me.id, name: NET.me.name, look: save.char, best: Math.max(save.best, Dd && Dd.me ? Dd.me.best : 0), gd: Dd && Dd.me ? Dd.me.gd : 0, today: today, me: true });
    rows.sort(function (a, b) { return (b[key] || 0) - (a[key] || 0); });
    var list = $('#fr-list'); list.textContent = '';
    rows.forEach(function (f, i) {
      var li = el('li', 'fr-row' + (f.me ? ' is-me' : ''));
      li.appendChild(el('span', 'fr-rank', String(i + 1))); li.appendChild(avatar(f.look, f.name));
      var nm = el('span', 'fr-name', f.me ? f.name + ' · ' + t('you') : f.name); li.appendChild(nm);
      li.appendChild(el('span', 'fr-val', (f[key] ? fmt(f[key]) : '0') + ' m'));
      if (f.gd > 0 && key === 'best') { var b = el('button', 'btn btn--line btn--sm', f.me ? t('vsMe') : t('challenge')); b.type = 'button'; b.addEventListener('click', function () { raceGhost(f.id, f.name); }); li.appendChild(b); }
      else if (key === 'today' && f.me) { var b2 = el('button', 'btn btn--line btn--sm', t('play')); b2.type = 'button'; b2.addEventListener('click', startDaily); li.appendChild(b2); }
      else li.appendChild(el('span'));
      list.appendChild(li);
    });
    $('#fr-empty').hidden = rows.length > 1;
  }
  function createProfile(e) {
    if (e) e.preventDefault();
    var inp = $('#fr-name'), name = inp.value.trim(), go = $('#fr-go');
    if (name.length < 2) { inp.focus(); toast(t('nameBad')); return; }
    go.disabled = true;
    api('hi', { name: name, look: save.char, fit: save.fit, best: save.best }).then(function (j) {
      go.disabled = false;
      if (!j.ok) { toast(j.e === 'name' ? t('nameBad') : t('netErr')); return; }
      NET.me = { id: j.id, tok: j.tok, code: j.code, name: j.name }; try { localStorage.setItem(NKEY, JSON.stringify(NET.me)); } catch (er) {}
      SFX.pw(); renderFriends(); netMe().then(function () { renderFriends(); pending(); });
    });
  }
  function inviteUrl(q) { return location.href.split('#')[0].split('?')[0] + q; }
  function copyText(s) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(s).catch(function () { fallbackCopy(s); });
    fallbackCopy(s); return Promise.resolve();
  }
  function fallbackCopy(s) { var ta = el('textarea'); ta.value = s; ta.style.cssText = 'position:fixed;top:-100px;opacity:0'; D.body.appendChild(ta); ta.select(); try { D.execCommand('copy'); } catch (e) {} ta.remove(); }
  function shareLink(url, text) {
    if (navigator.share && TOUCH) { navigator.share({ title: 'La Ruta · Sin Fronteras', text: text, url: url }).catch(function () {}); return; }
    copyText(text + ' ' + url).then(function () { toast(t('copied')); });
  }
  var TOUCH = /iPhone|iPad|Android/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));
  function inviteFriends() { if (!NET.me) return; SFX.ui(); shareLink(inviteUrl('?amigo=' + NET.me.code), t('inviteText', { m: fmt(save.best) })); }
  function addByCode(e) {
    e.preventDefault(); var inp = $('#fr-addcode'), c = inp.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (c.length !== 5) { toast(t('badCode')); return; }
    api('add', { code: c }).then(function (j) {
      if (j.ok) { inp.value = ''; SFX.pw(); toast(t('nowFriends', { n: j.friend.name })); netMe().then(renderFriends); }
      else toast(j.e === 'self' ? t('selfCode') : j.e === 'net' ? t('netErr') : t('badCode'));
    });
  }
  function pending() {
    if (!NET.me) return;
    if (NET.pFriend) { var c = NET.pFriend; NET.pFriend = null; if (c !== NET.me.code) api('add', { code: c }).then(function (j) { if (j.ok) { toast(t('nowFriends', { n: j.friend.name })); netMe().then(renderFriends); } }); }
    if (NET.pRoom) { var r = NET.pRoom; NET.pRoom = null; joinRoom(r); }
  }

  /* ---------- modes ---------- */
  function raceGhost(fid, name) {
    SFX.ui();
    api('ghost', { fid: fid }).then(function (j) {
      if (!j.ok) { toast(j.e === 'noghost' ? (fid === (NET.me && NET.me.id) ? t('myGhostNone') : t('ghostNone', { n: name })) : t('netErr')); return; }
      NET.ghost = decodeGhost(j.g); NET.mode = 'ghost'; NET.seed = NET.ghost.seed || 1; startRun();
    });
  }
  function startDaily() { NET.mode = 'daily'; NET.seed = dailySeed(); NET.ghost = null; startRun(); }
  function netReset() { if (NET.mode !== 'live') { NET.mode = null; NET.ghost = null; } }
  function netAfterRun(r, b) {
    var mode = NET.mode, goal = $('#o-goal');
    $('#b-again').textContent = mode === 'ghost' ? t('revenge') : t('again');
    if (mode === 'ghost' && NET.ghost) {
      var diff = b.dist - NET.ghost.d;
      goal.textContent = diff > 0 ? t('ghostWin', { n: NET.ghost.name, m: fmt(diff) }) : t('ghostLose', { n: NET.ghost.name, m: fmt(Math.max(1, -diff)) });
      goal.className = 'goal' + (diff > 0 ? ' is-new' : '');
    } else if (mode === 'daily') { goal.textContent = t('dailyDone', { m: fmt(b.dist) }); goal.className = 'goal is-new'; }
    if (NET.me && b.dist >= 20) {
      var body = { d: b.dist, score: b.score, seed: r.seed, look: save.char, fit: save.fit };
      var gd = NET.data && NET.data.me ? NET.data.me.gd : 0;
      if (r.rec && r.rec.xs.length >= 20 && b.dist > gd) body.g = { xs: r.rec.xs, ys: r.rec.ys, ms: r.rec.ms };
      if (mode === 'daily') { body.daily = 1; body.day = utcDay(); }
      api('run', body).then(function (j) {
        if (!j.ok) return;
        if (NET.data && NET.data.me) { NET.data.me.best = j.best; if (j.ghost) NET.data.me.gd = b.dist; if (j.today) NET.data.me.today = j.today; }
        if (j.passed && j.passed.length) toast(t('passed', { n: j.passed.join(', ') }));
      });
    }
    if (mode === 'live') { NET.final = { d: b.dist, dc: r.docs, sc: b.score }; show('race'); renderRace(); roomLoop(true); }
  }

  /* ---------- live rooms ---------- */
  function needProfile(then) { if (NET.me) { then(); return true; } show('friends'); renderFriends(); toast(t('nameFirst')); return false; }
  function createRoom() {
    needProfile(function () {
      SFX.ui(); api('rnew').then(function (j) {
        if (!j.room) { toast(t('netErr')); return; }
        NET.code = j.room.code; NET.round = j.room.round; NET.others = {}; NET.final = null; NET.room = j.room; show('room'); renderRoom(); roomLoop();
      });
    });
  }
  function joinRoom(code) {
    api('rjoin', { code: code }).then(function (j) {
      if (!j.room) { toast(j.e === 'full' ? t('roomFull') : j.e === 'net' ? t('netErr') : t('roomGone')); return; }
      NET.code = code; NET.round = j.room.round; NET.others = {}; NET.final = null; NET.room = j.room;
      if (state !== 'menu') toMenu();
      show('room'); renderRoom(); roomLoop(); SFX.pw();
    });
  }
  function leaveRoom() { var c = NET.code; leaveLocal(); if (c) api('rleave', { code: c }); }
  function leaveLocal() { clearTimeout(NET.timer); NET.code = null; NET.room = null; NET.others = {}; NET.final = null; if (NET.mode === 'live') NET.mode = null; $('#count').classList.remove('on'); }
  function racing() { return NET.mode === 'live' && R && !R.over && (state === 'play' || state === 'caught' || state === 'revive' || state === 'pause'); }
  function roomLoop(now) {
    clearTimeout(NET.timer); if (!NET.code) return;
    if (!now) { NET.timer = setTimeout(roomTick, racing() ? 250 : 800); return; }
    roomTick();
  }
  function roomTick() {
    if (!NET.code) return;
    var body = { code: NET.code }, a = 'rpoll';
    if (NET.mode === 'live' && (R || NET.final)) {
      a = 'rpush'; body.round = NET.round;
      body.st = R && !R.over ? { t: +R.time.toFixed(2), x: Math.round(P.x), y: Math.round(P.y), m: modeCode(), d: Math.floor(R.dist), dc: R.docs, a: state === 'caught' || state === 'revive' ? 0 : 1, sp: state === 'play' ? Math.round(R.speed) : 0, sc: Math.floor(R.score) }
        : { t: 0, x: 0, y: 0, m: 5, d: NET.final ? NET.final.d : 0, dc: NET.final ? NET.final.dc : 0, a: 0, sp: 0, sc: NET.final ? NET.final.sc : 0 };
    }
    var code = NET.code;
    api(a, body).then(function (j) {
      if (code !== NET.code) return;
      if (j.gone) { leaveLocal(); return; }
      if (j.e === 'room' || j.e === 'notin') { toast(t('roomGone')); leaveLocal(); if (openPanel === 'room' || openPanel === 'race') { hidePanels(); updateMenu(); } return; }
      if (j.room) onRoom(j.room);
      roomLoop();
    });
  }
  function onRoom(room) {
    NET.room = room; var now = performance.now(), slot = 0;
    room.players.forEach(function (p, i) {
      if (p.me) return;
      var o = NET.others[p.id] || (NET.others[p.id] = { x: null, y: 0, m: 0, alpha: 0.55, alive: true });
      o.name = p.n; o.look = p.look; o.fit = p.fit; o.col = RCOL[i % 4]; o.slot = slot++; o.id = p.id;
      if (p.st && room.round === NET.round) { o.tx = p.st.x; o.ty = p.st.y; o.tm = p.st.m; o.sp = p.st.sp; o.at = now - Math.min(p.age || 0, 2000); o.alive = !!p.st.a; o.d = p.st.d; o.dc = p.st.dc; }
    });
    for (var k in NET.others) if (!room.players.some(function (p) { return p.id === k; })) delete NET.others[k];
    if (room.phase === 'count' && room.round > NET.round) { NET.round = room.round; NET.seed = room.seed; NET.others = {}; NET.final = null; onRoom(room); countdown(room.startAt); return; }
    if (openPanel === 'room') renderRoom();
    if (openPanel === 'race') renderRace();
  }
  function countdown(startAt) {
    hidePanels(); if (state !== 'menu') toMenu(); hidePanels(); $('#menu').classList.remove('on');
    var box = $('#count'), num = $('#count-n'), lastN = -1; box.classList.add('on'); auInit();
    cancelAnimationFrame(NET.cd);
    (function tick() {
      var left = startAt - srvNow(), n = Math.ceil(left / 1000);
      if (left <= 0) {
        num.textContent = t('go'); SFX.pw(); NET.mode = 'live'; startRun();
        setTimeout(function () { box.classList.remove('on'); }, 650); return;
      }
      if (n !== lastN) { lastN = n; num.textContent = String(Math.min(3, n)); SFX.ui(); if (num.animate && !RM) num.animate([{ transform: 'scale(1.5)', opacity: 0.3 }, { transform: 'scale(1)', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.3,1.5,.5,1)' }); }
      NET.cd = requestAnimationFrame(tick);
    })();
  }
  function renderRoom() {
    var r = NET.room; if (!r) return;
    $('#room-code').textContent = r.code;
    var list = $('#room-list'); list.textContent = '';
    var me = null; r.players.forEach(function (p, i) {
      if (p.me) me = p;
      var li = el('li', 'room-p'); li.appendChild(avatar(p.look, p.n));
      var tx = el('span', 'room-pn'); tx.appendChild(el('b', null, p.n)); tx.appendChild(el('small', null, p.host ? t('host') : p.me ? t('you') : ''));
      li.appendChild(tx); li.style.setProperty('--c', RCOL[i % 4]); list.appendChild(li);
    });
    for (var e = r.players.length; e < 4; e++) list.appendChild(el('li', 'room-p is-empty', t('freeSpot')));
    var btn = $('#room-start'), host = me && me.host, busy = r.phase === 'run' || r.phase === 'count';
    btn.disabled = !host || r.players.length < 2 || busy;
    btn.textContent = busy ? t('racing') : host ? (r.players.length < 2 ? t('waitFriends') : t('startRace')) : t('waitHost');
    $('#room-note').textContent = busy && NET.mode !== 'live' ? t('roomBusy') : t('roomNote');
  }
  function renderRace() {
    var r = NET.room; if (!r) return;
    var rows = r.players.map(function (p) {
      var mine = p.me && NET.final, st = p.st;
      return { id: p.id, n: p.n, look: p.look, me: p.me, d: mine ? NET.final.d : st ? st.d : 0, dc: mine ? NET.final.dc : st ? st.dc : 0, alive: p.me ? !NET.final : !!(st && st.a && (p.age || 0) < 15000) };
    });
    rows.sort(function (a, b) { return b.d - a.d; });
    var done = r.phase === 'done', list = $('#race-list'), seen = {};
    var fr = NET.data ? NET.data.friends.map(function (f) { return f.id; }) : [];
    NET.added = NET.added || {};
    rows.forEach(function (p, i) {
      var canAdd = !p.me && !!NET.me && fr.indexOf(p.id) < 0 && !NET.added[p.id];
      var sig = [i, p.n, p.d, p.dc, p.alive, p.me, canAdd, lang].join('|');
      var li = list.querySelector('li[data-id="' + p.id + '"]');
      if (!li || li.getAttribute('data-sig') !== sig) {
        var nli = el('li', 'fr-row' + (p.me ? ' is-me' : '')); nli.setAttribute('data-id', p.id); nli.setAttribute('data-sig', sig);
        nli.appendChild(el('span', 'fr-rank', String(i + 1))); nli.appendChild(avatar(p.look, p.n));
        var nm = el('span', 'fr-name', p.me ? p.n + ' · ' + t('you') : p.n), sm = el('small');
        if (p.alive) { sm.appendChild(el('i', 'dotlive')); sm.appendChild(D.createTextNode(' ' + t('running'))); } else sm.textContent = fmt(p.dc) + ' ' + t('docsLbl').toLowerCase();
        nm.appendChild(sm); nli.appendChild(nm); nli.appendChild(el('span', 'fr-val', fmt(p.d) + ' m'));
        if (canAdd) {
          var b = el('button', 'btn btn--line btn--sm', '+ ' + t('friendBtn')); b.type = 'button';
          b.addEventListener('click', function () { b.disabled = true; api('radd', { code: NET.code, fid: p.id }).then(function (j) { if (j.ok) { NET.added[p.id] = 1; b.textContent = '✓'; SFX.pw(); toast(t('nowFriends', { n: p.n })); netMe(); } else { b.disabled = false; toast(t('netErr')); } }); });
          nli.appendChild(b);
        } else nli.appendChild(el('span', 'fr-ok', NET.added[p.id] ? '✓' : ''));
        if (li) list.replaceChild(nli, li); li = nli;
      }
      list.appendChild(li); seen[p.id] = 1;
    });
    Array.prototype.slice.call(list.children).forEach(function (c) { if (!seen[c.getAttribute('data-id')]) list.removeChild(c); });
    var tot = rows.reduce(function (s, p) { return s + p.d; }, 0), totD = rows.reduce(function (s, p) { return s + p.dc; }, 0);
    $('#race-team').textContent = t('together', { m: fmt(tot), d: fmt(totD) });
    var win = rows[0];
    $('#race-title').textContent = !done ? t('raceWait') : win && win.me ? t('raceWin') : t('raceWon', { n: win ? win.n : '' });
    var me = r.players.filter(function (p) { return p.me; })[0], host = me && me.host;
    var again = $('#race-again'); again.hidden = !(done && host); $('#race-note').textContent = done && !host ? t('waitRematch') : '';
    if (done && win && win.me && !NET.cheered) { NET.cheered = true; SFX.record(); }
  }
  function startRoomRace() {
    var b = $('#room-start'); b.disabled = true;
    api('rstart', { code: NET.code }).then(function (j) { if (j.room) onRoom(j.room); else { b.disabled = false; toast(j.e === 'net' ? t('netErr') : t('waitFriends')); } });
  }
  function rematch() { NET.cheered = false; var b = $('#race-again'); b.disabled = true; api('rstart', { code: NET.code }).then(function (j) { b.disabled = false; if (j.room) onRoom(j.room); }); }
  function shareRoom() { if (!NET.code) return; SFX.ui(); shareLink(inviteUrl('?sala=' + NET.code), t('roomText', { c: NET.code })); }

  function netBind() {
    $('#b-friends').addEventListener('click', openFriends);
    $('#fr-form').addEventListener('submit', createProfile);
    $('#fr-invite').addEventListener('click', inviteFriends);
    $('#fr-live').addEventListener('click', createRoom);
    $('#fr-daily').addEventListener('click', function () { SFX.ui(); startDaily(); });
    $('#fr-add').addEventListener('submit', addByCode);
    $$('#friends [data-fr]').forEach(function (b) { b.addEventListener('click', function () { NET.tab = b.getAttribute('data-fr'); SFX.ui(); renderFriends(); }); });
    $('#fr-rename').addEventListener('click', function () {
      var n = prompt(t('yourName'), NET.me ? NET.me.name : ''); if (!n) return;
      api('name', { name: n }).then(function (j) { if (j.ok) { NET.me.name = j.name; try { localStorage.setItem(NKEY, JSON.stringify(NET.me)); } catch (e) {} renderFriends(); } else toast(t('nameBad')); });
    });
    $('#room-start').addEventListener('click', startRoomRace);
    $('#room-share').addEventListener('click', shareRoom);
    $('#room-x').addEventListener('click', function () { SFX.ui(); leaveRoom(); hidePanels(); show('friends'); renderFriends(); });
    $('#race-leave').addEventListener('click', function () { SFX.ui(); leaveRoom(); toMenu(); });
    $('#race-again').addEventListener('click', rematch);
    var q = {}; location.search.replace(/[?&]([^=&]+)=([^&]*)/g, function (m, k, v) { q[k] = decodeURIComponent(v); });
    if (q.amigo || q.sala) { try { history.replaceState(null, '', location.pathname); } catch (e) {} }
    if (q.amigo) { NET.pFriend = q.amigo.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5); api('who', { code: NET.pFriend }).then(function (j) { if (j.ok) { NET.pFriendName = j.name; if (openPanel === 'friends') renderFriends(); } }); }
    if (q.sala) NET.pRoom = q.sala.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
    if (NET.me) netMe().then(function (j) {
      pending();
      if (j && j.ok && j.inbox && j.inbox.length) { var n = j.inbox[j.inbox.length - 1]; toast(n.k === 'pass' ? t('inPass', { n: n.n, m: fmt(n.d) }) : t('inFriend', { n: n.n })); }
    });
    else if (NET.pFriend || NET.pRoom) setTimeout(function () { show('friends'); renderFriends(); }, 500);
  }

  /* ================= UI ================= */
  var openPanel = null;
  function show(id) { $$('.panel').forEach(function (p) { p.classList.toggle('on', p.id === id); }); openPanel = id; }
  function hidePanels() { $$('.panel').forEach(function (p) { p.classList.remove('on'); }); openPanel = null; }
  /* toasts wait their turn, so a mission and a power-up never hide each other */
  var toastT = 0, toastQ = [], toastBusy = false;
  function toast(s) { if (toastQ.indexOf(s) >= 0) return; if (toastQ.length > 3) toastQ.shift(); toastQ.push(s); if (!toastBusy) nextToast(); }
  function nextToast() {
    var el = $('#toast'); clearTimeout(toastT);
    if (!toastQ.length) { toastBusy = false; el.classList.remove('on'); return; }
    toastBusy = true; el.textContent = toastQ.shift(); el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
    toastT = setTimeout(function () { el.classList.remove('on'); toastT = setTimeout(nextToast, 260); }, 1650);
  }
  function showBanner(b) {
    var el = $('#banner');
    if (b === -1) { $('#bn-k').textContent = t('border'); $('#bn-t').textContent = t('borderSub'); }
    else { $('#bn-k').textContent = t('k' + b); $('#bn-t').textContent = t('p' + b); }
    el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
  }
  function applyText() {
    D.documentElement.lang = lang;
    $$('[data-t]').forEach(function (el) { var k = el.getAttribute('data-t'); if (k === 'helpText') el.innerHTML = t(k); else el.textContent = t(k); });
    $$('[data-al]').forEach(function (el) { el.setAttribute('aria-label', t(el.getAttribute('data-al'))); });
    $$('.seg [data-lang]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === lang)); });
    D.title = 'Sin Fronteras · ' + t('subtitle');
    updateMenu();
  }
  function updateMenu() {
    $('#m-docs').textContent = fmt(save.docs); $('#s-docs').textContent = fmt(save.docs);
    $('#m-rank').textContent = rankName(save.level); $('#m-best').textContent = fmt(save.best) + ' m'; $('#m-lvl').textContent = 'x' + save.level;
    $('#gift-badge').hidden = giftClaimed();
    ensureMissions(); $('#mis-badge').hidden = !save.mis.some(function (m) { return m.done; });
  }
  function updHud() {
    raceLine();
    if (!R) return;
    $('#h-dist').textContent = fmt(R.dist); $('#h-docs').textContent = fmt(R.docs); var cm = curMult(); $('#h-mult').textContent = 'x' + cm; $('#h-mult').classList.toggle('boost', cm > R.mult);
    if (R.fever > 0) $('#h-fever i').style.transform = 'scaleX(' + clamp(R.fever / FEVER, 0, 1).toFixed(3) + ')';
    var rings = $$('#h-pw [data-k]'); rings.forEach(function (el) { var k = el.getAttribute('data-k'), v = k === 'moto' ? Math.max(0, P.ride) : R.pw[k], c = el.querySelector('circle.fg'); if (c) c.style.strokeDashoffset = String(119.4 * (1 - clamp(v / (R.pwMax[k] || 1), 0, 1))); });
  }
  var PWI = {
    mic: '<svg class="pi" viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3" fill="#f8e9c9"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4M9 21h6" stroke="#f8e9c9" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
    mega: '<svg class="pi" viewBox="0 0 24 24"><path d="M4 10v4h3l8 5V5L7 10z" fill="#f8e9c9"/><path d="M18 9a4 4 0 0 1 0 6" stroke="#f4c430" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
    moto: '<svg class="pi" viewBox="0 0 24 24"><path d="M3 16V8a2 2 0 0 1 2-2h6l1 10z" fill="#e74c3c"/><path d="M12 16h7l-2-5h-5z" fill="#f8e9c9"/><circle cx="7" cy="18" r="2.4" fill="#f8e9c9"/><circle cx="18" cy="18" r="2.4" fill="#f8e9c9"/></svg>',
    alpaca: '<svg class="pi" viewBox="0 0 24 24"><ellipse cx="11" cy="15" rx="6" ry="5" fill="#f8e9c9"/><rect x="13" y="4" width="4" height="11" rx="2" fill="#f8e9c9"/><path d="M14 4l1-3 1 3" fill="#e9c373"/></svg>'
  };
  function buildPw() {
    if (!R) return; var box = $('#h-pw'), html = '';
    ['mic', 'mega', 'moto', 'alpaca'].forEach(function (k) { var v = k === 'moto' ? P.ride : R.pw[k]; if (v > 0) html += '<span data-k="' + k + '"><svg class="ring" viewBox="0 0 42 42"><circle cx="21" cy="21" r="19" stroke="rgba(248,233,201,.18)"/><circle class="fg" cx="21" cy="21" r="19" stroke="#e9c373" stroke-dasharray="119.4" stroke-dashoffset="0" stroke-linecap="round"/></svg>' + PWI[k] + '</span>'; });
    box.innerHTML = html;
  }
  function buildEv() { if (!R) return; var h = ''; for (var i = 0; i < R.evNeed; i++) h += '<i class="' + (i < R.ev ? 'on' : '') + '"></i>'; $('#h-ev').innerHTML = h; }
  function renderMis(box, inRun, list) {
    if (!list) { ensureMissions(); list = save.mis; }
    var h = '';
    list.forEach(function (m, i) {
      var v = Math.min(m.n, misValue(m)); if (m.id === 'biome') v = Math.min(m.n, R ? Math.floor(R.dist / BIOME_M) : 0); if (m.done) v = m.n;
      var pct = Math.round(v / m.n * 100), runOnly = MT[m.id].run && !inRun && !m.done;
      h += '<div class="mis' + (m.done ? ' done' : '') + '"><span class="mis__n">' + (m.done ? '✓' : (i + 1)) + '</span><div><p>' + misText(m) + '</p><div class="bar"><i style="width:' + (runOnly ? 0 : pct) + '%"></i></div><small>' + (m.done ? t('missionDone') : runOnly ? '0 / ' + fmt(m.n) : fmt(v) + ' / ' + fmt(m.n)) + '</small></div><span class="mis__r">+' + misReward() + '</span></div>';
    });
    box.innerHTML = h;
  }
  function renderArch() {
    var box = $('#mi-arch'); if (!box) return;
    var hs = t('heads'), h = '<h3><span>' + t('archive') + '</span><small>' + save.stories.length + ' / ' + hs.length + '</small></h3><ol>';
    for (var i = 0; i < hs.length; i++) { var n = ('0' + (i + 1)).slice(-2); h += save.stories.indexOf(i) >= 0 ? '<li><b>' + n + '</b><span>' + hs[i] + '</span></li>' : '<li class="lock"><b>' + n + '</b><span>' + t('archLocked') + '</span></li>'; }
    box.innerHTML = h + '</ol>';
  }
  /* ---------- shop ---------- */
  var shopTab = 'up';
  function priceHtml(n) { return '<span class="price"><svg viewBox="0 0 26 30" aria-hidden="true"><path d="M3 2h14l6 6v20H3z" fill="#14170c"/><path d="M7 13h12M7 17h12M7 21h8" stroke="#e9c373" stroke-width="2"/></svg>' + fmt(n) + '</span>'; }
  function renderShop(tab) {
    shopTab = tab || shopTab; $$('.tab').forEach(function (b) { b.setAttribute('aria-selected', String(b.getAttribute('data-tab') === shopTab)); });
    $('#s-title').textContent = shopTab === 'team' ? t('team') : t('shop');
    var grid = $('#s-grid'), h = '', list = [];
    if (shopTab === 'up') {
      ['mic', 'mega', 'moto', 'alpaca'].forEach(function (k) { var l = save.up[k] || 0; list.push({ id: 'up:' + k, name: t(k), desc: t(k + 'D') + ' ' + t('secs', { s: Math.round(POW[k](l)) }), lv: l, max: 5, price: l < 5 ? UP_COST[l] : 0, draw: 'icon:' + k }); });
      list.push({ id: 'shoes', name: t('shoes'), desc: t('shoesD'), lv: save.shoes ? 1 : 0, max: 1, price: save.shoes ? 0 : 1500, draw: 'icon:shoes' });
    } else if (shopTab === 'team') {
      Object.keys(CHARS).forEach(function (k) { list.push({ id: 'char:' + k, name: k === 'lucha' ? 'Doña Lucha' : k.charAt(0).toUpperCase() + k.slice(1), desc: t(k + 'D'), owned: !!save.chars[k], on: save.char === k, price: CHARS[k].price, draw: 'char:' + k }); });
    } else {
      Object.keys(FITS).forEach(function (k) { list.push({ id: 'fit:' + k, name: t(k), desc: t(k + 'D'), owned: !!save.fits[k], on: save.fit === k, price: FITS[k], draw: 'fit:' + k }); });
    }
    list.forEach(function (it) {
      var btn;
      if (it.max) { var lvls = ''; for (var i = 0; i < it.max; i++) lvls += '<i class="' + (i < it.lv ? 'on' : '') + '"></i>'; btn = (it.lv >= it.max ? '<button class="btn btn--line" disabled>' + (it.max === 1 ? t('owned') : t('maxed')) + '</button>' : '<button class="btn" data-buy="' + it.id + '">' + priceHtml(it.price) + '</button>'); h += '<div class="item"><canvas data-draw="' + it.draw + '"></canvas><h3>' + it.name + (it.max > 1 ? ' · ' + t('lvl', { n: it.lv }) : '') + '</h3><p>' + it.desc + '</p>' + (it.max > 1 ? '<div class="lv">' + lvls + '</div>' : '') + btn + '</div>'; }
      else { btn = it.on ? '<button class="btn btn--line" disabled>' + t('inUse') + '</button>' : it.owned ? '<button class="btn btn--line" data-use="' + it.id + '">' + t('equip') + '</button>' : '<button class="btn" data-buy="' + it.id + '">' + priceHtml(it.price) + '</button>'; h += '<div class="item' + (it.on ? ' is-on' : '') + '"><canvas data-draw="' + it.draw + '"></canvas><h3>' + it.name + '</h3><p>' + it.desc + '</p>' + btn + '</div>'; }
    });
    grid.innerHTML = h;
    $$('#s-grid canvas').forEach(drawPreview);
    $('#s-docs').textContent = fmt(save.docs); $('#m-docs').textContent = fmt(save.docs);
  }
  function drawPreview(c) {
    var w = c.clientWidth || 200, hh = c.clientHeight || 96, dpr = Math.min(window.devicePixelRatio || 1, 2); c.width = w * dpr; c.height = hh * dpr;
    var g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); var d = c.getAttribute('data-draw').split(':');
    if (d[0] === 'icon') { g.translate(w / 2, hh / 2); icon(g, d[1], 2.2); return; }
    var look = d[0] === 'char' ? CHARS[d[1]].look : lookFor(), fit = d[0] === 'fit' ? d[1] : (d[0] === 'char' ? (save.char === d[1] ? save.fit : 'none') : save.fit);
    g.translate(w / 2 - 6, hh - 6); g.scale(0.62, 0.62); drawRunner(g, look, 'idle', 0.9, 0.3, fit);
  }
  function tryBuy(id) {
    var parts2 = id.split(':'), price = 0;
    if (parts2[0] === 'up') price = UP_COST[save.up[parts2[1]] || 0];
    else if (id === 'shoes') price = 1500;
    else if (parts2[0] === 'char') price = CHARS[parts2[1]].price;
    else if (parts2[0] === 'fit') price = FITS[parts2[1]];
    if (save.docs < price) { toast(t('needMore', { n: fmt(price - save.docs) })); SFX.ui(); return; }
    save.docs -= price;
    if (parts2[0] === 'up') save.up[parts2[1]] = (save.up[parts2[1]] || 0) + 1;
    else if (id === 'shoes') save.shoes = true;
    else if (parts2[0] === 'char') { save.chars[parts2[1]] = true; save.char = parts2[1]; P.look = lookFor(); }
    else if (parts2[0] === 'fit') { save.fits[parts2[1]] = true; save.fit = parts2[1]; }
    persist(); SFX.pw(); toast(t('bought')); renderShop(); updateMenu();
  }
  function useItem(id) { var p2 = id.split(':'); if (p2[0] === 'char') { save.char = p2[1]; P.look = lookFor(); } else save.fit = p2[1]; persist(); SFX.ui(); renderShop(); }
  /* ---------- daily gift ---------- */
  var GIFTS = [100, 150, 200, 300, 400, 600, 1000];
  function today() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function yesterday() { var d = new Date(Date.now() - 864e5); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function giftClaimed() { return save.gift.last === today(); }
  function openGift() {
    var claimed = giftClaimed(), streak = claimed ? save.gift.streak : (save.gift.last === yesterday() ? save.gift.streak % 7 + 1 : 1);
    $('#g-amount').textContent = '+' + fmt(GIFTS[streak - 1]);
    var dh = ''; for (var i = 1; i <= 7; i++) dh += '<i class="' + (i <= streak ? 'on' : '') + '"></i>'; $('#g-days').innerHTML = dh;
    $('#g-text').textContent = claimed ? t('giftDone') : t('giftText', { d: streak });
    $('#b-claim').disabled = claimed; $('#b-claim').dataset.streak = streak;
    var c = $('#g-cv'), g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.translate(180, 260); g.scale(1.4, 1.4); drawAlpaca(g, 0.4, '#f7f3ea', false); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(110, 120); folderShape(g, 2.4);
    show('gift');
  }
  function claimGift() {
    if (giftClaimed()) return; var s = +$('#b-claim').dataset.streak || 1; save.gift = { last: today(), streak: s }; save.docs += GIFTS[s - 1]; persist(); SFX.pub(); toast('+' + fmt(GIFTS[s - 1])); openGift(); updateMenu();
  }

  /* ---------- flow ---------- */
  function startRun() {
    auInit(); SFX.ui(); hidePanels(); $('#menu').classList.remove('on'); $('#back').style.display = 'none';
    newRun(); state = 'play'; $('#hud').classList.add('on'); buildEv(); buildPw(); updHud(); auVol();
    comboUi(true); $('#h-fever').classList.remove('on'); var rec = $('#h-rec'); rec.classList.remove('new'); rec.textContent = R.recX ? (R.flagName ? R.flagName + ' · ' + fmt(R.recBest) + ' m' : t('recHud', { n: fmt(R.recBest) })) : ''; rec.hidden = !R.recX;
    setTimeout(function () { if (state === 'play') { floatText(P.x - 200, -190, t('runCody'), '#f4c430'); } }, 300);
  }
  function quiet() { toastQ = []; toastBusy = false; clearTimeout(toastT); ['#toast', '#news', '#banner'].forEach(function (s) { $(s).classList.remove('on'); }); }
  function pause() { if (state !== 'play') return; state = 'pause'; quiet(); renderMis($('#p-miss'), true); show('pause'); auVol(); }
  function resume() { if (state !== 'pause') return; hidePanels(); state = 'play'; last = 0; auVol(); }
  function toMenu() { netReset(); hidePanels(); state = 'menu'; R = null; obs = []; items = []; border = null; curBiome = 0; prevBiome = 0; blendU = 1; P.look = lookFor(); $('#hud').classList.remove('on'); $('#menu').classList.add('on'); $('#back').style.display = ''; updateMenu(); auVol(); }

  function bind() {
    $('#b-play').addEventListener('click', function () { NET.mode = null; NET.ghost = null; startRun(); });
    $('#b-again').addEventListener('click', startRun);
    $('#b-home').addEventListener('click', function () { SFX.ui(); toMenu(); });
    $('#b-pause').addEventListener('click', function (e) { e.stopPropagation(); pause(); });
    $('#b-resume').addEventListener('click', resume);
    $('#b-quit').addEventListener('click', function () { if (NET.mode === 'live' && R && !R.over) { SFX.ui(); hidePanels(); endRun(); return; } SFX.ui(); var b = R && !R.over ? bank() : null; toMenu(); if (b && b.gained) toast('+' + fmt(b.gained) + ' · ' + t('docsLbl')); });
    $('#b-missions').addEventListener('click', function () { auInit(); SFX.ui(); ensureMissions(); renderMis($('#mi-list'), false); $('#mi-lvl').textContent = 'x' + save.level; $('#mi-text').textContent = t('lvlText', { r: rankName(save.level) }); renderArch(); show('missions'); });
    $('#b-shop').addEventListener('click', function () { auInit(); SFX.ui(); show('shop'); renderShop('up'); });
    $('#b-team').addEventListener('click', function () { auInit(); SFX.ui(); show('shop'); renderShop('team'); });
    $('#b-settings').addEventListener('click', function () { auInit(); SFX.ui(); show('settings'); });
    $('#b-gift').addEventListener('click', function () { auInit(); SFX.ui(); openGift(); });
    $('#b-claim').addEventListener('click', claimGift);
    netBind();
    $('#b-revive').addEventListener('click', doRevive);
    $('#b-norev').addEventListener('click', function () { SFX.ui(); if (state === 'revive') endRun(); });
    $('#o-next').addEventListener('click', function (e) { var b = e.target.closest('[data-shop]'); if (!b) return; SFX.ui(); toMenu(); show('shop'); renderShop(b.getAttribute('data-shop')); });
    $$('[data-close]').forEach(function (b) { b.addEventListener('click', function () { SFX.ui(); hidePanels(); updateMenu(); }); });
    $$('.tab').forEach(function (b) { b.addEventListener('click', function () { SFX.ui(); renderShop(b.getAttribute('data-tab')); }); });
    $('#s-grid').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.dataset.buy) tryBuy(b.dataset.buy); else if (b.dataset.use) useItem(b.dataset.use); });
    var tm = $('#t-music'), ts = $('#t-sfx');
    tm.setAttribute('aria-checked', String(save.music)); ts.setAttribute('aria-checked', String(save.sfx));
    tm.addEventListener('click', function () { save.music = !save.music; tm.setAttribute('aria-checked', String(save.music)); persist(); auInit(); auVol(); });
    ts.addEventListener('click', function () { save.sfx = !save.sfx; ts.setAttribute('aria-checked', String(save.sfx)); persist(); auInit(); auVol(); SFX.ui(); });
    $$('.seg [data-lang]').forEach(function (b) { b.addEventListener('click', function () { lang = b.getAttribute('data-lang'); try { localStorage.setItem('sf-lang', lang); } catch (e) {} SFX.ui(); applyText(); }); });
    $('#b-reset').addEventListener('click', function () { if (window.confirm(t('resetConfirm'))) { var keep = { music: save.music, sfx: save.sfx }; save = fresh(); save.music = keep.music; save.sfx = keep.sfx; ensureMissions(); persist(); P.look = lookFor(); updateMenu(); hidePanels(); } });
    // game input
    var ptrs = {};
    cv.addEventListener('pointerdown', function (e) {
      if (state !== 'play') return; e.preventDefault(); auInit();
      var right = e.clientX > W / 2; ptrs[e.pointerId] = right ? 'j' : 's';
      if (right) pressJump(); else pressSlide();
    });
    function up(e) { var k = ptrs[e.pointerId]; if (!k) return; delete ptrs[e.pointerId]; if (k === 'j') releaseJump(); else releaseSlide(); }
    window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    var keys = {};
    window.addEventListener('keydown', function (e) {
      var k = e.key;
      if (state === 'revive') { if (k === 'Escape') endRun(); return; }
      if (state === 'menu' && !openPanel && (k === 'Enter' || k === ' ')) { e.preventDefault(); startRun(); return; }
      if (state === 'over' && (k === 'Enter' || k === ' ')) { e.preventDefault(); startRun(); return; }
      if (k === 'Escape' && openPanel && state === 'menu') { hidePanels(); updateMenu(); return; }
      if ((k === 'p' || k === 'P' || k === 'Escape') && state === 'play') { pause(); return; }
      if ((k === 'p' || k === 'P' || k === 'Escape') && state === 'pause') { resume(); return; }
      if (state !== 'play' || keys[k]) return;
      if (k === ' ' || k === 'ArrowUp' || k === 'w' || k === 'W') { e.preventDefault(); keys[k] = 1; pressJump(); }
      else if (k === 'ArrowDown' || k === 's' || k === 'S') { e.preventDefault(); keys[k] = 1; pressSlide(); }
    });
    window.addEventListener('keyup', function (e) {
      var k = e.key; if (!keys[k]) return; delete keys[k];
      if (k === ' ' || k === 'ArrowUp' || k === 'w' || k === 'W') releaseJump(); else if (k === 'ArrowDown' || k === 's' || k === 'S') releaseSlide();
    });
    D.addEventListener('visibilitychange', function () { if (D.hidden) { pause(); if (AU.c && AU.c.state === 'running') AU.c.suspend(); } else if (AU.c && (save.music || save.sfx)) AU.c.resume(); });
    window.addEventListener('blur', function () { pause(); });
    window.addEventListener('resize', function () { resize(); });
    D.addEventListener('touchmove', function (e) { if (state === 'play') e.preventDefault(); }, { passive: false });
  }

  /* ================= boot ================= */
  resize(); ensureMissions(); bind(); applyText();
  P.look = lookFor();
  var fontsReady = D.fonts && D.fonts.load ? Promise.all([D.fonts.load('400 24px Anton'), D.fonts.load('700 16px Inter')]).catch(function () {}) : Promise.resolve();
  fontsReady.then(function () { $('#loading').classList.add('off'); cache = {}; });
  setTimeout(function () { $('#loading').classList.add('off'); }, 2500);
  requestAnimationFrame(frame);
  window.__sf = { get net() { return NET; }, get state() { return state; }, get R() { return R; }, get obs() { return obs; }, get items() { return items; }, P: P, save: function () { return save; }, start: startRun, jump: pressJump, release: releaseJump, slide: pressSlide, unslide: releaseSlide, give: function (k) { if (R) { if (k === 'moto') { P.ride = POW.moto(0); givePower('moto'); R.pwMax.moto = P.ride; R.pw.moto = P.ride; } else givePower(k); } }, setTod: function (v) { tod = v; }, fever: function () { if (R) publish(); }, caught: function () { if (R) caught(); }, get flash() { return flash; }, get rvT() { return rvT; }, gen: function (n) { var keep = rnd; rnd = grnd; try { for (var i = 0; i < n; i++) pattern(); } finally { rnd = keep; } }, setDist: function (m) { if (R) { P.x = m * UNIT_M; genX = P.x + 900; obs = []; items = []; } } };
})();

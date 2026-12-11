(() => {
  const {names, colors, icon, models} = window.atlas;
  const root = document.querySelector('#app');
  const dialog = document.querySelector('#modal');
  const modalBody = document.querySelector('#modal-body');
  const storageKey = 'mittelalter-lernchallenge-v1';
  const lines = input => input.trim().split(/^#\s*$/m).slice(1).map(group => group.trim().split('\n'));
  const cards = lines(window.cardText).flatMap((group,t) => group.map((line,i) => {
    const [question, answer] = line.split('|');
    return {t, id:t+'c'+i, question, answer};
  }));
  const questions = lines(window.quizText).flatMap((group,t) => group.map((line,i) => {
    const [type,level,prompt,raw,note,media] = line.split('|');
    const [good,bad] = raw.split('~');
    const first = good.split(';');
    const correct = type === 'p' ? first.map(pair => pair.split('=')) : type === 'm' || type === 'o' ? first : first.slice(0,1);
    const options = type === 'm' ? first.concat(bad.split(';')) : type === 't' ? ['Richtig','Falsch'] : first;
    return {t,id:t+'q'+i,type,level:Number(level),prompt,note,media,correct,options};
  }));
  const getCard = id => cards.find(item => item.id === id);
  const getQuestion = id => questions.find(item => item.id === id);
  const fresh = () => ({cards:{}, quiz:{}, records:{}, awards:[], badges:true, run:null});
  let state = fresh(), storageOK = true;
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved) state = {...fresh(),...saved};
  } catch { storageOK = false; }
  let level = 0;

  let previousResult = null;
  const e = v => String(v ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
  const button = (label, action, attrs='') => '<button data-do="'+action+'" '+attrs+'>'+label+'</button>';
  const topicStyle = t => 'style="--topic-ink:'+colors[t][0]+';--topic-bg:'+colors[t][1]+'"';
  const bar = (value,max,label) => '<progress class="progress" value="'+value+'" max="'+Math.max(max,1)+'" aria-label="'+label+'"></progress>';
  const theme = (t,html) => '<div class="topic" '+topicStyle(t)+'>'+html+'</div>';
  const shuffle = values => {
    const copy = [...values];
    for (let i=copy.length-1;i>0;i--) {
      const j = Math.floor(Math.random()*(i+1));
      [copy[i],copy[j]] = [copy[j],copy[i]];
    }
    return copy;
  };
  function save() {
    try { localStorage.setItem(storageKey,JSON.stringify(state)); }
    catch { storageOK = false; }
  }
  function stats(t) {
    const c = cards.filter(item => item.t === t);
    const q = questions.filter(item => item.t === t);
    return {
      known:c.filter(item => state.cards[item.id] === 2).length,
      seen:c.filter(item => item.id in state.cards).length,
      right:q.filter(item => state.quiz[item.id]?.last === true).length,
      wrong:q.filter(item => state.quiz[item.id]?.last === false).length
    };
  }
  const missed = () => questions.filter(q => state.quiz[q.id]?.last === false);
  const unsure = () => cards.filter(c => c.id in state.cards && state.cards[c.id] < 2);
  const currentPage = () => (location.hash.slice(1).split('-')[0] || 'start');
  function go(hash) {
    if (location.hash === '#'+hash) render(true);
    else location.hash = hash;
  }
  function modal(title,html) {
    modalBody.innerHTML = '<h2 id="modal-title">'+title+'</h2>'+html;
    if (!dialog.open) dialog.showModal();
  }
  const namesOf = list => list.length ? list.join(', ') : '—';
  function home() {
    const mastered = names.filter((_,t) => stats(t).known === 8 && stats(t).wrong === 0);
    const review = names.filter((_,t) => stats(t).seen > stats(t).known || stats(t).wrong);
    const known = cards.filter(c => state.cards[c.id] === 2).length;
    const run = state.run;
    return '<div class="home"><section class="hero"><h1>MITTELALTER<span>Deine Lernchallenge</span></h1><p>Entdecke das Mittelalter und mach dich fit für deine Geschichtsklassenarbeit!</p>'+
      (run ? '<a class="button primary" href="#'+run.module+'-runde">Runde fortsetzen →</a>' : '<a class="button quiet" href="#atlas">Atlas entdecken →</a>')+
      '</section><section class="home-menu" aria-label="Lernmodule"><a class="module" href="#karten">'+icon(8)+'<span><strong>Interaktive Lernkarten</strong><small>Entdecke und wiederhole dein Wissen!</small></span><b>→</b></a>'+
      '<a class="module" href="#quiz">'+icon(0)+'<span><strong>Mittelalter-Quiz</strong><small>Teste dein Wissen und werde Mittelalter-Profi!</small></span><b>→</b></a>'+
      '<div class="panel mini"><div class="cluster"><strong>Dein Lernfortschritt</strong><small>'+known+' / '+cards.length+' sicher</small></div>'+bar(known,cards.length,'Sichere Lernkarten')+
      '<small title="'+e(namesOf(mastered))+'">Beherrscht '+mastered.length+' / 9 · Wiederholen '+review.length+' / 9</small>'+
      '<div class="actions">'+button('Auswertung','report')+button('Wiederholen','mixed',unsure().length+missed().length?'':'disabled')+'</div></div></section></div>'+
      (storageOK?'':'<p class="notice">Der Browser lässt derzeit keine dauerhafte Speicherung zu.</p>');
  }
  function tiles(selection,action,showStats) {
    return '<div class="topics">'+names.map((name,t) => {
      const s = stats(t);
      const detail = showStats === 'cards' ? s.known+' / 8 sicher' : showStats === 'quiz' ? s.right+' / 10 richtig' : '';
      return button(icon(t)+'<span>'+name+(detail?'<small>'+detail+'</small>':'')+'</span>',action,
        'class="topic topic-tile" '+topicStyle(t)+' data-i="'+t+'" aria-pressed="'+(selection===t)+'"');
    }).join('')+'</div>';
  }
  function cardMenu() {
    const resume = state.run?.module === 'karten' ? '<a class="button quiet" href="#karten-runde">Fortsetzen</a>' : '';
    return '<div class="stack"><div class="cluster"><h1>Interaktive Lernkarten</h1>'+resume+'</div>'+
      '<div class="actions">'+button('Alle Themen mischen','cards-all','class="primary"')+
      button('Unsichere Karten ('+unsure().length+')','cards-review',unsure().length?'':'disabled')+'</div>'+
      tiles(-1,'cards-topic','cards')+'</div>';
  }
  function quizMenu() {
    const resume = state.run?.module === 'quiz' ? '<a class="button quiet" href="#quiz-runde">Fortsetzen</a>' : '';
    return '<div class="stack"><div class="cluster"><h1>Mittelalter-Quiz</h1>'+resume+'</div><div class="cluster">'+
      ['Alle Stufen','Lehrling','Geselle','Meister'].map((l,i)=>button(l,'level','data-i="'+i+'" aria-pressed="'+(i===level)+'"')).join('')+'</div>'+
      '<div class="actions">'+[['Schnellquiz · 10',10],['Training · 20',20],['Challenge · 30',30],['Fehlertraining · '+missed().length,0]].map(([l,n])=>button(l,'quiz-mode','data-i="'+n+'" '+(!n&&!missed().length?'disabled':''))).join('')+'</div>'+
      tiles(-1,'quiz-topic','quiz')+'</div>';
  }
  function startCards(pool,title,mixed=false) {
    if (!pool.length) return;
    const difficult = shuffle(pool.filter(c => state.cards[c.id] < 2));
    const deck = shuffle(pool).map(c => c.id).concat(difficult.map(c => c.id));
    if (deck.length > 1 && deck.at(-1) === deck.at(-2)) {
      const i = deck.findIndex(id => id !== deck.at(-1));
      if (i !== -1) [deck[i],deck[deck.length-1]] = [deck.at(-1),deck[i]];
    }
    state.run = {module:'karten',title,deck,index:0,back:false,ratings:{},extra:{},mixed};
    save();
    go('karten-runde');
  }
  function cardRound(run) {
    const c = getCard(run.deck[run.index]);
    const rating = state.cards[c.id];
    const adjectives = ['Das muss ich noch lernen','Fast gewusst','Das wusste ich'];
    return theme(c.t,'<section class="round"><div class="meta"><span>'+names[c.t]+' · '+(run.index+1)+' / '+run.deck.length+'</span><span>'+stats(c.t).known+' / 8 sicher</span></div>'+
      bar(run.index+1,run.deck.length,'Position im Kartenstapel')+
      button(icon(c.t)+'<span><span class="kicker">'+(run.back?'Antwort':'Frage')+'</span><strong>'+e(run.back?c.answer:c.question)+'</strong><span class="small">'+(run.back?'Antippen für die Frage':'Antippen zum Umdrehen')+'</span></span>','flip','class="card '+(run.back?'answer':'')+'" aria-pressed="'+run.back+'"')+
      '<div class="rating actions">'+button('←','card-prev','class="step" aria-label="Vorherige Karte" '+(run.index===0?'disabled':''))+
      adjectives.map((l,i)=>button(l,'rate','data-i="'+i+'" '+(!run.back?'disabled':' class="rating-button"')+(rating===i&&run.back?' aria-pressed="true"':''))).join('')+
      button(run.index+1===run.deck.length?'✓':'→','card-next','class="step" aria-label="'+(run.index+1===run.deck.length?'Runde abschließen':'Nächste Karte')+'"')+'</div></section>');
  }
  function startQuiz(pool,count,title) {
    if (!pool.length) return;
    const deck = shuffle(pool).slice(0,count).map(q => q.id);
    state.run = {module:'quiz',title,deck,index:0,results:{}};
    setupQuestion(state.run);
    save();
    go('quiz-runde');
  }
  function setupQuestion(run) {
    const q = getQuestion(run.deck[run.index]);
    run.options = shuffle(q.type==='p' ? q.correct.map((_,i)=>i) : q.options);
    if ((q.type==='p' || q.type==='o') && run.options.every((x,i)=>x===(q.type==='p'?i:q.correct[i]))) run.options.push(run.options.shift());
    run.selected = [];
    run.pairs = {};
    run.left = null;
    run.feedback = null;
  }
  const typeNames = {c:'Auswahl',g:'Lückentext',t:'Richtig oder falsch',m:'Mehrfachauswahl',o:'Reihenfolge',p:'Zuordnung',i:'Bildaufgabe',l:'Beschriften',s:'Quellen- und Fallarbeit'};
  const getScore = run => Object.values(run.results).filter(Boolean).length;
  function figure(q) {
    if (q.media==='woodcut') return window.atlas.woodcut();
    return q.type === 's' ? '<p>'+e(q.media)+'</p>' :
      models[q.media]().replace(/<text[^>]*>Handgang<\/text>/,'')+'<p class="small">Moderne Darstellung</p>';
  }
  function quizRound(run) {
    const q = getQuestion(run.deck[run.index]);
    const isVisual = Boolean(q.media);
    const levelName = ['','Lehrling','Geselle','Meister'][q.level];
    const header = '<div class="meta"><span>'+names[q.t]+' · '+levelName+'</span><span>'+(run.index+1)+' / '+run.deck.length+' · '+getScore(run)+' Punkte</span></div>'+bar(run.index+1,run.deck.length,'Quizfortschritt');
    let body;
    if (run.feedback) {
      body = '<div class="feedback panel stack" tabindex="-1" id="feedback"><strong class="'+(run.feedback.ok?'correct':'incorrect')+'">'+
        (run.feedback.ok?'✓ Richtig!':'Noch nicht ganz.')+'</strong><p class="solution">Lösung · '+e(run.feedback.solution)+'</p><p>'+e(q.note)+'</p>'+
        '<div class="actions">'+(isVisual?button('Material ansehen','zoom'):'')+button(run.index===run.deck.length-1?'Zur Auswertung →':'Weiter →','next-q','class="primary"')+'</div></div>';
    } else {
      body = '<div class="quiz-body '+(isVisual?'split':'')+'">'+
        (isVisual?'<div class="panel source"><div class="source-content" tabindex="0" aria-label="Material">'+figure(q)+'</div>'+button('Vergrößern','zoom','class="zoom quiet"')+'</div>':'')+
        '<div class="quiz-answers"><span class="kicker">'+typeNames[q.type]+'</span><p class="quiz-prompt">'+e(q.prompt)+'</p>'+answers(q,run)+'</div></div>';
    }
    return theme(q.t,'<section class="quiz">'+header+body+'</section>');
  }
  function answers(q,run) {
    const check = disabled => button('Prüfen','check','class="primary" '+(disabled?'disabled':''));
    if (q.type==='p') {
      return '<div class="match"><div>'+q.correct.map(([a],i)=>{
        const value = run.pairs[i];
        return button(e(a)+(value!==undefined?' · '+(run.options.indexOf(value)+1):''),'pair-left','data-i="'+i+'" aria-pressed="'+(run.left===i)+'"');
      }).join('')+'</div><div>'+run.options.map((i,n)=>button((n+1)+' · '+e(q.correct[i][1]),'pair-right','data-i="'+i+'" '+(run.left===null?'disabled':''))).join('')+'</div></div>'+check(Object.keys(run.pairs).length!==q.correct.length);
    }
    if (q.type==='o') {
      return '<ol class="order">'+run.options.map((value,i)=>'<li><span>'+(i+1)+'. '+e(value)+'</span>'+
        button('↑','up','data-i="'+i+'" aria-label="Ereignis '+(i+1)+' nach oben" '+(!i?'disabled':''))+
        button('↓','down','data-i="'+i+'" aria-label="Ereignis '+(i+1)+' nach unten" '+(i===run.options.length-1?'disabled':''))+'</li>').join('')+'</ol>'+check(false);
    }
    return '<div class="options">'+run.options.map((value,i)=>button(e(value),'answer','data-i="'+i+'" '+(q.type==='m'?'aria-pressed="'+run.selected.includes(value)+'"':''))).join('')+'</div>'+(q.type==='m'?check(!run.selected.length):'');
  }
  function checkQuiz(run,q,answer) {
    let ok,solution;
    if (q.type==='p') {
      ok = q.correct.every((_,i)=>run.pairs[i]===i);
      solution = q.correct.map(pair=>pair.join(' → ')).join(' · ');
    } else if (q.type==='o') {
      ok = q.correct.every((v,i)=>run.options[i]===v);
      solution = q.correct.join(' → ');
    } else if (q.type==='m') {
      ok = q.correct.length===run.selected.length && q.correct.every(v=>run.selected.includes(v));
      solution = q.correct.join(' · ');
    } else {
      ok = answer===q.correct[0];
      solution = q.correct[0];
    }
    run.results[q.id] = ok;
    run.feedback = {ok,solution};
    const tally = state.quiz[q.id] ?? {right:0,wrong:0};
    tally[ok?'right':'wrong']++;
    tally.last = ok;
    state.quiz[q.id] = tally;
    save();
    render();
    document.querySelector('#feedback').focus();
  }
  const badgeDefinitions = [
    ['Königliche Beraterin',0],['Meisterin der Lehnspyramide',2],['Klosterexpertin',6],
    ['Meisterin der Dreifelderwirtschaft',7],['Quellenprofi',8]
  ];
  function updateAwards(score,total) {
    if (!state.badges) return [];
    const candidates = badgeDefinitions.filter(([,t])=>{ const s=stats(t); return s.known>=6 && s.right>=3; }).map(([name])=>name);
    if (Object.values(state.quiz).filter(r=>r.last).length>=15) candidates.push('Mittelalter-Detektivin');
    if (total===30 && score>=24) candidates.push('Mittelalter-Champion');
    const earned = candidates.filter(name=>!state.awards.includes(name));
    state.awards.push(...earned);
    return earned;
  }
  function finish(run) {
    const isQuiz = run.module==='quiz', total = run.deck.length, score = isQuiz ? getScore(run) : 0;
    const record = run.title+' · '+total+' Fragen';
    if (isQuiz) state.records[record] = Math.max(state.records[record]??0,score);
    previousResult = {...run,total,score,best:state.records[record],earned:updateAwards(score,isQuiz?total:0)};
    state.run = null;
    save();
    go(run.module+'-auswertung');
  }
  function results(run) {
    const quiz = run.module==='quiz';
    const rows = new Map();
    if (quiz) run.deck.forEach(id=>{
      const t = getQuestion(id).t, row = rows.get(t) ?? {ok:0,n:0};
      row.n++; row.ok += Number(run.results[id]); rows.set(t,row);
    });
    const weak = [...rows].filter(([,v])=>v.ok<v.n).map(([t])=>names[t]);
    const ratings = Object.values(run.ratings??{});
    return '<div class="stack"><span class="kicker">'+e(run.title)+'</span><h1>Runde geschafft!</h1>'+
      (quiz?'<p>'+run.score+' / '+run.total+' Punkte · Bestleistung '+run.best+'</p><div class="report panel">'+
        [...rows].map(([t,v])=>'<div class="report-row"><strong>'+names[t]+'</strong><span>'+v.ok+' / '+v.n+' richtig</span></div>').join('')+'</div>'+
        (weak.length?'<p>Zum Wiederholen: '+e(weak.join(', '))+'</p>':'<p>Alle Aufgaben dieser Runde gelöst.</p>') :
        '<p>'+ratings.length+' Karten bewertet · '+ratings.filter(v=>v===2).length+' sicher · '+ratings.filter(v=>v!==2).length+' zum Wiederholen</p>')+
      (run.earned.length?'<p class="cluster">'+run.earned.map(a=>'<span class="badge new">✧ '+e(a)+'</span>').join('')+'</p>':'')+
      '<div class="actions"><a class="button" href="#'+run.module+'">Neue Runde</a>'+
      button(run.mixed&&missed().length?'Weiter zum Fehlertraining →':'Wiederholen','mixed',unsure().length+missed().length?'class="primary"':'disabled')+'</div></div>';
  }
  function report() {
    const rows = names.map((n,t)=>{
      const s = stats(t);
      const todo = s.wrong || s.seen>s.known ? ' · Wiederholen' : s.known===8 ? ' · Karten sicher' : '';
      return '<div class="report-row"><strong>'+n+'</strong><small>'+s.known+'/8 Karten sicher · '+s.right+'/10 Quiz richtig'+todo+'</small></div>';
    }).join('');
    modal('Dein Lernfortschritt','<div class="report">'+rows+'</div>'+
      (Object.keys(state.records).length?'<h3>Persönliche Bestleistungen</h3><div>'+Object.entries(state.records).map(([k,v])=>'<div class="report-row"><span>'+e(k)+'</span><strong>'+v+' Punkte</strong></div>').join('')+'</div>':'')+
      (state.badges?'<p class="cluster">'+(state.awards.length?state.awards.map(a=>'<span class="badge">✧ '+e(a)+'</span>').join(''):'Auszeichnungen erhältst du für sichere Karten und gelöste Quizfragen.')+'</p>':'')+
      '<div class="actions">'+button(state.badges?'Auszeichnungen ausblenden':'Auszeichnungen einschalten','badges')+button('Fortschritt zurücksetzen','reset')+'</div>'+
      '<p><a href="#quellen" data-do="sources">Quellen und Bildnachweise</a></p>');
  }
  function sources() {
    modal('Quellen und Bildnachweise', '<p>Die Schaubilder und die Landschaft sind moderne, selbst gezeichnete SVGs. Das Digitalisat des Holzschnitts von 1492 ist gemeinfrei. Die App kennzeichnet sinngemäße Zusammenfassungen historischer Texte als Paraphrasen.</p><ul>'+
      '<li><a target="_blank" rel="noopener noreferrer" href="https://uni-tuebingen.de/pt/fakultaeten/philosophische-fakultaet/fachbereiche/geschichtswissenschaft/studium/online-tutorium/zeitleiste/">Universität Tübingen</a> · mittelalterliche Geschichte</li>'+
      '<li><a target="_blank" rel="noopener noreferrer" href="https://www.dhm.de/mediathek/web/full/der-rhein-von-basel-bis-koblenz/chronologie-der-deutsch-franzoesischen-geschichte/strassburger-eide/">Deutsches Historisches Museum</a> · Reichsteilung</li>'+
      '<li><a target="_blank" rel="noopener noreferrer" href="https://commons.wikimedia.org/wiki/File:Three-estates-prognosticatio-lichtenberger-mainz-1492.jpg">Münchener Digitalisierungszentrum / Wikimedia Commons</a> · Holzschnitt zur Ständeordnung, Ausgabe 1492</li>'+
      '<li><a target="_blank" rel="noopener noreferrer" href="https://data.mgh.de/databases/clavis/wiki/index.php/Dictatus_papae">Monumenta Germaniae Historica</a> · Dictatus Papae, 1075</li>'+
      '<li><a target="_blank" rel="noopener noreferrer" href="https://archive.osb.org/rb/text/toc.html">Regula Benedicti</a> · Kapitelzählung und Regeltext</li>'+
      '<li><a target="_blank" rel="noopener noreferrer" href="https://www.e-codices.unifr.ch/de/list/one/csg/1092">St. Galler Klosterplan</a> · Digitalisat des historischen Plans</li>'+
      '<li><a target="_blank" rel="noopener noreferrer" href="https://www.historisches-lexikon-bayerns.de/Lexikon/Dreifelderwirtschaft">Historisches Lexikon Bayerns</a> · Dreifelderwirtschaft</li>'+
      '<li><a target="_blank" rel="noopener noreferrer" href="https://digi.ub.uni-heidelberg.de/bpd/glanzlichter/sachsenspiegel.html">Universitätsbibliothek Heidelberg</a> · Bilderhandschrift des Sachsenspiegels</li></ul>');
  }
  const atlasUI = window.makeAtlasUI({button,theme,tiles,e});
  function render(focus=false) {
    const page = currentPage(), hash = location.hash;
    document.querySelectorAll('nav a').forEach(a=>{
      if (a.hash==='#'+page) a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    });
    if (page==='karten' || page==='quiz') {
      if (hash.endsWith('-runde') && state.run?.module===page) root.innerHTML = page==='karten' ? cardRound(state.run) : quizRound(state.run);
      else if (hash.endsWith('-auswertung') && previousResult?.module===page) root.innerHTML = results(previousResult);
      else root.innerHTML = page==='karten' ? cardMenu() : quizMenu();
    } else root.innerHTML = page==='atlas' ? atlasUI.render() : home();
    if (focus) {
      window.scrollTo(0,0);
      const heading = root.querySelector('h1,h2,.card,.quiz-prompt,#feedback');
      if (heading) { if (!heading.matches('button')) heading.tabIndex=-1; heading.focus({preventScroll:true}); }
    }
  }
  function nextCard(run,offset=1) {
    if (run.index+offset>=run.deck.length) { finish(run); return; }
    run.index += offset;
    run.back = false;
    save();
    render();
    root.querySelector('.card')?.focus({preventScroll:true});
  }
  function nextQuestion(run) {
    if (++run.index>=run.deck.length) { finish(run); return; }
    setupQuestion(run);
    save();
    render(true);
  }
  const full = document.querySelector('#full');
  full.hidden = !document.fullscreenEnabled;
  full.onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch { full.hidden = true; }
  };
  document.addEventListener('fullscreenchange',()=>full.setAttribute('aria-pressed',String(Boolean(document.fullscreenElement))));
  document.addEventListener('click',event=>{
    const trigger = event.target.closest('[data-do]');
    if (!trigger) return;
    event.preventDefault();
    const action = trigger.dataset.do, i = Number(trigger.dataset.i), run = state.run;
    const q = run?.module==='quiz' ? getQuestion(run.deck[run.index]) : null;
    const repaint = () => {
      save(); render();
      const selector = '[data-do="'+action+'"]'+(Number.isFinite(i)?'[data-i="'+i+'"]':'');
      root.querySelector(selector)?.focus({preventScroll:true});
    };
    switch(action) {
      case 'report': report(); break;
      case 'sources': sources(); break;
      case 'badges': state.badges=!state.badges; save(); report(); break;
      case 'reset': modal('Fortschritt zurücksetzen?','<p>Runden, Bewertungen, Bestleistungen und Auszeichnungen auf diesem Gerät werden gelöscht.</p><div class="actions">'+button('Abbrechen','report')+button('Jetzt zurücksetzen','reset-confirm','class="primary"')+'</div>'); break;
      case 'reset-confirm': state=fresh(); previousResult=null; save(); dialog.close(); go('start'); break;
      case 'cards-all': startCards(cards,'Alle Themen'); break;
      case 'cards-topic': startCards(cards.filter(c=>c.t===i),names[i]); break;
      case 'cards-review': startCards(unsure(),'Unsichere Karten'); break;
      case 'mixed': {
        const pool = missed();
        if (previousResult?.mixed && currentPage()==='karten' && pool.length) startQuiz(pool,pool.length,'Fehlertraining');
        else if (unsure().length) startCards(unsure(),'Persönliche Wiederholung',pool.length>0);
        else startQuiz(pool,pool.length,'Fehlertraining');
        break;
      }
      case 'flip': run.back=!run.back; repaint(); break;
      case 'card-prev': nextCard(run,-1); break;
      case 'card-next': nextCard(run); break;
      case 'rate': {
        const id=run.deck[run.index];
        state.cards[id]=i; run.ratings[id]=i;
        if (i<2 && !run.extra[id] && !run.deck.slice(run.index+1).includes(id)) {
          run.extra[id]=true;
          run.deck.splice(Math.min(run.index+4,run.deck.length),0,id);
        }
        nextCard(run); break;
      }
      case 'level': level=i; repaint(); break;
      case 'quiz-mode': {
        const filtered = questions.filter(q=>!level||q.level===level);
        if (!i) startQuiz(missed(),missed().length,'Fehlertraining');
        else startQuiz(filtered,i,['Schnellquiz','Trainingsrunde','Mittelalter-Challenge'][i/10-1]+(level?' · '+['','Lehrling','Geselle','Meister'][level]:'')); break;
      }
      case 'quiz-topic': {
        const filtered=questions.filter(q=>q.t===i && (!level||q.level===level));
        startQuiz(filtered,filtered.length,names[i]+(level?' · '+['','Lehrling','Geselle','Meister'][level]:'')); break;
      }
      case 'answer': {
        const answer=run.options[i];
        if (q.type==='m') { run.selected=run.selected.includes(answer)?run.selected.filter(v=>v!==answer):[...run.selected,answer]; repaint(); }
        else checkQuiz(run,q,answer);
        break;
      }
      case 'check': checkQuiz(run,q); break;
      case 'pair-left': run.left=i; repaint(); break;
      case 'pair-right':
        for (const [left,right] of Object.entries(run.pairs)) if (right===i) delete run.pairs[left];
        run.pairs[run.left]=i; run.left=null; repaint();
        root.querySelector('[data-do="check"]:not(:disabled),[data-do="pair-left"]')?.focus();
        break;
      case 'up':
      case 'down': {
        const dest=i+(action==='up'?-1:1);
        [run.options[dest],run.options[i]]=[run.options[i],run.options[dest]];
        repaint(); break;
      }
      case 'next-q': nextQuestion(run); break;
      case 'zoom': modal(q.type==='s'?'Material':'Schaubild',figure(q)); break;
      default: if (atlasUI.handle(action,i)) repaint();
    }
  });
  root.addEventListener('change',event=>{
    if (event.target.id!=='atlas-picker') return;
    atlasUI.handle('atlas-topic',Number(event.target.value));
    render();
    root.querySelector('#atlas-picker')?.focus({preventScroll:true});
  });
  window.addEventListener('hashchange',()=>render(true));
  render();
})();
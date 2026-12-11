window.atlas = (() => {
  const names = ['Frankenreich','Reisekönigtum','Lehnswesen','Ständeordnung','Grundherrschaft','Investiturstreit','Klosterleben','Dreifelderwirtschaft','Quellenuntersuchung'];
  const colors = [['#ffd581','#28396a'],['#9be8da','#254b4b'],['#ffb67c','#263650'],['#f5d490','#513565'],['#c2e8a4','#394832'],['#ffb0ac','#612f50'],['#ffe2b9','#603844'],['#f4db84','#365743'],['#ffbc8f','#254951']];
  const paths = [
    'M6 22 3 10l9 5 6-10 6 10 9-5-3 12zM7 27h22v4H7z',
    'M4 27 9 10l8 3 9-6 7 3-5 18-9 4-8-4zM10 22l7-3 4 3 7-6',
    'M18 5 32 30H4zM12 16h12M8 23h20',
    'M5 30V16h7v14zM15 30V10h7v20zM25 30V5h7v25z',
    'M4 17 18 7l14 10v13H4zM14 30V19h8v11M8 12V6h5v3',
    'M18 4v26M6 12h24M9 12l-6 12h12zm18 0-6 12h12zM12 31h12',
    'M5 30V15l9-7 9 7v15M23 18h8v12H5M14 5v8M11 8h6M11 30v-9h6v9',
    'M3 29h30M6 26l8-12m0 12 8-12m0 12 8-12M6 13l8-6m0 6 8-6m0 6 8-6',
    'M18 10c-4-4-10-4-15-2v20c5-2 11-2 15 2 4-4 10-4 15-2V8c-5-2-11-2-15 2Zm0 0v20'
  ];
  const icon = t => '<span class="sigil" aria-hidden="true"><svg viewBox="0 0 36 36"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" d="'+paths[t]+'"/></svg></span>';
  const svg = (label, body) => '<svg role="img" aria-label="'+label+'" viewBox="0 0 440 250" xmlns="http://www.w3.org/2000/svg"><rect width="440" height="250" rx="14" fill="#171c30"/>'+body+'</svg>';
  const label = (x,y,s,fill='#fff0d6',size=18) => '<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+fill+'" font-family="system-ui,sans-serif" font-weight="650" font-size="'+size+'">'+s+'</text>';
  const block = (x,y,w,h,fill) => '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="8" fill="'+fill+'"/>';
  const building = (x,y,s=1,roof='#d39081') => '<g transform="translate('+x+' '+y+') scale('+s+')"><path fill="#eed5bb" d="M3 14h37v25H3z"/><path fill="'+roof+'" d="M0 16 22 0l22 16z"/><path fill="#524563" d="M17 39V26q5-7 10 0v13zm-10-15h6v7H7zm25 0h5v7h-5z"/></g>';
  const person = (x,y,c) => '<g transform="translate('+x+' '+y+')"><circle cy="-12" r="13" fill="#efc1a8"/><path fill="'+c+'" d="M-25 46q1-43 25-43t25 43z"/><path fill="#f3cf92" d="M-2 6h4v37h-4z"/></g>';
  const dates = [['800','Karl wird in Rom zum Kaiser gekrönt.'],['814','Karl stirbt in Aachen. Ludwig der Fromme folgt ihm.'],['843','Vertrag von Verdun. Die Enkel Karls teilen das Reich in drei Teile.'],['936','Otto I. wird König und in Aachen gekrönt.'],['962','Otto I. wird in Rom zum Kaiser gekrönt.']];
  const places = [['Aachen',80,136,'Wichtige Pfalz Karls des Großen, später Krönungsort Ottos I.'],['Ingelheim',178,167,'Pfalz am Rhein. Hier konnten Hof und Gäste zusammenkommen.'],['Frankfurt',283,149,'Königlicher Aufenthaltsort am Main.'],['Paderborn',304,66,'Pfalz in Sachsen, an der der Hof Station machen konnte.']];
  const rooms = [
    ['Klosterkirche','Gemeinsames Gebet und Gottesdienst.'],['Kapelle','Kleiner Raum für Andacht und Gebet.'],['Kreuzgang','Überdachter Gang um einen Hof, der Räume verbindet.'],['Kapitelsaal','Gemeinschaft trifft sich, hört die Regel und berät.'],['Sakristei','Aufbewahrung von liturgischen Geräten und Gewändern.'],['Bibliothek','Bücher sammeln, aufbewahren und zum Studium nutzen.'],['Dormitorium','Gemeinsamer Schlafsaal.'],['Refektorium','Gemeinsamer Speisesaal.'],['Novizenräume','Unterkunft für Menschen in der Probezeit.'],['Schule','Unterricht und Weitergabe von Wissen.'],['Spital','Kranke pflegen. Verbindung zu Kapitel 4 und 36.'],['Apotheke','Heilmittel lagern und zubereiten.'],['Gästehaus','Reisenden Unterkunft geben.'],['Mühle','Getreide zu Mehl mahlen.'],['Bäckerei','Aus Mehl Brot herstellen.'],['Brauerei','Getränke für die Versorgung brauen.'],['Werkstätten','Werkzeuge, Kleidung oder andere Dinge herstellen. Verbindung zu Kapitel 48.'],['Küche','Mahlzeiten für die Gemeinschaft zubereiten.'],['Kornscheune','Getreide lagern.'],['Gärten','Obst, Gemüse und Heilpflanzen ziehen.'],['Ställe','Tiere halten und versorgen.']
  ];
  const day = [['Früh','Gebet in der Kirche'],['Vormittag','Lesen und Handarbeit'],['Mittag','Mahlzeit im Refektorium'],['Nachmittag','Arbeit und Gebetszeiten'],['Abend','Gebet und Ruhe im Dormitorium']];
  const models = {
    timeline: (active=0) => svg('Zeitstrahl von Karl dem Großen bis Otto I.', '<path stroke="#b48e66" stroke-width="3" d="M44 145h352"/>'+dates.map(([year],i)=>'<circle cx="'+(44+i*88)+'" cy="145" r="'+(active===i?13:7)+'" fill="'+(active===i?'#ffd88a':'#ab8c73')+'"/>'+label(44+i*88,186,year)).join('')+building(165,43,2.4,'#8376b1')),
    map: (active=-1,names=true) => svg('Schematische Karte mit vier Königspfalzen und einer Beispielroute','<path fill="#324748" d="M15 55 95 19l60 21 55-24 70 17 119-10 17 62-27 56 26 62-91 29-78-7-81 19-64-23-76-3 21-74z"/><path d="M126 25q-23 42 17 75t11 63q-51 26-12 77m135-82q-70 11-113-2" stroke="#719eab" stroke-width="8" fill="none"/><path d="M80 136 178 167 283 149 304 66" fill="none" stroke="#ffc98a" stroke-dasharray="7 6" stroke-width="3"/>'+places.map(([n,x,y],i)=>building(x-12,y-27,.55,active===i?'#f9d174':'#bc807c')+'<circle cx="'+x+'" cy="'+y+'" r="'+(active===i?8:4)+'" fill="#ffe2a6"/>'+label(x,y+21,names||active!==i?n:'?', '#fff0d6',16)).join('')),
    day: (active=0) => svg('Vereinfachter Tagesablauf im Kloster', '<path d="M46 118h348" stroke="#a9887a" stroke-width="3"/>'+day.map(([name],i)=>{
      const x=46+i*87;
      const tint=i===active?'#ffcd85':'#af8e9f';
      return '<circle cx="'+x+'" cy="118" r="'+(i===active?28:23)+'" fill="#48384e" stroke="'+tint+'" stroke-width="2"/>'+
        '<circle cx="'+x+'" cy="118" r="13" fill="none" stroke="'+tint+'" stroke-width="1.5"/>'+
        '<path d="M'+x+' 109v9l'+(i-2)*4+' 3" fill="none" stroke="'+tint+'" stroke-width="2" stroke-linecap="round"/>'+
        label(x,170,['Früh','Vorm.','Mittag','Nachm.','Abend'][i],tint,15);
    }).join('')+label(220,215,'Gebet · Arbeit · Lesen · Mahlzeit · Ruhe','#e4c9bd',15)),
    mapMark: () => models.map(1,false),
    pyramid: (reveal=false) => svg('Modell einer Lehnspyramide mit hervorgehobener mittlerer Ebene','<path fill="#806944" d="m220 20 61 67H159z"/><path fill="#a36045" d="M153 95h134l56 58H97z"/><path fill="#45537a" d="M90 162h260l59 65H31z"/>'+label(220,75,'König')+label(220,129,reveal?'Kronvasallen':'?')+label(220,203,'Untervasallen')),
    orders: () => svg('Modernes Ständemodell. Christus über Geistlichen, Adeligen und Bauern.',person(220,41,'#bb788e')+label(220,111,'Christus')+person(86,148,'#9886c0')+person(220,148,'#b65f65')+person(354,148,'#6b8d5c')+label(86,222,'Geistliche · beten','#fff0d6',14)+label(220,222,'Adelige · schützen','#fff0d6',14)+label(354,222,'Bauern · arbeiten','#fff0d6',14)),
    manor: (reveal=false) => svg('Grundherr und Bauern. Der untere Pfeil führt von den Bauern zum Grundherrn.',building(31,25,1.8)+building(327,27,1.7,'#ad8860')+label(70,128,'Grundherr')+label(365,128,'Bauern')+'<path d="M45 159h350l-15-8m15 8-15 8M395 214H45l15-8m-15 8 15 8" stroke="#c5e0a6" stroke-width="3" fill="none"/>'+label(220,150,'Landnutzung und Schutz','#d7ecb8',15)+label(220,206,reveal?'Abgaben und Frondienste':'?','#d7ecb8',15)),
    conflict: () => svg('Heinrich IV. und Gregor VII. stehen sich gegenüber.',person(84,74,'#997cb0')+person(356,74,'#a54860')+label(84,148,'Heinrich IV.')+label(356,148,'Gregor VII.')+label(84,178,'Politische Helfer','#f8c5a5',14)+label(356,178,'Kirchliche Kontrolle','#f8c5a5',14)+block(36,201,368,33,'#673952')+label(220,223,'Wer darf die Bischöfe einsetzen?')),
    abbey: (active=10,reveal=false) => svg('Vereinfachter Klosterplan mit 21 Gebäuden und Funktionsbereichen.', '<path d="M14 13h412v224H14zM14 85h412m-412 70h412" fill="#2c4038" stroke="#877565" stroke-width="3"/>'+rooms.map(([n],i)=>{
      const x=38+(i%7)*60,y=24+Math.floor(i/7)*72;
      return (i===active?block(x-24,y-5,49,58,'#92543f'):'')+building(x-17,y,.76,i===active?'#ffcd79':'#c08487')+label(x,y+47,i===active&&!reveal?'?':String(i+1),'#fff0d6',15);
    }).join('')),
    fields: (values=[0,1,2],caption=false) => svg('Drei Felder mit grünen Trieben, goldenem Getreide und brauner Brache.',values.map((v,i)=>{
      const x=14+i*140, colors=['#487357','#a67535','#725148'];
      const marks = Array.from({length:5},(_,k)=>{
        const px=x+18+k*23;
        return '<path d="M'+px+' 156l17-46m-16 31 16-9m-11-3-7-11" stroke="'+['#bde794','#ffe0a2','#9c7561'][v]+'" stroke-width="'+(v===2?2:4)+'" fill="none"/>';
      }).join('');
      return block(x,69,132,110,colors[v])+marks+label(x+66,48,'Feld '+String.fromCharCode(65+i))+(caption?label(x+66,210,['Wintergetreide','Sommergetreide','Brache'][v],'#fff0d6',14):'');
    }).join('')),
    hands: () => svg('Zwei ineinandergelegte Hände beim Handgang.','<path fill="#805d9c" d="M0 32 152 89v70L0 108z"/><path fill="#477a77" d="m440 178-142-59-33 63 175 66z"/><path stroke="#2f2031" stroke-width="4" fill="#d89a78" d="M124 90q13-19 38-8l76 30 48 43q12 11 2 22-6 8-17 4-6 9-18 5-6 8-18 3l-43-19-60-17z"/><path stroke="#2f2031" stroke-width="4" fill="#f5bf98" d="m315 124-25-14-55-23q-11-4-22 0l-42 17q-14 6-10 17 6 10 18 9l42-3 41 34q12 11 26 4l21-12z"/><path stroke="#7f503f" stroke-width="3" fill="none" d="m222 159 32 17m-42-5 25 14m-12-47 41 27"/>'+label(220,226,'Handgang','#ffd594'))
  };
  const woodcut = () => '<img class="woodcut" src="./assets/staendeordnung-1492.jpg" width="700" height="1017" alt="Holzschnitt. In der Mitte steht Christus mit erhobenen Händen. Links und rechts stehen Gruppen, unten arbeiten zwei Personen."><p class="small">Historische Bildquelle · Holzschnitt aus Lichtenbergers Prognosticatio, Mainz 1492</p>';
  return {woodcut,names, colors, icon, dates, places, rooms, day, models};
})();
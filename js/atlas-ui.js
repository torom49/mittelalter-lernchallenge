window.makeAtlasUI = ({button, theme, tiles, e}) => {
  const {names,models,dates,places,rooms,day,woodcut} = window.atlas;
  let topic=0, selection=0, mode='', message='', chosen=-1, year=0;
  let matrix=[[0,1,2],[-1,-1,-1],[-1,-1,-1]];
  const uses=['Wintergetreide','Sommergetreide','Brache'];
  const pyramid = [
    ['König','Vergibt Lehen an Kronvasallen.'],
    ['Kronvasall','Empfängt direkt vom König. Kann selbst ein Lehen weitergeben.'],
    ['Untervasall','Empfängt von einem Vasallen, der für ihn zum Lehnsherrn wird.'],
    ['Lehnsherr → Vasall','Lehen und Schutz.'],
    ['Vasall → Lehnsherr','Treue und Dienste, zum Beispiel Rat oder Hilfe im Krieg.']
  ];
  const symbols = [
    ['Hände','Ineinandergelegte Hände stehen beim Handgang für Treue und Schutz.'],
    ['Zeigefinger','Ein erhobener Zeigefinger kann auf Anrede oder Ermahnung verweisen.'],
    ['Knien','Niederknien kann Unterordnung zeigen.'],
    ['Schwert','Ein Schwert kann Macht, Strafe oder Kriegsdienst anzeigen.'],
    ['Fahne','In der geübten Belehnungsszene steht die Fahne für ein Lehen an einen Adeligen.'],
    ['Schlüssel','In der geübten Belehnungsszene steht der Schlüssel für ein Lehen an einen Geistlichen.']
  ];
  const exploration = (rows, active,action) => '<div class="atlas-controls">'+rows.map(([name],i)=>button(e(name),action,'data-i="'+i+'" aria-pressed="'+(i===active)+'"')).join('')+'</div>';
  const detail = text=>'<p class="atlas-detail" aria-live="polite">'+e(text)+'</p>';
  const figure = image=>'<figure class="panel atlas-figure">'+image+'<figcaption class="small">Moderne Darstellung</figcaption></figure>';
  const lesson = (image,body)=>'<div class="atlas-layout">'+figure(image)+'<div class="panel stack">'+body+'</div></div>';
  function roomPlan() {
    const index = mode==='rooms' ? (selection+10)%rooms.length : selection;
    if (mode==='day') {
      return lesson(models.day(selection),
        '<h3>Ein Tag im Kloster</h3>'+exploration(day,selection,'atlas-item')+detail(day[selection][1])+button('Zum Klosterplan','atlas-plan'));
    }
    const plan = '<figure class="panel atlas-figure"><div class="plan-image">'+models.abbey(index,mode!=='rooms')+
      '<div class="plan-buttons">'+rooms.map(([name],i)=>button('<span class="sr-only">'+(mode==='rooms'?'Gebäude '+(i+1):e(name))+'</span>','atlas-room','data-i="'+i+'" class="plan-button" aria-pressed="'+(index===i)+'"')).join('')+'</div></div><figcaption class="small">Moderner Musterplan · Gebäude antippen</figcaption></figure>';
    if (mode==='rooms') {
      const choices = [index,(index+7)%rooms.length,(index+14)%rooms.length].sort((a,b)=>a-b);
      return '<div class="atlas-layout">'+plan+'<div class="panel stack"><h3>Welches Gebäude passt?</h3>'+
        detail(rooms[index][1])+exploration(choices.map(i=>rooms[i]),chosen,'atlas-guess-room')+detail(message)+
        '<div class="actions">'+button('Nächstes Gebäude','atlas-room-next')+button('Plan erkunden','atlas-plan')+'</div></div></div>';
    }
    return '<div class="atlas-layout">'+plan+'<div class="panel stack"><h3>'+rooms[index][0]+'</h3>'+
      detail(rooms[index][1])+'<div class="actions">'+button('Gebäude zuordnen','atlas-practice-rooms')+button('Tagesablauf','atlas-day')+'</div>'+
      '<p class="small">Kapitel 33 behandelt gemeinsamen statt persönlichen Besitz. Die üblichen Kapitel 11–13 regeln das Stundengebet. Die Verantwortung des Abtes steht besonders in Kapitel 2.</p></div></div>';
  }
  function farm() {
    const preset=matrix[year].map((v,i)=>v<0?matrix[0][i]:v);
    return lesson(models.fields(preset,year===0),
      '<h3>Drei Jahre auf drei Feldern</h3><p class="small">Jahr 1 ist vorgegeben. Tippe auf die Felder in Jahr 2 und 3. Reihenfolge: Wintergetreide → Sommergetreide → Brache.</p>'+
      '<div class="field-grid">'+matrix.flatMap((row,y)=>row.map((v,x)=>button('J'+(y+1)+' · '+String.fromCharCode(65+x)+'<br>'+e(uses[v]??'Auswählen'),'atlas-field','data-i="'+(y*3+x)+'" data-value="'+v+'" '+(!y?'disabled':'')))).join('')+'</div>'+
      '<div class="actions">'+button('Prüfen','atlas-field-check')+button('Neu beginnen','atlas-field-reset')+'</div>'+detail(message));
  }
  function render() {
    let content;
    switch(topic) {
      case 0:
        content=lesson(models.timeline(selection),'<h3>Von Karl zu Otto</h3>'+exploration(dates,selection,'atlas-item')+detail(dates[selection][1]));
        break;
      case 1:
        content=lesson(models.map(selection),'<h3>Unterwegs zwischen Pfalzen</h3>'+exploration(places,selection,'atlas-item')+detail(places[selection][3])+'<p class="small">Schematische Karte mit Beispielroute.</p>');
        break;
      case 2:
        content=mode==='pyramid'
          ? lesson(models.pyramid(),'<h3>'+['Welche Ebene ist markiert?','Was leistet der Herr?','Was leistet der Vasall?'][selection]+'</h3>'+
            exploration((selection===0?['König','Kronvasallen','Untervasallen']:['Abgaben und Fron','Schutz und Lehen','Treue und Rat']).map(v=>[v]),chosen,'atlas-guess')+
            detail(message)+'<div class="actions">'+button('Nächste Zuordnung','atlas-pyramid-next')+button('Modell ansehen','atlas-plan')+'</div>')
          : lesson(models.pyramid(true),'<h3>Ebenen und Verpflichtungen</h3>'+exploration(pyramid,selection,'atlas-item')+detail(pyramid[selection][1])+button('Zuordnen üben','atlas-pyramid'));
        break;
      case 3:
        content=mode==='woodcut' ? '<div class="atlas-layout"><div class="panel atlas-figure">'+woodcut()+'</div><div class="panel stack"><h3>Spuren im Holzschnitt</h3><p>Suche Christus, den geistlichen Stab, Waffen und Arbeitsgeräte. Begründe, welche Gruppen du erkennst.</p>'+button('Modernes Modell ansehen','atlas-plan')+'</div></div>' : lesson(models.orders(),'<h3>Beten, schützen, arbeiten</h3><p>Christus steht über den drei Gruppen und weist ihnen in der Bildidee ihre Aufgaben zu. Feste Rechte, Besitz, Herkunft und religiöse Vorstellungen stützten die Ordnung.</p>'+button('Holzschnitt von 1492 ansehen','atlas-woodcut')+'');
        break;
      case 4:
        content=lesson(models.manor(true),'<h3>Leistungen in beide Richtungen</h3><p>Der Grundherr gewährt Landnutzung und Schutz und kann Gericht halten. Die Bauern geben Erzeugnisse oder Geld ab und arbeiten auf dem Herrenhof. Ihre Stellung bleibt ungleich.</p><a class="button" href="#quiz">Vergleich im Quiz üben →</a>');
        break;
      case 5: {
        const sides=[['Heinrich IV.','Er wollte Bischöfe als politische Helfer selbst einsetzen können.'],['Gregor VII.','Er beanspruchte die Entscheidung über geistliche Ämter für die Kirche und den Papst.']];
        content=lesson(models.conflict(),'<h3>Die beiden Interessen</h3>'+exploration(sides,selection,'atlas-item')+detail(sides[selection][1]));
        break;
      }
      case 6: content=roomPlan(); break;
      case 7: content=farm(); break;
      default:
        content=lesson(models.hands(),'<h3>Bildzeichen lesen</h3>'+exploration(symbols,selection,'atlas-item')+detail(symbols[selection][1])+
          '<a class="button" href="https://digi.ub.uni-heidelberg.de/bpd/glanzlichter/sachsenspiegel.html" target="_blank" rel="noopener noreferrer">Sachsenspiegel im Original ↗</a>');
    }
    const picker = '<label class="atlas-picker"><span class="sr-only">Thema</span><select id="atlas-picker">'+names.map((name,i)=>'<option value="'+i+'" '+(i===topic?'selected':'')+'>'+name+'</option>').join('')+'</select></label>';
    return '<div class="stack atlas"><div class="heading"><h1>Mittelalter-Atlas</h1>'+picker+'</div><div class="atlas-tiles">'+tiles(topic,'atlas-topic')+'</div>'+theme(topic,'<div class="stack"><h2>'+names[topic]+'</h2>'+content+'</div>')+'</div>';
  }
  function handle(action,i) {
    switch(action) {
      case 'atlas-topic': topic=i; selection=0; chosen=-1; mode=''; message=''; break;
      case 'atlas-item': selection=i; break;
      case 'atlas-woodcut': mode='woodcut'; break;
      case 'atlas-plan': mode=''; selection=0; break;
      case 'atlas-day': mode='day'; selection=0; break;
      case 'atlas-room':
        selection=mode==='rooms'?(i+rooms.length-10)%rooms.length:i;
        chosen=-1; message=''; break;
      case 'atlas-practice-rooms': mode='rooms'; selection=0; chosen=-1; message=''; break;
      case 'atlas-room-next': selection=(selection+1)%rooms.length; chosen=-1; message=''; break;
      case 'atlas-guess-room': {
        const index=(selection+10)%rooms.length;
        const variants=[index,(index+7)%rooms.length,(index+14)%rooms.length].sort((a,b)=>a-b);
        chosen=i; message=variants[i]===index?'Richtig · '+rooms[index][0]:'Schau noch einmal auf die Funktion.'; break;
      }
      case 'atlas-pyramid': mode='pyramid'; selection=0; chosen=-1; message=''; break;
      case 'atlas-pyramid-next': selection=(selection+1)%3; chosen=-1; message=''; break;
      case 'atlas-guess': chosen=i; message=i===[1,1,2][selection]?'Richtig!':'Versuch es noch einmal.'; break;
      case 'atlas-field': {
        const row=Math.floor(i/3), col=i%3;
        matrix[row][col]=(matrix[row][col]+1)%3; year=row; message=''; break;
      }
      case 'atlas-field-check': {
        const ok=matrix.every((row,y)=>row.every((v,x)=>v===(x+y)%3));
        message=ok?'Richtig! Jedes Feld durchläuft alle drei Nutzungen.':'Prüfe für jedes Feld, welche Nutzung im nächsten Jahr folgt.';
        break;
      }
      case 'atlas-field-reset': matrix=[[0,1,2],[-1,-1,-1],[-1,-1,-1]]; year=0; message=''; break;
      default: return false;
    }
    return true;
  }
  return {render,handle};
};
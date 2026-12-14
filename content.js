/* Lernbaum – Aufgaben für Klasse 6 (Niedersachsen, alle Schulformen).
   Mathe-Aufgaben werden erzeugt, Deutsch-Aufgaben sind von Hand geschrieben.
   Jede Aufgabe: { key, topic, subject, type: 'choice'|'number'|'fraction',
   prompt, big?, options?, answer, explainRight, explainWrong, hint } */
(function () {
  'use strict';

  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const de = (x) => String(x).replace('.', ',');

  /* ---------- Mathe-Generatoren (Parameter stecken im key, damit das Fehlerheft dieselbe Aufgabe wieder erzeugen kann) ---------- */
  const math = {
    kuerzen: {
      title: 'Brüche kürzen',
      kc: 'Brüche kürzen und erweitern',
      make(p) {
        if (!p) {
          let a, b;
          do { b = rnd(3, 12); a = rnd(1, b - 1); } while (gcd(a, b) !== 1);
          p = [a, b, rnd(2, 9)];
        }
        const [a, b, k] = p;
        const n = a * k, d = b * k;
        return {
          key: 'kuerzen:' + p.join(','), type: 'fraction',
          prompt: 'Kürze den Bruch so weit wie möglich.',
          big: { num: n, den: d }, answer: [a, b],
          check(v) {
            if (!v || !v[0] || !v[1]) return { ok: false };
            if (v[0] === a && v[1] === b) return { ok: true };
            if (v[0] * b === v[1] * a) return { ok: false, note: 'Richtig gekürzt, aber noch nicht fertig. Es geht noch weiter.' };
            return { ok: false };
          },
          explainRight: `Du hast durch ${k} geteilt. ${k} ist der größte gemeinsame Teiler von ${n} und ${d}.`,
          explainWrong: `Der größte gemeinsame Teiler von ${n} und ${d} ist ${k}. ${n} : ${k} = ${a} und ${d} : ${k} = ${b}. Ergebnis: ${a}/${b}.`,
          hint: `Suche eine Zahl, durch die ${n} und ${d} beide teilbar sind. Probiere große Zahlen zuerst.`
        };
      }
    },
    erweitern: {
      title: 'Brüche erweitern',
      kc: 'Brüche kürzen und erweitern',
      make(p) {
        if (!p) {
          let a, b;
          do { b = rnd(2, 10); a = rnd(1, b - 1); } while (gcd(a, b) !== 1);
          p = [a, b, rnd(2, 8)];
        }
        const [a, b, k] = p;
        return {
          key: 'erweitern:' + p.join(','), type: 'number',
          prompt: `Erweitere ${a}/${b} so, dass im Nenner ${b * k} steht. Wie heißt der Zähler?`,
          big: { num: a, den: b, arrow: `? / ${b * k}` }, answer: a * k,
          explainRight: `Genau: Nenner mal ${k}, also auch Zähler mal ${k}. ${a} · ${k} = ${a * k}.`,
          explainWrong: `${b} · ${k} = ${b * k}. Beim Erweitern wird der Zähler mit derselben Zahl multipliziert: ${a} · ${k} = ${a * k}.`,
          hint: `Mit welcher Zahl musst du ${b} malnehmen, damit ${b * k} herauskommt?`
        };
      }
    },
    teiler: {
      title: 'Teiler und Vielfache',
      kc: 'Teiler und Vielfache',
      make(p) {
        const rules = {
          2: 'Eine Zahl ist durch 2 teilbar, wenn die letzte Ziffer gerade ist.',
          3: 'Eine Zahl ist durch 3 teilbar, wenn ihre Quersumme durch 3 teilbar ist.',
          4: 'Eine Zahl ist durch 4 teilbar, wenn die Zahl aus den letzten zwei Ziffern durch 4 teilbar ist.',
          5: 'Eine Zahl ist durch 5 teilbar, wenn sie auf 0 oder 5 endet.',
          9: 'Eine Zahl ist durch 9 teilbar, wenn ihre Quersumme durch 9 teilbar ist.',
          10: 'Eine Zahl ist durch 10 teilbar, wenn sie auf 0 endet.'
        };
        if (!p) {
          const t = pick([2, 3, 4, 5, 9, 10]);
          const yes = Math.random() < 0.5;
          let n;
          do { n = rnd(100, 999); } while ((n % t === 0) !== yes);
          p = [n, t];
        }
        const [n, t] = p;
        const ok = n % t === 0;
        const qs = String(n).split('').reduce((s, x) => s + Number(x), 0);
        const extra = (t === 3 || t === 9) ? ` Die Quersumme von ${n} ist ${qs}.` : '';
        return {
          key: 'teiler:' + p.join(','), type: 'choice',
          prompt: `Ist ${n} durch ${t} teilbar?`,
          options: ['ja', 'nein'], answer: ok ? 'ja' : 'nein',
          explainRight: rules[t] + extra,
          explainWrong: rules[t] + extra + (ok ? ` Also ja: ${n} : ${t} = ${n / t}.` : ` Also nein, es bleibt ein Rest von ${n % t}.`),
          hint: rules[t]
        };
      }
    },
    dezimal: {
      title: 'Brüche und Dezimalzahlen',
      kc: 'Dezimalzahlen als Bruchdarstellung deuten',
      make(p) {
        const pairs = [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 10], [3, 10], [7, 10], [9, 10], [1, 20], [3, 20], [1, 25], [1, 8], [3, 8], [1, 100], [7, 100]];
        if (!p) p = [pairs.indexOf(pick(pairs))];
        const [a, b] = pairs[p[0]];
        const val = a / b;
        const right = de(val);
        const wrongs = new Set();
        [a / (b * 10), (a / b) * 10, b / 100, a / 10, (a + 1) / b, a / (b + 1)].forEach((w) => {
          const s = de(Math.round(w * 1000) / 1000);
          if (s !== right && w < 10) wrongs.add(s);
        });
        const opts = shuffle([right].concat(shuffle([...wrongs]).slice(0, 3)));
        let way = `${a}/${b} = ${a} : ${b} = ${right}`;
        if ([10, 100].includes(b)) way = `${a}/${b} sind ${a} ${b === 10 ? 'Zehntel' : 'Hundertstel'}, also ${right}.`;
        else {
          const f = b === 2 ? 5 : b === 4 ? 25 : b === 5 ? 2 : b === 20 ? 5 : b === 25 ? 4 : 0;
          if (f) way = `Erweitere auf ${b * f}: ${a}/${b} = ${a * f}/${b * f} = ${right}.`;
        }
        return {
          key: 'dezimal:' + p.join(','), type: 'choice',
          prompt: 'Welche Dezimalzahl hat denselben Wert?',
          big: { num: a, den: b }, options: opts, answer: right,
          explainRight: way, explainWrong: way,
          hint: 'Erweitere den Bruch so, dass im Nenner 10, 100 oder 1000 steht.'
        };
      }
    },
    winkel: {
      title: 'Winkel im Dreieck',
      kc: 'Winkelsumme im Dreieck',
      make(p) {
        if (!p) {
          const a = rnd(25, 110);
          const b = rnd(20, Math.min(120, 160 - a));
          p = [a, b];
        }
        const [a, b] = p;
        const c = 180 - a - b;
        return {
          key: 'winkel:' + p.join(','), type: 'number', unit: '°',
          prompt: `In einem Dreieck ist α = ${a}° und β = ${b}°. Wie groß ist γ?`,
          answer: c,
          explainRight: `Die Winkelsumme im Dreieck ist immer 180°. 180° − ${a}° − ${b}° = ${c}°.`,
          explainWrong: `Alle drei Winkel zusammen ergeben 180°. ${a}° + ${b}° = ${a + b}°, und 180° − ${a + b}° = ${c}°.`,
          hint: 'Wie viel Grad haben alle drei Winkel eines Dreiecks zusammen?'
        };
      }
    },
    flaeche: {
      title: 'Umfang und Flächeninhalt',
      kc: 'Umfang und Flächeninhalt von Rechtecken',
      make(p) {
        if (!p) p = [rnd(3, 15), rnd(2, 12), rnd(0, 1)];
        const [l, w, kind] = p;
        const area = l * w, per = 2 * (l + w);
        return kind === 0 ? {
          key: 'flaeche:' + p.join(','), type: 'number', unit: 'cm²',
          prompt: `Ein Rechteck ist ${l} cm lang und ${w} cm breit. Wie groß ist sein Flächeninhalt?`,
          answer: area,
          explainRight: `Flächeninhalt = Länge · Breite = ${l} cm · ${w} cm = ${area} cm².`,
          explainWrong: `Beim Flächeninhalt rechnest du Länge mal Breite: ${l} · ${w} = ${area}. Die Einheit ist cm². ${per} wäre der Umfang.`,
          hint: 'Wie viele Zentimeter-Quadrate passen hinein? Länge mal Breite.'
        } : {
          key: 'flaeche:' + p.join(','), type: 'number', unit: 'cm',
          prompt: `Ein Rechteck ist ${l} cm lang und ${w} cm breit. Wie groß ist sein Umfang?`,
          answer: per,
          explainRight: `Umfang = 2 · (Länge + Breite) = 2 · (${l} + ${w}) = ${per} cm.`,
          explainWrong: `Der Umfang ist der Weg einmal ringsherum: ${l} + ${w} + ${l} + ${w} = ${per} cm. ${area} wäre der Flächeninhalt.`,
          hint: 'Geh einmal um das Rechteck herum und zähle alle vier Seiten zusammen.'
        };
      }
    }
  };

  /* ---------- Deutsch (von Hand, kindgerecht) ---------- */
  const wa = (s, w, a, why) => ({ s, w, a, why });
  const wortarten = [
    wa('Der **Hund** bellt laut.', 'Hund', 'Nomen', 'Vor „Hund“ kann ein Artikel stehen (der Hund), deshalb ist es ein Nomen.'),
    wa('Der Hund **bellt** laut.', 'bellt', 'Verb', '„bellt“ sagt, was jemand tut, und lässt sich beugen (ich belle, du bellst).'),
    wa('Der Hund bellt **laut**.', 'laut', 'Adjektiv', '„laut“ beschreibt, wie etwas ist, und lässt sich steigern (lauter, am lautesten).'),
    wa('**Sie** liest ein spannendes Buch.', 'Sie', 'Pronomen', '„Sie“ steht für eine Person, deren Name nicht genannt wird. Es ist ein Pronomen.'),
    wa('Sie liest ein **spannendes** Buch.', 'spannendes', 'Adjektiv', '„spannendes“ beschreibt das Buch genauer.'),
    wa('Die Katze schläft **auf** dem Sofa.', 'auf', 'Präposition', '„auf“ zeigt, wo sich etwas befindet. Solche Wörter heißen Präpositionen.'),
    wa('Wir **spielen** nach der Schule Fußball.', 'spielen', 'Verb', '„spielen“ ist eine Tätigkeit. Die Personalform passt zu „wir“.'),
    wa('Die **Freude** über das Geschenk war groß.', 'Freude', 'Nomen', 'Auch Gefühle können Nomen sein: die Freude. Die Artikelprobe hilft.'),
    wa('Mein Bruder ist **größer** als ich.', 'größer', 'Adjektiv', '„größer“ ist die Steigerung von „groß“. Nur Adjektive lassen sich so steigern.'),
    wa('Der Ball liegt **unter** dem Tisch.', 'unter', 'Präposition', '„unter“ beschreibt die Lage. Es ist eine Präposition.'),
    wa('**Er** hat seine Jacke vergessen.', 'Er', 'Pronomen', '„Er“ ersetzt den Namen einer Person.'),
    wa('Im Herbst fallen die **Blätter** von den Bäumen.', 'Blätter', 'Nomen', 'Artikelprobe: die Blätter. Nomen schreibt man groß.'),
    wa('Die Kinder **lachten** über den Witz.', 'lachten', 'Verb', '„lachten“ ist ein Verb im Präteritum.'),
    wa('Das Wasser im See ist **kalt**.', 'kalt', 'Adjektiv', '„kalt“ beschreibt, wie das Wasser ist.'),
    wa('Wir fahren **mit** dem Fahrrad.', 'mit', 'Präposition', '„mit“ verbindet Wörter und steht vor „dem Fahrrad“. Es ist eine Präposition.'),
    wa('Kannst du **mir** helfen?', 'mir', 'Pronomen', '„mir“ ist ein Pronomen und steht für die Person, die spricht.'),
    wa('Die **Mannschaft** gewann das Spiel.', 'Mannschaft', 'Nomen', 'Artikelprobe: die Mannschaft.'),
    wa('Der Vogel **fliegt** über das Feld.', 'fliegt', 'Verb', '„fliegt“ sagt, was der Vogel tut.'),
    wa('Das war ein **schöner** Ausflug.', 'schöner', 'Adjektiv', '„schöner“ beschreibt den Ausflug genauer.'),
    wa('Nach dem Essen gehen wir **in** den Park.', 'in', 'Präposition', '„in“ zeigt die Richtung an. Es ist eine Präposition.'),
    wa('**Ihr** habt das Rätsel gelöst!', 'Ihr', 'Pronomen', '„Ihr“ steht für mehrere Personen, die angesprochen werden.'),
    wa('Das **Laufen** macht mir Spaß.', 'Laufen', 'Nomen', 'Mit Artikel wird ein Verb zum Nomen: das Laufen. Darum schreibt man es groß.')
  ];
  const sg = (s, a, why) => ({ s, a, why });
  const satzglieder = [
    sg('**Der Fuchs** schleicht durch den Wald.', 'Subjekt', 'Frage: Wer oder was schleicht? Der Fuchs. Das ist das Subjekt.'),
    sg('Der Fuchs **schleicht** durch den Wald.', 'Prädikat', 'Das Prädikat ist das Verb des Satzes. Es sagt, was passiert.'),
    sg('Lena liest **ein Buch**.', 'Akkusativobjekt', 'Frage: Wen oder was liest Lena? Ein Buch. Das ist das Akkusativobjekt.'),
    sg('Tom hilft **seiner Oma**.', 'Dativobjekt', 'Frage: Wem hilft Tom? Seiner Oma. Das ist das Dativobjekt.'),
    sg('**Meine Schwester** spielt Gitarre.', 'Subjekt', 'Wer oder was spielt Gitarre? Meine Schwester.'),
    sg('Die Lehrerin erklärt **den Kindern** die Aufgabe.', 'Dativobjekt', 'Wem erklärt die Lehrerin die Aufgabe? Den Kindern.'),
    sg('Die Lehrerin erklärt den Kindern **die Aufgabe**.', 'Akkusativobjekt', 'Wen oder was erklärt sie? Die Aufgabe.'),
    sg('Am Morgen **frühstückt** die Familie zusammen.', 'Prädikat', '„frühstückt“ ist das Verb. Umstellprobe: Die Familie frühstückt am Morgen zusammen.'),
    sg('Der Postbote bringt **uns** einen Brief.', 'Dativobjekt', 'Wem bringt er den Brief? Uns.'),
    sg('Der Postbote bringt uns **einen Brief**.', 'Akkusativobjekt', 'Wen oder was bringt er? Einen Brief.'),
    sg('**Die Klasse 6b** gewinnt das Turnier.', 'Subjekt', 'Wer oder was gewinnt? Die Klasse 6b.'),
    sg('Paul **schenkt** seinem Freund ein Spiel.', 'Prädikat', '„schenkt“ ist das Prädikat, die Handlung im Satz.'),
    sg('Paul schenkt **seinem Freund** ein Spiel.', 'Dativobjekt', 'Wem schenkt Paul etwas? Seinem Freund.'),
    sg('Im Zoo füttert **der Tierpfleger** die Pinguine.', 'Subjekt', 'Wer oder was füttert? Der Tierpfleger. Das Subjekt muss nicht am Anfang stehen.'),
    sg('Im Zoo füttert der Tierpfleger **die Pinguine**.', 'Akkusativobjekt', 'Wen oder was füttert er? Die Pinguine.'),
    sg('Gestern **regnete** es den ganzen Tag.', 'Prädikat', '„regnete“ ist das Verb und damit das Prädikat.')
  ];
  const tf = (s, a, why) => ({ s, a, why });
  const zeitformen = [
    tf('Ich spiele Fußball.', 'Präsens', 'Präsens ist die Gegenwart: Es passiert jetzt.'),
    tf('Ich spielte Fußball.', 'Präteritum', 'Präteritum ist die einfache Vergangenheit, oft in Geschichten.'),
    tf('Ich habe Fußball gespielt.', 'Perfekt', 'Perfekt: Hilfsverb haben oder sein plus Partizip (gespielt).'),
    tf('Ich werde Fußball spielen.', 'Futur I', 'Futur I: werden plus Grundform. Es geht um die Zukunft.'),
    tf('Wir gingen ins Kino.', 'Präteritum', '„gingen“ ist Präteritum von „gehen“.'),
    tf('Sie ist nach Hause gelaufen.', 'Perfekt', '„ist gelaufen“: Hilfsverb sein plus Partizip. Das ist Perfekt.'),
    tf('Der Zug kommt um acht Uhr an.', 'Präsens', '„kommt an“ steht in der Gegenwartsform.'),
    tf('Morgen werden wir einen Ausflug machen.', 'Futur I', '„werden machen“: Futur I.'),
    tf('Du hast die Aufgabe gelöst.', 'Perfekt', '„hast gelöst“: Hilfsverb haben plus Partizip.'),
    tf('Der Ritter ritt durch das Tor.', 'Präteritum', '„ritt“ ist Präteritum von „reiten“.'),
    tf('Ihr lest ein Gedicht.', 'Präsens', '„lest“ ist Präsens von „lesen“.'),
    tf('Es wird bald schneien.', 'Futur I', '„wird schneien“: Futur I.'),
    tf('Wir sind ans Meer gefahren.', 'Perfekt', '„sind gefahren“: Perfekt mit sein.'),
    tf('Die Sonne schien hell.', 'Präteritum', '„schien“ ist Präteritum von „scheinen“.')
  ];
  const rs = (q, opts, a, why) => ({ q, opts, a, why });
  const rechtschreibung = [
    rs('Welches Wort ist richtig geschrieben?', ['Hund', 'Hunt'], 'Hund', 'Verlängern hilft: die Hunde. Man hört das d.'),
    rs('Welches Wort ist richtig geschrieben?', ['Wald', 'Walt'], 'Wald', 'Verlängern: die Wälder. Darum mit d.'),
    rs('Welches Wort ist richtig geschrieben?', ['Berk', 'Berg'], 'Berg', 'Verlängern: die Berge. Man hört das g.'),
    rs('Welches Wort ist richtig geschrieben?', ['Hände', 'Hende'], 'Hände', 'Ableiten: Hände kommt von Hand. Darum ä.'),
    rs('Welches Wort ist richtig geschrieben?', ['Bäume', 'Beume'], 'Bäume', 'Ableiten: Bäume kommt von Baum. Darum äu.'),
    rs('Welches Wort ist richtig geschrieben?', ['kälter', 'kelter'], 'kälter', 'Ableiten: kälter kommt von kalt.'),
    rs('Welches Wort ist richtig geschrieben?', ['Schiff', 'Schif'], 'Schiff', 'Nach einem kurzen Vokal folgt oft ein doppelter Konsonant.'),
    rs('Welches Wort ist richtig geschrieben?', ['Sommer', 'Somer'], 'Sommer', 'Das o ist kurz, darum folgt mm.'),
    rs('Welches Wort ist richtig geschrieben?', ['Straße', 'Strasse'], 'Straße', 'Nach einem langen Vokal schreibt man ß.'),
    rs('Welches Wort ist richtig geschrieben?', ['Fluss', 'Fluß'], 'Fluss', 'Nach einem kurzen Vokal schreibt man ss.'),
    rs('Welches Wort ist richtig geschrieben?', ['Biene', 'Bine'], 'Biene', 'Ein langes i schreibt man meistens ie.'),
    rs('Welches Wort ist richtig geschrieben?', ['fährt', 'fäht'], 'fährt', 'Merkwort mit Dehnungs-h: fahren, er fährt.'),
    rs('Welcher Satz ist richtig?', ['Beim Lesen vergesse ich die Zeit.', 'Beim lesen vergesse ich die Zeit.'], 'Beim Lesen vergesse ich die Zeit.', '„beim“ steckt den Artikel „dem“ in sich. Darum ist „Lesen“ ein Nomen und groß.'),
    rs('Welcher Satz ist richtig?', ['Das Blau des Himmels ist schön.', 'Das blau des Himmels ist schön.'], 'Das Blau des Himmels ist schön.', 'Mit Artikel wird die Farbe zum Nomen: das Blau.'),
    rs('Welcher Satz ist richtig?', ['Ich wünsche dir viel Glück.', 'Ich wünsche dir viel glück.'], 'Ich wünsche dir viel Glück.', 'Glück ist ein Nomen (das Glück) und wird großgeschrieben.'),
    rs('Welches Wort ist richtig geschrieben?', ['Rad', 'Rat'], 'Rad', 'Es geht um das Fahrrad. Verlängern: die Räder.'),
    rs('Welches Wort ist richtig geschrieben?', ['gefährlich', 'gefärlich'], 'gefährlich', 'Ableiten von „Gefahr“. Das h bleibt in der Wortfamilie.'),
    rs('Welches Wort ist richtig geschrieben?', ['Zettel', 'Zetel'], 'Zettel', 'Kurzes e, darum tt.')
  ];
  const komma = [
    rs('Welcher Satz ist richtig?', ['Ich kaufe Äpfel, Birnen und Bananen.', 'Ich kaufe Äpfel, Birnen, und Bananen.'], 'Ich kaufe Äpfel, Birnen und Bananen.', 'In einer Aufzählung steht vor „und“ kein Komma.'),
    rs('Welcher Satz ist richtig?', ['Wir spielen, singen und tanzen.', 'Wir spielen singen und tanzen.'], 'Wir spielen, singen und tanzen.', 'Aufgezählte Wörter werden mit Komma getrennt, außer vor „und“.'),
    rs('Welcher Satz ist richtig?', ['Es regnet, aber wir gehen raus.', 'Es regnet aber wir gehen raus.'], 'Es regnet, aber wir gehen raus.', 'Vor „aber“ steht immer ein Komma.'),
    rs('Welcher Satz ist richtig?', ['Ich bleibe zu Hause, weil ich krank bin.', 'Ich bleibe zu Hause weil ich krank bin.'], 'Ich bleibe zu Hause, weil ich krank bin.', 'Vor „weil“ beginnt ein Nebensatz. Er wird mit Komma abgetrennt.'),
    rs('Welcher Satz ist richtig?', ['Sie sagte: „Komm mit!“', 'Sie sagte „Komm mit!“'], 'Sie sagte: „Komm mit!“', 'Vor wörtlicher Rede steht ein Doppelpunkt, wenn der Begleitsatz vorne steht.'),
    rs('Welcher Satz ist richtig?', ['Mein Hund ist klein, frech und schnell.', 'Mein Hund ist klein frech und schnell.'], 'Mein Hund ist klein, frech und schnell.', 'Auch Adjektive in einer Aufzählung trennt man mit Komma.'),
    rs('Welcher Satz ist richtig?', ['Ich weiß, dass du recht hast.', 'Ich weiß dass du recht hast.'], 'Ich weiß, dass du recht hast.', 'Vor „dass“ steht immer ein Komma.'),
    rs('Welcher Satz ist richtig?', ['Lisa liest, Max malt und Ben baut.', 'Lisa liest Max malt und Ben baut.'], 'Lisa liest, Max malt und Ben baut.', 'Mehrere kurze Hauptsätze werden mit Komma getrennt.')
  ];

  const bold = (s) => s.replace(/\*\*(.+?)\*\*/g, '<mark>$1</mark>');
  const fromList = (topic, list, make) => ({
    count: list.length,
    make(p) {
      const i = p ? p[0] : Math.floor(Math.random() * list.length);
      return Object.assign({ key: topic + ':' + i }, make(list[i], i));
    }
  });
  const deutsch = {
    wortarten: Object.assign({ title: 'Wortarten', kc: 'Wortarten ermitteln' }, fromList('wortarten', wortarten, (x) => ({
      type: 'choice', prompt: 'Welche Wortart ist das markierte Wort?', sentence: bold(x.s),
      options: ['Nomen', 'Verb', 'Adjektiv', 'Pronomen', 'Präposition'], answer: x.a,
      explainRight: x.why, explainWrong: `Das markierte Wort „${x.w}“ gehört zur Wortart ${x.a}. ${x.why}`,
      hint: 'Artikelprobe für Nomen, Personalform für Verben, Steigerung für Adjektive.'
    }))),
    satzglieder: Object.assign({ title: 'Satzglieder', kc: 'Satzglieder erkennen' }, fromList('satzglieder', satzglieder, (x) => ({
      type: 'choice', prompt: 'Welches Satzglied ist markiert?', sentence: bold(x.s),
      options: ['Subjekt', 'Prädikat', 'Akkusativobjekt', 'Dativobjekt'], answer: x.a,
      explainRight: x.why, explainWrong: `Das markierte Satzglied ist das ${x.a}. ${x.why}`,
      hint: 'Frag: Wer oder was? (Subjekt) Wen oder was? (Akkusativ) Wem? (Dativ) Das Verb ist das Prädikat.'
    }))),
    zeitformen: Object.assign({ title: 'Zeitformen', kc: 'Tempora unterscheiden' }, fromList('zeitformen', zeitformen, (x) => ({
      type: 'choice', prompt: 'In welcher Zeitform steht der Satz?', sentence: x.s,
      options: ['Präsens', 'Präteritum', 'Perfekt', 'Futur I'], answer: x.a,
      explainRight: x.why, explainWrong: `Der Satz steht im ${x.a}. ${x.why}`,
      hint: 'Gibt es ein Hilfsverb (haben, sein, werden)? Das verrät Perfekt oder Futur.'
    }))),
    rechtschreibung: Object.assign({ title: 'Rechtschreibung', kc: 'Rechtschreibstrategien' }, fromList('rechtschreibung', rechtschreibung, (x) => ({
      type: 'choice', prompt: x.q, options: x.opts.slice().sort(), answer: x.a,
      explainRight: x.why, explainWrong: `Richtig ist: ${x.a}. ${x.why}`,
      hint: 'Verlängern, ableiten oder auf kurze und lange Vokale hören.'
    }))),
    komma: Object.assign({ title: 'Kommas und Satzzeichen', kc: 'Zeichensetzung' }, fromList('komma', komma, (x) => ({
      type: 'choice', prompt: x.q, options: x.opts.slice().sort(), answer: x.a, small: true,
      explainRight: x.why, explainWrong: `Richtig ist: ${x.a} ${x.why}`,
      hint: 'Aufzählung: Komma, aber nicht vor „und“. Vor aber, weil, dass: Komma.'
    })))
  };

  const SUBJECTS = [
    { id: 'mathe', name: 'Mathe', topics: math },
    { id: 'deutsch', name: 'Deutsch', topics: deutsch }
  ];

  function makeTask(key) {
    const [topic, params] = key.split(':');
    for (const s of SUBJECTS) {
      if (s.topics[topic]) {
        const p = params === undefined ? null : params.split(',').map(Number);
        const t = s.topics[topic].make(p);
        t.topic = topic; t.subject = s.id; t.topicTitle = s.topics[topic].title;
        return t;
      }
    }
    return null;
  }
  function newTask(subject, topic) {
    const s = SUBJECTS.find((x) => x.id === subject);
    const t = s.topics[topic].make(null);
    t.topic = topic; t.subject = subject; t.topicTitle = s.topics[topic].title;
    return t;
  }

  window.LB_CONTENT = { SUBJECTS, makeTask, newTask, gcd };
})();

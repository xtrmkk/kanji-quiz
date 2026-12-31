/* ── 四字熟語テスト：問題を作る部品（ブラウザ・Node 共通）──────────────
   語のデータは tools/data_yoji.txt（build_yoji.py が Q にして差しこむ）。

   Q の1語 = {w 語, y [読み…], m 意味, e 例文(〓), x わな, d [ちがう意味の語×3], b [正,誤]|null, s 似た語, o 反対の語}

   形（1文字）と、ねらい
     w 意味と読みから四字を書く      k 例文のカタカナを漢字で書く          …「書き」の形
     a 二字の穴うめ                  n 漢数字の穴うめ     g 誤字をさがして直す
     m 意味を選ぶ                    y 文に合う語を選ぶ   r 読みを書く
     s 似た意味の語を選ぶ            t 反対の意味の語を選ぶ
   小学校で習わない漢字（KYOIKU に無い字）は、書く形・穴うめでは先に刷っておく。

   形の決め方（assign）
     はじめての語 …… 1枚の中でいろいろな形になるように選ぶ
     2回目から …… 前の回が「書きの形で○」なら書き以外、そうでなければ書きの形。
                    だから「定着」までに、かならず一度は四字を書いて○になっている
                    （習う漢字が1字しかない3語は、書きの代わりに「読みを書く」。core）
     選択肢に出す語が、同じ用紙のほかの問題の語と重なる形は使わない（答えが見えるため）
   用紙の記録 f には「形＋たね2文字」を残す（同じ用紙をもう一度出せるように）。 */
const YG = (() => {
  const KY = [
'一右雨円王音下火花貝学気九休玉金空月犬見五口校左三山子四糸字耳七車手十出女小上森人水正生青夕石赤千川先早草足村大男竹中虫町天田土二日入年白八百文木本名目立力林六',
'引羽雲園遠何科夏家歌画回会海絵外角楽活間丸岩顔汽記帰弓牛魚京強教近兄形計元言原戸古午後語工公広交光考行高黄合谷国黒今才細作算止市矢姉思紙寺自時室社弱首秋週春書少場色食心新親図数西声星晴切雪船線前組走多太体台地池知茶昼長鳥朝直通弟店点電刀冬当東答頭同道読内南肉馬売買麦半番父風分聞米歩母方北毎妹万明鳴毛門夜野友用曜来里理話',
'悪安暗医委意育員院飲運泳駅央横屋温化荷界開階寒感漢館岸起期客究急級宮球去橋業曲局銀区苦具君係軽血決研県庫湖向幸港号根祭皿仕死使始指歯詩次事持式実写者主守取酒受州拾終習集住重宿所暑助昭消商章勝乗植申身神真深進世整昔全相送想息速族他打対待代第題炭短談着注柱丁帳調追定庭笛鉄転都度投豆島湯登等動童農波配倍箱畑発反坂板皮悲美鼻筆氷表秒病品負部服福物平返勉放味命面問役薬由油有遊予羊洋葉陽様落流旅両緑礼列練路和',
'愛案以衣位茨印英栄媛塩岡億加果貨課芽賀改械害街各覚潟完官管関観願岐希季旗器機議求泣給挙漁共協鏡競極熊訓軍郡群径景芸欠結建健験固功好香候康佐差菜最埼材崎昨札刷察参産散残氏司試児治滋辞鹿失借種周祝順初松笑唱焼照城縄臣信井成省清静席積折節説浅戦選然争倉巣束側続卒孫帯隊達単置仲沖兆低底的典伝徒努灯働特徳栃奈梨熱念敗梅博阪飯飛必票標不夫付府阜富副兵別辺変便包法望牧末満未民無約勇要養浴利陸良料量輪類令冷例連老労録',
'圧囲移因永営衛易益液演応往桜可仮価河過快解格確額刊幹慣眼紀基寄規喜技義逆久旧救居許境均禁句型経潔件険検限現減故個護効厚耕航鉱構興講告混査再災妻採際在財罪殺雑酸賛士支史志枝師資飼示似識質舎謝授修述術準序招証象賞条状常情織職制性政勢精製税責績接設絶祖素総造像増則測属率損貸態団断築貯張停提程適統堂銅導得毒独任燃能破犯判版比肥非費備評貧布婦武復複仏粉編弁保墓報豊防貿暴脈務夢迷綿輸余容略留領歴',
'胃異遺域宇映延沿恩我灰拡革閣割株干巻看簡危机揮貴疑吸供胸郷勤筋系敬警劇激穴券絹権憲源厳己呼誤后孝皇紅降鋼刻穀骨困砂座済裁策冊蚕至私姿視詞誌磁射捨尺若樹収宗就衆従縦縮熟純処署諸除承将傷障蒸針仁垂推寸盛聖誠舌宣専泉洗染銭善奏窓創装層操蔵臓存尊退宅担探誕段暖値宙忠著庁頂腸潮賃痛敵展討党糖届難乳認納脳派拝背肺俳班晩否批秘俵腹奮並陛閉片補暮宝訪亡忘棒枚幕密盟模訳郵優預幼欲翌乱卵覧裏律臨朗論'];
  const KYOIKU = new Set(KY.join(''));
  const NUM = '一二三四五六七八九十百千万';
  const WRITE = 'wk', ALL = 'wkangmyrst';
  const NAME = { w: '四字を書く', k: 'カタカナを漢字に', a: '穴うめ', n: '漢数字', g: '誤字を直す',
                 m: '意味', y: '使い方', r: '読み', s: '似た意味', t: '反対の意味' };
  // 意味を見ても、辞書にある別の語が入ってしまう穴の位置（0から数える）
  const ANG = {
    千差万別: ['1,3'], 千変万化: ['1,3'],            // 千種万様・千姿万態
    一長一短: ['1,3'],                               // 一利一害
    一日千秋: ['0,2', '1,2'],                        // 一日三秋
    四六時中: ['0,2', '0,3'],                        // 二六時中
    九死一生: ['0,2', '0,3'],                        // 十死一生
    一挙両得: ['0,3', '1,3'],                        // 一挙両全
    右往左往: ['0,2'],                               // 左往右往
    独立独歩: ['0,3', '1,3'],                        // 独立独行
    問答無用: ['0,3', '1,3'],                        // 問答無役
    起承転結: ['0,3', '1,3'],                        // 起承転合
  };
  const NNG = new Set(['一日千秋', '四六時中', '九死一生']);   // 上と同じわけで、漢数字の穴うめにしない

  const known = c => KYOIKU.has(c);
  const isNum = c => NUM.includes(c);
  /** 穴の位置。前半と後半から1つずつ（「一致□□」のように半分まるごと空けると別解が出る） */
  function holes(q){
    const out = [];
    for(const i of [0, 1]) for(const j of [2, 3])
      if(known(q.w[i]) && known(q.w[j]) && !(ANG[q.w] || []).includes(i + ',' + j)) out.push([i, j]);
    return out;
  }
  /** かならず一度は○にする形。習う漢字が1字しかない語（竜頭蛇尾など3語）は、書きの代わりに読み */
  const core = q => [...q.w].filter(known).length >= 2 ? WRITE : 'r';
  function forms(q){
    return [...ALL].filter(f => ({
      w: () => core(q) === WRITE, k: () => core(q) === WRITE,
      a: () => holes(q).length > 0,
      n: () => [...q.w].filter(isNum).length >= 2 && !NNG.has(q.w),
      g: () => !!q.b, s: () => !!q.s, t: () => !!q.o,
    }[f] || (() => true))());
  }
  /** 用紙に刷る選択肢の語（その問題の語のほかに） */
  function shown(q, f){
    return f === 'y' ? q.d : f === 's' ? [q.s, ...q.d] : f === 't' ? [q.o, ...q.d] : [];
  }

  function rng(seed){
    let h = 2166136261;
    for(const c of seed){ h ^= c.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; }
    return () => { h = (h + 0x6D2B79F5) >>> 0; let t = h;
      t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function mix(a, r){ a = a.slice(); for(let i = a.length - 1; i > 0; i--){
    const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const kata = s => s.replace(/[ぁ-ゖ]/g, c => String.fromCharCode(c.charCodeAt(0) + 96));

  /** 1問を作る。code = 形＋たね。
      返り値 {f, ask 問いの文, mean, sent [前, 語の所, 後], big 見出しの語, cells [{c, blank}], opts [文…], ans [{lab, v, kind}]} */
  function make(q, code, BY){
    const f = code[0], r = rng(q.w + code.slice(1)), o = { f };
    const [e1, e2] = q.e.split('〓');
    const cells = blank => [...q.w].map((c, i) => ({ c, blank: blank(c, i) }));
    const choose = (ok, ng) => {
      o.opts = mix([ok, ...ng], r);
      o.ans = [{ lab: '', v: 'アイウエ'[o.opts.indexOf(ok)], kind: 'pick' }];
    };
    if(f === 'w'){
      o.ask = '次の意味と読みに合う四字熟語を、漢字で書きなさい。';
      o.mean = q.m; o.yomi = q.y[0]; o.cells = cells(known);
    }else if(f === 'k'){
      o.ask = '――線部を、漢字の四字熟語に直しなさい。';
      o.sent = [e1, kata(q.y[0]), e2]; o.cells = cells(known);
    }else if(f === 'a'){
      const hs = holes(q), h = hs[Math.floor(r() * hs.length)];
      o.ask = '□に漢字を入れて、次の意味の四字熟語を完成させなさい。';
      o.mean = q.m; o.cells = cells((c, i) => h.includes(i));
    }else if(f === 'n'){
      o.ask = '□に漢数字を入れて、次の意味の四字熟語を完成させなさい。';
      o.mean = q.m; o.cells = cells(isNum);
    }else if(f === 'g'){
      o.ask = '――線部の四字熟語から、まちがっている漢字を一字ぬき出し、正しい字に直しなさい。';
      o.sent = [e1, q.w.replace(q.b[0], q.b[1]), e2];
      o.ans = [{ lab: 'まちがい', v: q.b[1], kind: 'one' }, { lab: '正しい字', v: q.b[0], kind: 'one' }];
    }else if(f === 'm'){
      o.ask = '次の四字熟語の意味として正しいものを選び、記号で答えなさい。';
      o.big = q.w; choose(q.m, [q.x, ...mix(q.d, r).slice(0, 2).map(w => BY.get(w).m)]);
    }else if(f === 'y'){
      o.ask = '（　）に入る四字熟語を選び、記号で答えなさい。';
      o.sent = [e1, null, e2]; choose(q.w, q.d);
    }else if(f === 'r'){
      o.ask = '次の四字熟語の読みを、ひらがなで書きなさい。';
      o.big = q.w; o.ans = [{ lab: '', v: q.y.join('／'), kind: 'line' }];
    }else if(f === 's' || f === 't'){
      o.ask = `次の四字熟語と${f === 's' ? '似た' : '反対の'}意味のものを選び、記号で答えなさい。`;
      o.big = q.w; choose(f === 's' ? q.s : q.o, q.d);
    }else throw new Error('形がわからない ' + code);
    return o;
  }

  /** 前の結果。tests（新しい順の記録）から、語ごとに採点ずみの最後の {f, ok} と、出た形の一覧 */
  function history(tests){
    const h = new Map();
    tests.slice().reverse().forEach(t => {
      if(!t.w || !t.f) return;
      const ng = new Set([...t.w, ...(t.t || [])]);
      t.ids.forEach(k => {
        const c = t.f[k]; if(!c) return;
        const s = h.get(k) || { used: [] };
        s.f = c[0]; s.ok = !ng.has(k); s.used.push(c[0]); h.set(k, s);
      });
    });
    return h;
  }
  /** 1枚分の形を決める。{語: 形＋たね} */
  function assign(list, hist, rand){
    rand = rand || Math.random;
    const inSheet = new Set(list.map(q => q.w)), cnt = {}, out = {};
    const C = '0123456789abcdefghijklmnopqrstuvwxyz';
    // 書きに決まっている語を先に、形の少ない語をその次に決める
    const must = q => { const s = hist.get(q.w); return !!s && !(core(q).includes(s.f) && s.ok); };
    mix(list, rand).sort((a, b) => must(b) - must(a)).forEach(q => {
      const s = hist.get(q.w);
      let fs = forms(q).filter(f => !shown(q, f).some(w => inSheet.has(w)));
      if(s) fs = fs.filter(f => core(q).includes(f) === must(q));
      if(s){ const nw = fs.filter(f => !s.used.includes(f)); if(nw.length) fs = nw; }
      const min = Math.min(...fs.map(f => cnt[f] || 0));
      fs = fs.filter(f => (cnt[f] || 0) === min);
      const f = fs[Math.floor(rand() * fs.length)];
      cnt[f] = (cnt[f] || 0) + 1;
      out[q.w] = f + C[Math.floor(rand() * 36)] + C[Math.floor(rand() * 36)];
    });
    return out;
  }
  return { KY, KYOIKU, NUM, WRITE, core, ALL, NAME, known, holes, forms, shown, make, history, assign, rng };
})();
if(typeof module !== 'undefined') module.exports = YG;

/* Original editorial pastry illustrations. Archive artwork is illustrative, not a photo of the finished recipe. */
(() => {
  const C={cream:'#fff2d7',gold:'#dba367',brown:'#92573c',choc:'#57302d',dark:'#432728',berry:'#a94c6d',pink:'#e8a2ad',lime:'#a0ad64',purple:'#9270a5',orange:'#edab55'};
  const {cream,gold,brown,choc,dark,berry,pink,lime,purple,orange}=C;
  const E=(cx,cy,rx,ry,fill,extra='')=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;
  const P=(d,fill,stroke='none',w=1.5)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const G=(x,y,s,children)=>`<g transform="translate(${x} ${y}) scale(${s})">${children}</g>`;
  const R=(x,y,r,color)=>E(x,y,r,r,color)+E(x-r*.26,y-r*.3,r*.23,r*.16,'#fff','opacity=".45"');
  const leaf=(x,y,color='#72885b')=>P(`M${x} ${y}q-18 -18 -26 -7q9 15 26 7M${x} ${y}q6 -19 21 -17q-1 16 -21 17`,color);
  const berries=(x,y,color=berry)=>leaf(x,y-4)+R(x-12,y,8,color)+R(x+4,y-5,10,color)+R(x+15,y+4,7,color);
  const crumb=(x,y,w,h,color)=>Array.from({length:24},(_,i)=>E(x+((i*37)%97)/97*w,y+((i*23)%89)/89*h,1.1+(i%3)*.4,.7,color,'opacity=".46"')).join('');
  const icing=(x,y,color=cream)=>P(`M${x-13} ${y}q-4 -8 5 -11q-2 -8 6 -11q-1 -5 5 -9q-1 9 7 14q9 3 5 11q10 8 -20 6Z`,color,'#aa7965',.7);
  const cake=(x,y,w,h,body,top,fill=cream,dec='berries',layers=3)=>{
    let left=x-w/2,right=x+w/2,ry=w*.19;
    let out=P(`M${left} ${y}v${h}q${w/2} ${ry*2} ${w} 0V${y}Z`,body,'#8c594d',1.1);
    for(let i=1;i<=layers;i++){let z=y+h*i/(layers+1);out+=P(`M${left+1} ${z}q${w/2-1} ${ry*2-1} ${w-2} 0`,'none',fill,Math.min(7,h/(layers+2)*.38));}
    out+=E(x,y,w/2,ry,top,'stroke="#8c594d" stroke-width="1.1"')+E(x-8,y-3,w*.36,ry*.58,'#fff','opacity=".10"');
    if(dec==='berries')out+=berries(x,y-4); if(dec==='cream')out+=icing(x-26,y-1)+icing(x+26,y+1)+icing(x,y-9);if(dec==='citrus')out+=citrus(x-12,y-4,17,orange)+citrus(x+12,y-7,15,orange);if(dec==='choc')out+=P(`M${x-26} ${y+3}l10 -27 16 24 12 -18 13 24Z`,dark)+P(`M${x-20} ${y-3}l10 -16 5 12`,'none','#b07b55',1.1);if(dec==='flowers')out+=berries(x-13,y-3,pink)+berries(x+13,y-6,'#f2c7cb');if(dec==='nuts')out+=crumb(x-w*.32,y-ry*.5,w*.64,ry,gold);
    return out;
  };
  const citrus=(x,y,r,col=lime)=>E(x,y,r,r*.72,col,'stroke="#9a9162" stroke-width="1"')+E(x,y,r*.8,r*.56,'#fff3cb')+Array.from({length:7},(_,i)=>{const a=i*Math.PI*2/7;return P(`M${x} ${y}L${x+r*.72*Math.cos(a)} ${y+r*.47*Math.sin(a)}`,'none',col,1.3)}).join('');
  const slice=(x,y,body,top,fill=cream,dec='none')=>G(x,y,1,P('M-50 -19L18 -45 53 -19 53 34 -50 18Z',body,'#805143')+P('M-50 -19L18 -45 53 -19 0 3Z',top,'#805143')+P('M-50 -5L0 16 53 -4M-50 8L0 29 53 10','none',fill,6)+P('M0 3V29','none','#805143',1)+crumb(-47,-3,42,18,fill)+(dec==='berries'?berries(10,-30):dec==='citrus'?citrus(14,-31,13,orange):dec==='choc'?P('M8 -32l14 -15 13 25Z',dark):''));
  const cup=(x,y,w,h,colors,topping='berry')=>{let out='';const left=x-w/2,right=x+w/2;out+=P(`M${left} ${y}h${w}l-${w*.15} ${h}q-${w*.35} 15 -${w*.7} 0Z`,colors[0],'#92756a',1.35);colors.slice(1).forEach((c,i)=>{let z=y+h*(i+1)/colors.length;let inset=w*.15*(i+1)/colors.length;out+=P(`M${left+inset} ${z}q${w/2-inset} 14 ${w-2*inset} 0`,'none',c,Math.min(13,h/colors.length*.8))});out+=E(x,y,w/2,12,colors[0],'stroke="#92756a" stroke-width="1.2"')+P(`M${left+6} ${y+11}l6 ${h*.65}`,'none','#fffaf0',3);if(topping==='berry')out+=berries(x,y-5);if(topping==='cream')out+=icing(x,y-3);if(topping==='citrus')out+=citrus(x,y-6,17,orange);if(topping==='choc')out+=P(`M${x-12} ${y}l4 -27 25 23Z`,dark);return out};
  const tart=(x,y,w,center,decor='apple')=>{let out=E(x,y+10,w/2,w*.24,brown)+E(x,y,w/2,w*.24,gold,'stroke="#9e654d" stroke-width="1.5"')+E(x,y,w*.43,w*.18,center);for(let i=0;i<14;i++){let a=i*Math.PI*2/14;out+=E(x+w*.47*Math.cos(a),y+w*.21*Math.sin(a),3.1,2.5,brown,'opacity=".45"')}if(decor==='apple'){for(let i=0;i<8;i++){let a=i*Math.PI*2/8;out+=`<g transform="translate(${x} ${y}) rotate(${i*45})">`+P('M-5 -4Q-16 -25 0 -27Q16 -25 5 -4Z',orange,brown,.8)+'</g>'}}else if(decor==='berry'){out+=berries(x-23,y)+berries(x+20,y-5)}else if(decor==='lime'){out+=citrus(x-15,y,17,lime)+citrus(x+16,y-8,15,lime)}else if(decor==='cream'){out+=icing(x-25,y)+icing(x,y-8)+icing(x+25,y)}else if(decor==='caramel'){out+=Array.from({length:9},(_,i)=>E(x+Math.cos(i*2.4)*w*.26,y+Math.sin(i*2.4)*w*.1,12,6,'#bc783c','stroke="#a46935" stroke-width=".6"')).join('')}return out};
  const biscuit=(x,y,color=gold,shape='round')=>shape==='square'?G(x,y,1,P('M-17 -12l21 -8 17 10v19l-22 8 -20 -10Z',color,brown)+P('M-17 -12l18 10 20 -8','none',cream,2)+crumb(-13,-8,25,15,brown)):G(x,y,1,E(0,4,20,15,brown)+E(0,0,20,14,color,'stroke="#9e654d" stroke-width=".8"')+crumb(-15,-9,30,16,brown));
  const mac=(x,y,color=pink)=>G(x,y,1,E(0,7,24,13,color,'stroke="#98605f" stroke-width="1"')+P('M-23 0q22 11 46 0','none',cream,6)+E(0,-5,24,12,color,'stroke="#98605f" stroke-width="1"')+crumb(-18,-1,36,5,brown));
  const choux=(x,y,glaze=choc)=>G(x,y,1,E(0,5,24,20,gold,'stroke="#966346"')+P('M-23 0q9 -16 23 -14t23 14q-23 8 -46 0Z',glaze)+P('M-18 9q16 6 36 0','none',cream,4));
  const roll=(x,y,color=gold,filling=cream)=>G(x,y,1,P('M-59 -20L10 -43Q49 -41 57 -5L46 26 -24 41Z',color,brown)+E(-25,10,34,35,color,'stroke="#9b6d48" stroke-width="1.5"')+P('M-25 10q18 -23 29 -4q9 27 -22 38q-39 9 -42 -24q-4 -32 27 -43','none',filling,8)+crumb(-51,-10,49,45,brown));
  const chocolate=(x,y,col=choc)=>G(x,y,1,P('M-43 -22l53 -13 42 23v31l-53 15 -42 -23Z',col,dark)+P('M-43 -22l42 24 53 -14M-26 -25l42 22M-9 -30l42 22M-22 -10l53 -13M-1 2v32','none','#a77963',1.5));
  const bowl=(x,y,fill=cream)=>G(x,y,1,P('M-55 -7h110q-4 48 -55 48t-55 -48Z','#c59a84','#795747')+E(0,-7,55,16,fill,'stroke="#795747" stroke-width="1.2"')+P('M-2 -8l48 -52M-10 -6q-15 -23 8 -28M-10 -6q6 -30 20 -26M-10 -6q17 -19 28 -20','none','#7e665d',2.5));
  const truffle=(x,y,col=choc)=>G(x,y,1,E(0,3,20,18,col,'stroke="#68463c"')+crumb(-13,-9,26,20,gold)+E(-5,-5,9,4,'#fff','opacity=".12"'));
  const art={
    'archive-1-1':['#ead8d2',()=>slice(160,92,choc,brown,'#b17c56','choc')+chocolate(233,111)],
    'archive-1-2':['#f0e3ca',()=>biscuit(109,78)+biscuit(158,68,gold,'square')+biscuit(205,85,'#c48d61')+biscuit(134,118,'#e8c28e','square')+biscuit(184,119,gold)],
    'archive-1-3':['#f2e6ce',()=>slice(158,90,'#b9814c','#f5d8a0',cream)+P('M110 61l49 -16 41 19','none','#fff5e0',4)+crumb(120,68,80,33,brown)],
    'archive-1-4':['#e9d8d2',()=>G(140,107,.83,slice(0,0,choc,brown,'#714438'))+E(183,76,31,29,cream,'stroke="#c8a789"')+P('M110 126q37 10 82 -2','none',berry,6)+berries(225,112)],
    'archive-1-5':['#f2e2ca',()=>tart(160,91,151,'#ddb674','apple')],
    'archive-1-6':['#f0dfe3',()=>cake(160,74,134,48,'#fff0d6',cream,'#f4d6bd','berries',0)+Array.from({length:8},(_,i)=>icing(106+i*15,76+Math.sin(i)*4)).join('')+berries(160,62)],
    'archive-1-7':['#e4e8d1',()=>tart(160,96,146,'#e5d27d','cream')+citrus(227,120,23,lime)],
    'archive-1-8':['#f2dfcb',()=>choux(112,88,cream)+choux(167,72,gold)+choux(213,106,choc)+choux(146,119,cream)],
    'archive-1-9':['#f2e0cc',()=>cake(159,74,126,49,gold,cream,'#f9e5bf','citrus',2)+citrus(231,122,17,orange)],
    'archive-1-10':['#eadddf',()=>cup(160,64,91,57,['#ad4563',cream,'#f8e5cd'],'berry')],
    'archive-1-11':['#eee2d4',()=>biscuit(102,83,'#e6be84','square')+biscuit(150,72,'#bc8657')+mac(203,82,'#dca77a')+biscuit(133,116,'#d6a977')+biscuit(187,114,choc,'square')],
    'archive-2-1':['#f3e3c9',()=>roll(160,85,gold,'#f7e1a0')+citrus(232,115,17,orange)+crumb(187,72,39,35,brown)],
    'archive-2-2':['#eddfc8',()=>cake(160,74,137,48,'#dba66c','#f4c76d',cream,'citrus',3)+leaf(204,65)],
    'archive-2-3':['#e8d6d1',()=>cake(159,76,141,46,choc,'#70463c','#ae7150','choc',1)],
    'archive-2-4':['#f1e6d5',()=>G(159,100,1,P('M-72 18l97 -34 54 14 -97 33Z','#e7b77a',brown)+P('M-72 10l97 -34 54 14 -97 33Z','#f3d7a2',brown)+P('M-72 2l97 -34 54 14 -97 33Z',cream,brown)+P('M-68 -5l97 -34 47 13 -91 38Z','#f4e0b3',brown)+P('M-15 4l30 -29 34 -8','none','#c49b6c',2))],
    'archive-2-5':['#efe1cb',()=>roll(148,90,'#c58d50','#dbaf6f')+E(227,92,26,25,choc,'stroke="#71473e"')+P('M94 112l75 -25','none','#fff1d5',3)],
    'archive-2-6':['#f0dfc7',()=>tart(160,95,146,'#bc803f','caramel')],
    'archive-2-7':['#f2e7cc',()=>cup(160,50,91,73,['#eeb75a','#fff0d6','#f4cd7b'],'citrus')],
    'archive-2-8':['#e7d4ce',()=>cake(156,79,95,45,choc,'#6f4339','#88533e','none',0)+P('M156 65q-15 17 -8 34t59 25q10 -21 -24 -25q-19 -8 -13 -28Z','#48262b')+E(226,101,24,20,cream)],
    'archive-2-9':['#e4d6ce',()=>G(160,92,1,P('M-65 -26l87 -18 44 24v58l-88 15 -43 -24Z',choc,dark)+P('M-65 -26l87 -18 44 24 -88 19Z','#49272b')+Array.from({length:4},(_,i)=>P(`M-65 ${-12+i*10}l43 24 88 -15`,'none',i%2?gold:cream,4)).join('')+P('M-5 -28q12 -11 26 -1','none','#dfbc79',2))],
    'archive-2-10':['#f1e1ce',()=>cup(109,72,65,48,['#dba06b',cream],'cream')+cake(202,91,80,26,cream,'#b97d3d',gold,'none',0)],
    'archive-2-11':['#f0dfce',()=>slice(159,91,'#b77a48','#945635','#dbb178')+crumb(111,65,90,62,dark)+biscuit(236,119,gold)],
    'archive-2-12':['#eae4d6',()=>cake(143,70,112,51,'#deb47c','#f2d59b','#ebc28b','none',0)+G(224,103,.47,bowl(0,0))],
    'archive-3-1':['#f1e4e2',()=>cake(160,96,143,37,cream,'#fff7ed','#f3d8d8','none',0)+cake(160,69,102,28,cream,'#fff7ed','#f3d8d8','none',0)+cake(160,45,63,23,cream,'#fff7ed',pink,'flowers',0)],
    'archive-3-2':['#eed8dc',()=>cake(160,67,133,54,'#d9a0b7','#ebc5cb','#eacbd0','flowers',0)+P('M101 102q60 34 118 0','none','#fff2e4',5)],
    'archive-3-3':['#f1e4cd',()=>cake(160,77,137,44,'#dfb174','#f4d394',cream,'none',0)+crumb(101,68,114,22,brown)],
    'archive-3-4':['#e9dae0',()=>cake(160,77,140,41,'#f7e6ca','#c47f9d','#e6b6c3','berries',1)],
    'archive-3-5':['#e9d8d1',()=>cup(135,64,84,58,[choc,'#a46b53'],'choc')+E(219,98,29,25,orange,'stroke="#cb8b4a"')+citrus(238,121,14,orange)],
    'archive-3-6':['#f0e4cf',()=>cup(160,54,91,65,['#f6e6c1','#e4c68a'],'cream')+leaf(177,44)],
    'archive-3-7':['#e6d6cc',()=>slice(160,95,'#bd8b65','#8b5948',cream)+crumb(116,52,94,35,choc)],
    'archive-3-8':['#ebdeeb',()=>cup(160,60,98,60,['#f7edde','#c6a0ca','#efe0e8'],'berry')+berries(229,123,purple)],
    'archive-3-9':['#f0e0d6',()=>G(108,96,.63,cake(0,-23,83,42,'#dcad68','#f0c86f',cream,'citrus',1))+G(167,105,.72,cake(0,-20,79,37,'#d6a7bf','#ae628c',cream,'berries',0))+G(228,94,.63,cup(0,-24,80,44,[choc,cream],'choc'))],
    'archive-3-10':['#f3e3d0',()=>truffle(110,86,gold)+mac(159,82,pink)+biscuit(210,84,'#e9bb80','square')+truffle(139,119,choc)+mac(194,118,lime)],
    'archive-3-11':['#ebdfd4',()=>truffle(108,90,choc)+truffle(155,70,brown)+truffle(201,91,choc)+truffle(142,120,gold)+truffle(187,121,'#b16b69')],
    'archive-3-12':['#eee3dd',()=>cake(132,94,111,37,cream,'#fff7ed',pink,'none',0)+cake(132,67,78,28,cream,'#fff7ed',pink,'flowers',0)+G(223,101,.6,bowl(0,0))],
    'archive-4-1':['#e7d6cd',()=>G(142,94,1.12,chocolate(0,0))+truffle(216,112)+truffle(245,92,brown)],
    'archive-4-2':['#eadbc9',()=>truffle(116,89)+truffle(160,76,brown)+truffle(205,100)+truffle(147,119)+truffle(190,130)],
    'archive-4-3':['#e4e8d2',()=>P('M92 90q30 -60 109 -40q33 10 30 43q-31 -17 -62 0q-36 18 -47 38Z','#a9b977','#7f945a',2)+P('M99 93q48 -49 117 -32','none',cream,9)+citrus(233,109,20,lime)+crumb(124,73,65,23,'#64713c')],
    'archive-4-4':['#ece2d5',()=>G(134,89,.8,bowl(0,0))+choux(207,79,cream)+biscuit(213,122,gold,'square')],
    'archive-4-5':['#efdce1',()=>mac(112,91,pink)+mac(205,89,berry)+G(159,115,1.1,mac(0,0,'#d78099'))+berries(165,55)],
    'archive-4-6':['#e3d2d0',()=>cake(160,70,150,51,choc,'#623239','#64333b','choc',0)+P('M101 65q40 -20 88 -5','none','#e4afa5',3)],
    'archive-4-7':['#e8daeb',()=>G(132,91,.9,cake(0,-18,95,52,purple,'#aa83b6','#e2bfdd','berries',0))+mac(211,102,purple)+berries(229,121,'#75517d')],
    'archive-4-8':['#eaded2',()=>G(133,107,.78,chocolate(0,0))+cup(211,68,69,49,[cream,'#e3c4a0'],'choc')],
    'archive-4-9':['#e8d5d8',()=>cake(160,74,143,48,choc,'#674036',cream,'cream',3)+berries(160,63,'#a63d50')],
    'archive-4-10':['#f0e2c7',()=>cake(160,76,135,44,'#c99c61','#e0b766',cream,'nuts',0)+P('M149 77q-35 -38 11 -45q42 2 12 37','none','#ad7738',5)+P('M157 71l24 -28 15 35Z',dark)]
  };
  window.recipeArtwork=(id)=>{
    const entry=art[id]; if(!entry)return null;
    return `<svg class="recipe-artwork" style="background:${entry[0]}" viewBox="0 0 320 160" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><rect width="320" height="160" fill="${entry[0]}"/><ellipse cx="160" cy="81" rx="112" ry="69" fill="#fffaf1" opacity=".34"/><ellipse cx="160" cy="136" rx="115" ry="14" fill="#694239" opacity=".10"/><ellipse cx="160" cy="127" rx="108" ry="20" fill="#f9f1e4" stroke="#bea094" stroke-width=".8"/><ellipse cx="160" cy="125" rx="91" ry="14" fill="#e8d9c6" opacity=".32"/>${entry[1]()}<g stroke="#99756d" opacity=".55" stroke-width="1.1" stroke-linecap="round"><path d="M54 69v12m-6 -6h12M267 76v12m-6 -6h12M72 104v7m-3.5 -3.5h7M251 106v7m-3.5 -3.5h7" fill="none"/></g></svg>`;
  };
  window.recipeArtworkIds=Object.keys(art);
})();

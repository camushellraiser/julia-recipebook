/* One presentation model for the recovered archive and Julia's own recipes. */
(() => {
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const clean=v=>String(v??'').trim().replace(/\t+/g,' ').replace(/ {2,}/g,' ');
  const lines=v=>String(v??'').split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
  const amount='(?:\\d+(?:[.,]\\d+)?(?:\\s*[-–]\\s*\\d+(?:[.,]\\d+)?)?(?:\\s+\\d+\\s*[/]\\s*\\d+|\\s*[/]\\s*\\d+)?|[¼½¾⅓⅔⅛]|una?|dos|tres|cuatro)';
  const unit='(?:kg|kgs?\\.?|kilogramos?|kilos?|g|grs?\\.?|gramos?|mg|ml|mL|l|litros?|cdas?\\.?|cucharadas?|cdtas?\\.?|cucharaditas?|tazas?|pzas?\\.?|piezas?|unidades?|paquetes?|latas?|hojas?|gotas?|pizcas?|vasos?|dientes?|ramitas?)';
  const prefix=new RegExp('^('+amount+'(?:\\s*'+unit+'(?=\\s|$))?)\\s+(.+)$','i');
  const suffix=new RegExp('^(.+?)\\s+('+amount+'\\s*'+unit+'(?:\\s*\\(.*\\))?|c\\s*/\\s*n|al gusto|a gusto|cantidad necesaria)$','i');
  function ingredientLine(line){
    const sep=line.match(/^(.+?)\s+(?:—|–|⇒|\|)\s+(.+)$/);
    if(sep)return {type:'ingredient',name:clean(sep[1]),qty:clean(sep[2])};
    const tab=line.match(/^(.+?)\t+(.+)$/);if(tab)return {type:'ingredient',name:clean(tab[1]),qty:clean(tab[2])};
    const s=clean(line),p=s.match(prefix),end=s.match(suffix);
    if(p)return {type:'ingredient',name:p[2],qty:p[1]};
    if(end)return {type:'ingredient',name:end[1],qty:end[2]};
    return {type:'ingredient',name:s,qty:''};
  }
  function personal(r){
    const items=[];
    for(const l of lines(r.ingredients)){if(/^#\s+/.test(l))items.push({type:'heading',text:l.replace(/^#\s+/,'')});else items.push(ingredientLine(l));}
    for(const l of lines(r.steps)){if(/^#\s+/.test(l))items.push({type:'heading',text:l.replace(/^#\s+/,'')});else items.push({type:'step',text:l.replace(/^\d+[.)]\s+/,'')});}
    if(r.notes)items.push({type:'note',text:r.notes});
    return {items,intro:[],reference:[]};
  }
  function fold(title,texts,cls=''){if(!texts?.length)return '';return '<details class="cook-reference '+cls+'"><summary>'+esc(title)+' <span>Consultar</span></summary><div>'+texts.map(t=>'<p>'+esc(t)+'</p>').join('')+'</div></details>'}
  function render(r){
    const model=r.source==='archive'?window.COOKBOOK?.[r.id]:personal(r);
    if(!model)return '<p class="subtle">No se pudo abrir la versión de cocina. El documento original está disponible arriba.</p>';
    const items=model.items||[];let ingredients=0,steps=0;const rows=[],classroom=[],diagrams=[];let group=[],kind=null;
    const flush=()=>{if(!group.length)return;if(kind==='ingredient'){
      rows.push('<section class="cook-section ingredient-section"><div class="cook-section-title"><h3>Ingredientes</h3><span>CANTIDAD</span></div><div class="cook-ingredients">'+group.join('')+'</div></section>');
    }else if(kind==='step'){rows.push('<section class="cook-section step-section"><div class="cook-section-title"><h3>Preparación</h3></div><ol class="cook-steps">'+group.join('')+'</ol></section>')}
    else if(kind==='note'){rows.push('<aside class="cook-note"><span>'+(group.length===1?'NOTA':'NOTAS')+'</span>'+group.join('')+'</aside>')}
    else if(kind==='technique'){const content=group.filter(Boolean);if(content.length)rows.push('<details class="cook-reference cook-techniques"><summary>Técnicas de esta preparación <span>Consultar</span></summary><ul>'+content.join('')+'</ul></details>')}
    else rows.push(group.join(''));group=[];kind=null;};
    const add=(type,html)=>{if(kind!==type){flush();kind=type}group.push(html)};
    for(const x of items){
      if(x.type==='classroom'){classroom.push(x.text);continue}
      if(x.type==='diagram'){diagrams.push(x.text);continue}
      if(x.type==='marker'){flush();continue}
      if(x.type==='heading'){flush();rows.push('<h3 class="cook-component'+(x.major?' major':'')+'">'+esc(x.text)+(x.detail?'<small class="cook-component-meta">'+esc(x.detail)+'</small>':'')+'</h3>');continue}
      if(x.type==='ingredient'){
        ingredients++;const label='Ingrediente '+ingredients+': '+x.name+(x.qty?', '+x.qty:'');
        add('ingredient','<label class="cook-ingredient"><input type="checkbox" data-cook-check="ingredient" aria-label="'+esc(label)+'"><span class="ingredient-name">'+esc(x.name)+(x.detail?'<small>'+esc(x.detail)+'</small>':'')+'</span><span class="ingredient-qty">'+(x.qty?esc(x.qty):'<span class="qty-missing" title="Cantidad no indicada">—</span>')+'</span></label>');
      }else if(x.type==='step'){
        steps++;add('step','<li class="cook-step"><label><input type="checkbox" data-cook-check="step" aria-label="Marcar paso '+steps+' como completado"><span class="step-number">'+steps+'</span><span class="step-copy">'+esc(x.text)+'</span></label></li>');
      }else if(x.type==='note'){add('note','<p>'+esc(x.text.replace(/^nota\s*:\s*/i,''))+'</p>')}
      else if(x.type==='technique'){add('technique',/^técnicas\s*:?$/i.test(x.text)?'':'<li>'+esc(x.text)+'</li>')}
    }
    flush();
    const summary='<div class="cook-summary"><div><span lang="fr">MISE EN PLACE</span><strong><b data-count="ingredient">0</b> / '+ingredients+'</strong><small>ingredientes listos</small><progress data-progress="ingredient" value="0" max="'+Math.max(1,ingredients)+'"></progress></div><div><span>PREPARACIÓN</span><strong><b data-count="step">0</b> / '+steps+'</strong><small>pasos completados</small><progress data-progress="step" value="0" max="'+Math.max(1,steps)+'"></progress></div></div>';
    const empty=!steps?'<aside class="cook-note"><span>PREPARACIÓN</span><p>'+(r.source==='archive'?'El documento original no especifica instrucciones de preparación. Se conservan sus ingredientes y notas sin inventar pasos.':'Aún no hay pasos de preparación en esta receta.')+'</p></aside>':'';
    return '<div class="cookbook">'+summary+'<div class="cook-flow">'+rows.join('')+empty+'</div>'+fold('Técnicas y contexto',model.intro)+fold('Material de consulta y teoría',[].concat(diagrams.length?['Esquema del documento original (consulta el Word para ver la imagen):',...diagrams]:[],model.reference||[]))+fold('Indicaciones de la escuela y materiales adicionales',[...new Set(classroom)])+(r.source==='personal'&&r.fileData?'<section class="cook-section"><div class="cook-section-title"><h3>Documento adjunto</h3></div><button class="outlined" id="downloadAttachment">↓ '+esc(r.filename)+'</button></section>':'')+'<p class="cook-footnote">'+(r.source==='archive'?'Formato de lectura organizado a partir del documento original. Las cantidades y las instrucciones proceden del Word; una cantidad no indicada se muestra con un guion.':'Marca los ingredientes y pasos conforme los completes.')+'</p></div>';
  }
  function update(root){
    for(const type of ['ingredient','step']){
      const inputs=[...root.querySelectorAll('[data-cook-check="'+type+'"]')],n=inputs.filter(x=>x.checked).length;
      const count=root.querySelector('[data-count="'+type+'"]'),progress=root.querySelector('[data-progress="'+type+'"]');
      if(count)count.textContent=n;if(progress)progress.value=n;
    }
  }
  window.Cooking={render,update,ingredientLine,model:r=>r.source==='archive'?window.COOKBOOK?.[r.id]:personal(r)};
})();

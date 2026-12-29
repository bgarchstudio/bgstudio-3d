// BG Studio 3D · V3.1.76 Site Content + Placement Center
(() => {
  const state = { content: null, products: [] };
  const $ = (s, root=document) => root.querySelector(s);
  const esc = value => String(value ?? '').replace(/[&<>'"]/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[ch]));
  const api = async (path, options={}) => {
    const res = await fetch(path, {cache:'no-store', headers:{'Content-Type':'application/json', ...(options.headers||{})}, ...options});
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.ok === false) throw new Error(data.error || data.message || `İşlem tamamlanamadı (${res.status}).`);
    return data;
  };

  const SECTIONS = [
    ['home','Ana Sayfa'], ['corporate','Kurumsal'], ['prototype','Prototip ve parça'], ['about','Hakkımızda'], ['contact','İletişim']
  ];

  const fields = {
    home: [],
    corporate: [
      ['hero_title','Giriş başlığı','text'], ['hero_lead','Giriş açıklaması','textarea'],
      ['primary_label','Koyu düğmenin yazısı','text'], ['primary_url','Koyu düğmenin bağlantısı','text'], ['secondary_label','Açık düğmenin yazısı','text'], ['secondary_url','Açık düğmenin bağlantısı','text'],
    ],
    prototype: [
      ['hero_title','Giriş başlığı','text'], ['hero_lead','Giriş açıklaması','textarea'],
      ['primary_label','Koyu düğmenin yazısı','text'], ['primary_url','Koyu düğmenin bağlantısı','text'], ['secondary_label','Açık düğmenin yazısı','text'], ['secondary_url','Açık düğmenin bağlantısı','text'],
    ],
    about: [
      ['hero_title','Giriş başlığı','text'], ['hero_lead','Giriş açıklaması','textarea'],
      ['primary_label','Koyu düğmenin yazısı','text'], ['primary_url','Koyu düğmenin bağlantısı','text'], ['secondary_label','Açık düğmenin yazısı','text'], ['secondary_url','Açık düğmenin bağlantısı','text'],
    ],
    contact: [
      ['hero_title','Giriş başlığı','text'], ['hero_lead','Giriş açıklaması','textarea'],
    ],
  };

  function mount() {
    if ($('#bgSiteContentLauncher')) return;
    const launcher = document.createElement('button');
    launcher.id = 'bgSiteContentLauncher'; launcher.className='bg-site-content-launcher'; launcher.type='button';
    launcher.innerHTML='<span>Site metinleri</span><b>Girişler</b>';
    launcher.addEventListener('click', open);
    document.body.appendChild(launcher);

    const modal=document.createElement('div');
    modal.id='bgSiteContentModal'; modal.className='bg-site-content-modal'; modal.hidden=true;
    modal.innerHTML=`<div class="bg-site-content-backdrop" data-site-content-close></div>
      <section class="bg-site-content-shell" role="dialog" aria-modal="true" aria-labelledby="bgSiteContentTitle">
        <header class="bg-site-content-header"><div><h2 id="bgSiteContentTitle">Site metinleri</h2><span>Sayfaların giriş başlığı, açıklaması ve düğmeleri.</span></div><button type="button" data-site-content-close aria-label="Kapat">×</button></header>
        <div class="bg-site-content-body"><nav id="bgSiteContentTabs" class="bg-site-content-tabs"></nav><main id="bgSiteContentEditor" class="bg-site-content-editor"><div class="bg-site-content-loading">İçerikler yükleniyor...</div></main></div>
      </section>`;
    document.body.appendChild(modal);
    modal.addEventListener('click', e => { if(e.target.closest('[data-site-content-close]')) close(); });
    document.addEventListener('keydown', e => { if(e.key==='Escape' && !modal.hidden) close(); });
  }

  async function open(){
    const modal=$('#bgSiteContentModal'); if(!modal) return;
    modal.hidden=false; document.body.classList.add('bg-site-content-open');
    try {
      const data=await api('/api/site-content-v3175');
      state.content=data.content||{}; state.products=Array.isArray(data.products)?data.products:[];
      renderTabs('home'); renderEditor('home');
    } catch(err){ $('#bgSiteContentEditor').innerHTML=`<div class="bg-site-content-error">${esc(err.message)}</div>`; }
  }
  function close(){ const modal=$('#bgSiteContentModal'); if(modal) modal.hidden=true; document.body.classList.remove('bg-site-content-open'); }

  function renderTabs(active){
    const tabs=$('#bgSiteContentTabs'); if(!tabs) return;
    tabs.innerHTML=SECTIONS.map(([key,label])=>`<button type="button" data-section="${key}" class="${key===active?'is-active':''}">${esc(label)}</button>`).join('');
    tabs.querySelectorAll('button').forEach(btn=>btn.addEventListener('click',()=>{ renderTabs(btn.dataset.section); renderEditor(btn.dataset.section); }));
  }

  function renderEditor(section){
    const editor=$('#bgSiteContentEditor'); if(!editor) return;
    const values=state.content?.[section]||{};
    const rows=(fields[section]||[]).map(([key,label,type])=>{
      const value=values[key]??'';
      return `<label class="${type==='textarea'?'wide':''}"><span>${esc(label)}</span>${type==='textarea'?`<textarea data-key="${key}" rows="4">${esc(value)}</textarea>`:`<input data-key="${key}" value="${esc(value)}">`}</label>`;
    }).join('');
    const placementManager=section==='home'?`<section class="bg-site-content-card"><div class="bg-site-content-card-head"><div><b>Ana sayfadaki ürünler</b><small>İlk ekrandaki 14 ürün, Ürünler bölümünde "Öne çıkar" işaretli olanlardan oradaki sırayla gelir. Boş kalan yerler katalogdan dolar. Yeni ürün, fiyat ve kategori kendiliğinden eklenir. Ana sayfanın yazıları tasarımın parçasıdır, buradan değişmez.</small></div></div></section>`:'';
    if(!rows){ editor.innerHTML=placementManager; return; }
    editor.innerHTML=`<form id="bgSiteContentForm" data-section="${section}">
      <section class="bg-site-content-card"><div class="bg-site-content-card-head"><div><b>${esc(SECTIONS.find(x=>x[0]===section)?.[1]||section)}</b><small>Boş bıraktığın alan sitedeki hazır metne döner. Başlıkta *yıldız* arasına yazdığın bölüm vurgulu görünür.</small></div></div><div class="bg-site-content-grid">${rows}</div></section>
      ${placementManager}
      <div class="bg-site-content-savebar"><span id="bgSiteContentState">Değişiklik bekleniyor.</span><button class="primary" type="submit">Kaydet ve siteyi oluştur</button></div>
    </form>`;
    $('#bgSiteContentForm')?.addEventListener('submit', save);
  }

  async function save(event){
    event.preventDefault();
    const form=event.currentTarget; const section=form.dataset.section; const next=JSON.parse(JSON.stringify(state.content||{}));
    next[section]=next[section]||{};
    form.querySelectorAll('[data-key]').forEach(el=>{ next[section][el.dataset.key]=el.value.trim(); });
    const button=form.querySelector('button[type="submit"]'); const status=$('#bgSiteContentState');
    button.disabled=true; status.textContent='Kaydediliyor ve site oluşturuluyor...';
    try{
      const data=await api('/api/site-content-v3175/save',{method:'POST',body:JSON.stringify({content:next})});
      state.content=data.content||next; status.textContent='Kaydedildi. Site güncellendi.'; renderEditor(section);
    }catch(err){ status.textContent=err.message; button.disabled=false; }
  }

  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',mount,{once:true}); else mount();
})();

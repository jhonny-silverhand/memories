(() => {
  // ----- Folder rendering for index.html -----
  (function foldersModule(){
    const dataEl = document.getElementById('folders-data');
    const container = document.getElementById('folders');
    if(!dataEl || !container) return; // not on index page

    let folders = [];
    try { folders = JSON.parse(dataEl.textContent); } catch(e) { folders = []; }

    function makeFolderCard(f){
      const a = document.createElement('a');
      a.className = 'folder';
      // pass folder name via query so pages can display breadcrumb
      const q = f.name ? '?name=' + encodeURIComponent(f.name) : '';
      a.href = (f.path || '#') + q;
      a.title = f.label || f.name;

      const icon = document.createElement('div');
      icon.className = 'icon';
      icon.textContent = f.label ? f.label.charAt(0).toUpperCase() : 'F';

      const meta = document.createElement('div');
      meta.className = 'meta';

      const name = document.createElement('div');
      name.className = 'name';
      name.textContent = f.label || f.name;

      const sub = document.createElement('div');
      sub.className = 'sub';
      sub.textContent = `Modified: ${f.modified || '—'} • ${f.items||0} items`;

      meta.appendChild(name);
      meta.appendChild(sub);
      a.appendChild(icon);
      a.appendChild(meta);

      return a;
    }

    function render(){
      container.innerHTML = '';
      folders.forEach(f => container.appendChild(makeFolderCard(f)));
    }

    render();
  })();

  // ----- Asset gallery and breadcrumb for any page -----
  (function assetsModule(){
    const container = document.getElementById('assets');
    if(!container) return; // not an asset page

    // Build breadcrumb from query parameter `name` (falls back to page title)
    const qs = new URLSearchParams(location.search);
    const folderName = qs.get('name') || document.querySelector('.title')?.textContent || 'Folder';
    const crumbs = document.getElementById('breadcrumbs');
    if(crumbs){
      const display = folderName.charAt(0).toUpperCase() + folderName.slice(1);
      crumbs.innerHTML = '<a href="../../index.html">Home</a> / <span>' + display + '</span>';
    }

    // Read inline assets list if present, otherwise try fetching assets.json
    const dataEl = document.getElementById('assets-data');
    if(dataEl){
      let list = [];
      try { list = JSON.parse(dataEl.textContent); } catch(e){ list = []; }
      renderList(list);
      return;
    }

    // fallback: fetch external JSON (keeps compatibility)
    fetch('./assets/assets.json').then(r=>{
      if(!r.ok) throw new Error('no assets json');
      return r.json();
    }).then(list=> renderList(list)).catch(err=>{
      container.textContent = 'No assets found.';
      console.error(err);
    });

    function renderList(list){
      container.innerHTML = '';
      if(!list || !list.length){ container.textContent = 'No assets found.'; return; }

      list.forEach(item => {
        const card = document.createElement('div');
        card.className = 'media-card';

        const lower = item.toLowerCase();
        const assetPath = './assets/' + item;
        if(lower.endsWith('.png')||lower.endsWith('.jpg')||lower.endsWith('.jpeg')||lower.endsWith('.svg')){
          const img = document.createElement('img');
          img.src = assetPath;
          img.alt = item;
          card.appendChild(img);
        } else if(lower.endsWith('.mp4')||lower.endsWith('.webm')||lower.endsWith('.ogg')){
          const vid = document.createElement('video');
          vid.controls = true;
          const src = document.createElement('source');
          src.src = assetPath;
          vid.appendChild(src);
          card.appendChild(vid);
        } else {
          const p = document.createElement('div');
          p.textContent = item;
          card.appendChild(p);
        }

        const caption = document.createElement('div');
        caption.className = 'caption';
        const a = document.createElement('a');
        a.href = assetPath;
        a.textContent = item;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        caption.appendChild(a);
        card.appendChild(caption);

        container.appendChild(card);
      });
    }
  })();

})();

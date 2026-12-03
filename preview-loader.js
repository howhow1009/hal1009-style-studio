'use strict';
(() => {
  const {groups, items} = window.HalStudioPackIndex;
  const groupsInUse = new Map();
  const previewURLs = new Map();
  const pending = new WeakMap();
  async function source(id) {
    if (previewURLs.has(id)) return previewURLs.get(id);
    const [group, start, length] = items[id];
    if (!groupsInUse.has(group)) {
      const download = fetch(groups[group]).then(response => {
        if (!response.ok) throw new Error('無法載入圖像');
        return response.blob();
      }).catch(error => { groupsInUse.delete(group); throw error });
      groupsInUse.set(group, download);
    }
    const blob = await groupsInUse.get(group);
    if (!previewURLs.has(id)) {
      const slice = blob.slice(start,start + length,'image/webp');
      if (slice.size !== length) throw new Error('圖像資料不完整');
      previewURLs.set(id,URL.createObjectURL(slice));
    }
    return previewURLs.get(id);
  }
  function load(image, id) {
    source(id).then(url => { image.src = url }).catch(() => {
      image.alt = '圖片暫時無法載入，請重新整理。';
    });
  }
  const watcher = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const image = entry.target;
      watcher.unobserve(image);
      const id = pending.get(image);
      if (id) { load(image, id); pending.delete(image) }
    }
  }, {rootMargin:'180px'});
  window.HalStudioImages = {
    load,
    reset(){watcher.disconnect()},
    observe(image,id,eager) {
      if (eager) {load(image,id); return}
      pending.set(image,id);watcher.observe(image);
    }
  };
})();

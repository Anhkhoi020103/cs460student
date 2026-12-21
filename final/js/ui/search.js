// search.js — hộp thoại "Tìm mẫu 3D": tìm trên Sketchfab, xem ảnh, tải vào viewer.
import { t } from './i18n.js';
import { searchModels, downloadModel, getToken, setToken, SketchfabError } from '../tools/sketchfab.js';

const $ = (sel) => document.querySelector(sel);

/**
 * @param {{ onLoad: (files: File[], meta: object) => Promise<void>, setLoading: (r: number|null) => void, toast: (m: string) => void }} opts
 *   onLoad nhận các File đã tải + thông tin mẫu (name, author, license, url, thumbnail)
 */
export function setupSearch({ onLoad, setLoading, toast }) {
  const dlg = $('#search-dialog');
  const form = $('#search-form');
  const q = $('#search-q');
  const status = $('#search-status');
  const results = $('#search-results');
  const more = $('#search-more');
  const tokenBox = $('#token-box');
  const tokenInput = $('#token-input');
  let next = null;
  let busy = false;

  $('#btn-search').addEventListener('click', () => {
    tokenInput.value = getToken();
    dlg.showModal();
    q.focus();
  });
  dlg.querySelector('[data-close]').addEventListener('click', () => dlg.close());
  $('#token-save').addEventListener('click', () => {
    setToken(tokenInput.value);
    toast(t('token_saved'));
    tokenBox.open = false;
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    results.textContent = '';
    next = null;
    run(q.value.trim());
  });
  more.addEventListener('click', () => run(null));

  async function run(query) {
    if (busy) return;
    busy = true;
    status.textContent = t('searching');
    more.hidden = true;
    try {
      const page = await searchModels(query ?? '', { next });
      next = page.next;
      page.results.forEach((m) => results.appendChild(card(m)));
      status.textContent = results.children.length ? '' : t('no_results');
      more.hidden = !next;
    } catch (err) {
      status.textContent = t('network_error');
      console.error(err);
    } finally {
      busy = false;
    }
  }

  function card(m) {
    const div = document.createElement('div');
    div.className = 'result';
    div.innerHTML = `<img loading="lazy" alt="" /><div class="meta"><b></b><small></small></div>
      <div class="row"><button class="primary"></button><a target="_blank" rel="noopener noreferrer">↗</a></div>`;
    div.querySelector('img').src = m.thumbnail;
    div.querySelector('b').textContent = m.name;
    div.querySelector('b').title = m.name;
    div.querySelector('small').textContent = `${m.author} · ${m.license}`;
    div.querySelector('a').href = m.viewerUrl;
    div.querySelector('a').title = t('view_on_sketchfab');
    const btn = div.querySelector('button');
    btn.textContent = t('load_this');
    btn.addEventListener('click', () => load(m));
    return div;
  }

  async function load(m) {
    if (!getToken()) {
      status.textContent = t('need_token');
      tokenBox.open = true;
      tokenInput.focus();
      return;
    }
    setLoading(0);
    status.textContent = t('downloading', { pct: '' });
    try {
      const files = await downloadModel(m.uid, {
        onProgress: (r) => { setLoading(r); status.textContent = t('downloading', { pct: `${Math.round(r * 100)}%` }); },
      });
      dlg.close();
      status.textContent = '';
      await onLoad(files, { name: m.name, author: m.author, license: m.license, url: m.viewerUrl, thumbnail: m.thumbnail });
    } catch (err) {
      const code = err instanceof SketchfabError ? err.code : 'NETWORK';
      status.textContent = t({ TOKEN_MISSING: 'need_token', TOKEN_INVALID: 'token_invalid', NOT_DOWNLOADABLE: 'not_downloadable' }[code] ?? 'network_error');
      if (code === 'TOKEN_INVALID' || code === 'TOKEN_MISSING') tokenBox.open = true;
      console.error(err);
    } finally {
      setLoading(null);
    }
  }
}

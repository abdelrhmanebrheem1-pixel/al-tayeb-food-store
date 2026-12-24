import { h, api, icon } from '../lib.js';
import { S, state } from '../app.js';
import { productCard, catCard, emptyState } from './shared.js';

export async function render({ mode, params = [], query = new URLSearchParams(location.search) }) {
  const root = h('div', { class: 'container' });
  let title = 'تسوّق المنتجات', items = [], categories = [];
  if (mode === 'categories') {
    title = 'كل الأقسام';
    categories = (await api('/api/categories')).categories || [];
    root.append(h('div', { class: 'page-head' }, h('h1', {}, title)));
    root.append(categories.length ? h('div', { class: 'cats cards' }, categories.map((c) => catCard(c))) : emptyState('لا توجد أقسام بعد', 'ستظهر الأقسام هنا عند إضافتها من لوحة الإدارة.'));
    return root;
  }
  if (mode === 'category') {
    const slug = params[0];
    categories = (await api('/api/categories')).categories || [];
    title = categories.find((c) => c.slug === slug)?.name || 'منتجات القسم';
    items = (await api('/api/products?category=' + encodeURIComponent(slug) + '&limit=48')).items || [];
  } else if (mode === 'search') {
    const q = query.get('q') || '';
    const section = query.get('section') || '';
    title = q ? 'نتائج البحث عن: ' + q : ({featured:'منتجات مختارة',deals:'عروض اليوم',best:'الأكثر مبيعًا',latest:'أحدث المنتجات',highlight:'منتجات مميزة',suggested:'مقترحة'}[section] || 'كل المنتجات');
    const qs = new URLSearchParams({limit:'48'});
    if (q) qs.set('q', q);
    if (section) qs.set('section', section);
    items = (await api('/api/products?' + qs)).items || [];
  } else if (mode === 'favorites') {
    title = 'المفضلة';
    items = state.favs.length ? ((await api('/api/products?ids=' + state.favs.join(',') + '&limit=48')).items || []) : [];
  }
  root.append(h('div', { class: 'page-head' }, h('h1', {}, title), mode === 'search' ? h('form', { class: 'search-page', onsubmit: (e) => { e.preventDefault(); location.href = '/search?q=' + encodeURIComponent(e.currentTarget.querySelector('input').value.trim()); } }, h('input', { type: 'search', value: query.get('q') || '', placeholder: 'ابحث عن منتج…', 'aria-label': 'بحث' }), h('button', { class: 'btn btn-primary', type: 'submit' }, icon('search'), 'بحث')) : null));
  root.append(items.length ? h('div', { class: 'grid' }, items.map(productCard)) : emptyState('لا توجد منتجات للعرض', 'يمكنك العودة للرئيسية أو تجربة بحث آخر.', h('a', { class: 'btn btn-primary', href: '/', 'data-link': '' }, 'العودة للرئيسية')));
  return root;
}

import { h, api, icon, toast } from '../lib.js';
import { S, state, fm, go, loadUser } from '../app.js';
import { emptyState } from './shared.js';

export async function render({ mode, params = [] }) {
  const root = h('div', { class: 'container' });
  if (mode === 'auth') {
    const kind = params[0] === 'register' ? 'register' : 'login';
    const fields = kind === 'register' ? [['name','الاسم الكامل','text'],['phone','رقم الهاتف','tel'],['password','كلمة المرور','password']] : [['phone','رقم الهاتف','tel'],['password','كلمة المرور','password']];
    const values = {};
    const form = h('form', { class: 'panel form auth-form', onsubmit: async (e) => {
      e.preventDefault(); const btn = form.querySelector('button[type=submit]'); btn.disabled = true;
      try {
        const body = Object.fromEntries(fields.map(([k]) => [k, values[k].value.trim()]));
        await api('/api/account/' + kind, {method:'POST',body});
        await loadUser(); toast(kind === 'register' ? 'تم إنشاء الحساب' : 'تم تسجيل الدخول','ok');
        go(new URLSearchParams(location.search).get('next') || '/account', {replace:true});
      } catch (err) { toast(err.message || 'تعذر إتمام العملية','err'); btn.disabled = false; }
    }}, h('h1', {}, kind === 'register' ? 'إنشاء حساب جديد' : 'تسجيل الدخول'));
    for (const [key,label,type] of fields) {
      const input = h('input', { class:'input', type, required:true, autocomplete:key==='password'?(kind==='register'?'new-password':'current-password'):(key==='phone'?'tel':'name'), dir:key==='phone'?'ltr':null, placeholder:label });
      values[key]=input; form.append(h('label',{class:'field'},h('span',{},label),input));
    }
    form.append(h('button',{class:'btn btn-primary btn-block',type:'submit'},kind==='register'?'إنشاء الحساب':'دخول'));
    form.append(h('p',{class:'muted'},kind==='register'?'لديك حساب بالفعل؟ ':'ليس لديك حساب؟ ',h('a',{class:'link',href:kind==='register'?'/login':'/register','data-link':''},kind==='register'?'تسجيل الدخول':'إنشاء حساب')));
    root.append(h('div',{class:'page-head'},h('h1',{},'حساب العميل')),form); return root;
  }
  if (!state.user) {
    root.append(h('div',{class:'page-head'},h('h1',{},'حسابي')),emptyState('سجّل الدخول أولًا','للوصول إلى حسابك وطلباتك.',h('a',{class:'btn btn-primary',href:'/login','data-link':''},'تسجيل الدخول')));
    return root;
  }
  const tab = params[0] || 'profile';
  root.append(h('div',{class:'page-head'},h('h1',{},tab==='orders'?'طلباتي':'حسابي'),h('p',{class:'muted'},state.user.name)));
  if (tab === 'orders') {
    const orders = (await api('/api/account/orders')).orders || [];
    root.append(orders.length ? h('div',{class:'panel'},orders.map(o=>h('div',{class:'line'},h('div',{},h('b',{},'طلب '+o.order_no),h('small',{},new Date(o.created_at).toLocaleDateString('ar-EG'))),h('div',{},h('b',{},fm(o.total_minor)),h('small',{},o.status)))) : emptyState('لا توجد طلبات حتى الآن','ستظهر طلباتك هنا بعد الشراء.'));
  } else {
    const me = await api('/api/account/me');
    root.append(h('div',{class:'panel form'},h('div',{class:'field'},h('b',{},'الاسم'),me.customer.name),h('div',{class:'field'},h('b',{},'رقم الهاتف'),h('span',{dir:'ltr'},me.customer.phone)),h('a',{class:'btn btn-ghost',href:'/account/orders','data-link':''},icon('orders'),'عرض طلباتي'),h('button',{class:'btn btn-danger',onclick:async()=>{await api('/api/account/logout',{method:'POST'});state.user=null;go('/');}},'تسجيل الخروج')));
  }
  return root;
}

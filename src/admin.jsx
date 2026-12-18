import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ShieldCheck, LogOut, RefreshCw, Check, X, ExternalLink, Flag, Users } from 'lucide-react';
import './style.css';

function AdminApp() {
  const [password, setPassword] = useState('');
  const [logged, setLogged] = useState(false);
  const [groups, setGroups] = useState([]);
  const [reports, setReports] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState('groups');

  async function api(body) {
    const response = await fetch('/api/admin', { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin', body: JSON.stringify(body) });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || 'حدث خطأ');
    return data;
  }
  async function load() {
    setBusy(true); setError('');
    try {
      const response = await fetch('/api/admin', { credentials: 'same-origin' });
      if (response.status === 401) { setLogged(false); return; }
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'تعذر تحميل البيانات');
      setGroups(data.groups || []); setReports(data.reports || []); setLogged(true);
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }
  useEffect(() => { load(); }, []);
  async function login(e) {
    e.preventDefault(); setBusy(true); setError('');
    try { await api({ action: 'login', password }); setPassword(''); await load(); }
    catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }
  async function act(action, id) {
    setBusy(true); setError('');
    try { await api({ action, id }); await load(); }
    catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }
  async function logout() {
    try { await api({ action: 'logout' }); } finally { setLogged(false); setGroups([]); setReports([]); }
  }
  const ar = true;
  return <div className="app" dir="rtl">
    <header className="top"><a className="brand" href="/"><span><ShieldCheck/></span><b>WASL<small>لوحة الإدارة</small></b></a><nav><a href="/">العودة للتطبيق</a></nav>{logged && <button className="lang" onClick={logout}><LogOut size={17}/> خروج</button>}</header>
    <main className="innerpage" style={{maxWidth:1000,margin:'40px auto',padding:20}}>
      {!logged ? <form className="modal" style={{position:'static',margin:'30px auto',maxWidth:430,boxShadow:'0 12px 40px #1232'}} onSubmit={login}>
        <div className="modalhead"><h2>دخول الإدارة</h2><ShieldCheck/></div>
        <p>هذه الصفحة مخصصة لمسؤول WASL فقط.</p>
        <label>كلمة مرور الإدارة<input type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} required /></label>
        {error && <p role="alert" style={{color:'#b42318'}}>{error}</p>}
        <button className="primary submit" disabled={busy}>{busy?'جارٍ التحقق...':'تسجيل الدخول'}</button>
      </form> : <>
        <div className="pageheading"><div><small>WASL / ADMIN</small><h1>مراجعة المحتوى</h1><p>لا يظهر أي جروب جديد للعامة إلا بعد موافقتك.</p></div><button className="primary" onClick={load} disabled={busy}><RefreshCw size={16}/> تحديث</button></div>
        <div className="categorystrip" style={{margin:'22px 0'}}><button onClick={()=>setTab('groups')}><Users/><span>طلبات الجروبات ({groups.length})</span></button><button onClick={()=>setTab('reports')}><Flag/><span>البلاغات ({reports.length})</span></button></div>
        {error && <p role="alert" style={{color:'#b42318'}}>{error}</p>}
        {tab==='groups' ? groups.length ? <div className="cards">{groups.map(g=><article className="group-card" key={g.id}>
          <div className="tags"><small>طلب #{g.id}</small><small>{g.category}</small></div><h3>{g.name}</h3><p>{g.description}</p>
          <div className="meta"><span>{[g.city,g.country].filter(Boolean).join('، ')}</span><span>{g.language}</span></div>
          <p><b>القواعد:</b> {g.rules || 'لم تُضف قواعد'}</p>
          <a href={g.invite_url} target="_blank" rel="noreferrer">فتح رابط الدعوة <ExternalLink size={14}/></a>
          <div style={{display:'grid',gridTemplateColumns:'1fr',gap:10,marginTop:22,paddingTop:16,borderTop:'1px solid #e5eee9'}}>
            <div style={{fontWeight:800,fontSize:13,color:'#173a32'}}>إجراء المراجعة</div>
            <button type="button" disabled={busy} onClick={()=>act('approve-group',g.id)} style={{width:'100%',minHeight:52,display:'flex',alignItems:'center',justifyContent:'center',gap:9,background:'#087b69',color:'#fff',border:'2px solid #087b69',borderRadius:12,padding:'13px 16px',fontSize:16,fontWeight:900,cursor:'pointer',opacity:busy?.65:1}}><Check size={20}/> قبول ونشر الجروب</button>
            <button type="button" disabled={busy} onClick={()=>act('reject-group',g.id)} style={{width:'100%',minHeight:48,display:'flex',alignItems:'center',justifyContent:'center',gap:9,background:'#fff',color:'#a12626',border:'2px solid #e5bcbc',borderRadius:12,padding:'12px 16px',fontSize:15,fontWeight:800,cursor:'pointer',opacity:busy?.65:1}}><X size={19}/> رفض الطلب</button>
          </div>
        </article>)}</div> : <div className="empty">لا توجد طلبات جروبات معلقة حالياً.</div> :
        reports.length ? <div className="cards">{reports.map(r=><article className="group-card" key={r.id}><div className="tags"><small>بلاغ #{r.id}</small></div><h3>{r.group_name || 'جروب محذوف'}</h3><p>الجروب رقم: {r.group_id} · السبب: {r.reason}</p><p>{r.details || 'لا توجد تفاصيل إضافية'}</p><div className="detailactions"><button className="primary" disabled={busy} onClick={()=>act('review-report',r.id)}><Check size={16}/> تمت المراجعة</button><button disabled={busy} onClick={()=>act('dismiss-report',r.id)}><X size={16}/> تجاهل البلاغ</button></div></article>)}</div> : <div className="empty">لا توجد بلاغات معلقة حالياً.</div>}
      </>}
    </main>
    <footer><b>WASL | إدارة آمنة</b><span>جلسة الإدارة تنتهي تلقائياً بعد 8 ساعات.</span></footer>
  </div>;
}
createRoot(document.getElementById('root')).render(<AdminApp/>);

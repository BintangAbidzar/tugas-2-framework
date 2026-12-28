import { useCallback, useEffect, useState } from "react";
import { ArrowUpRight, CheckCircle, ChevronLeft, ChevronRight, ExternalLink, Eye, LayoutDashboard, LogOut, Menu, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { ApiError, authFetch, clearTokens, getAccessToken } from "../lib/api";
import { useSchool } from "../context/useSchool";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { ContentDialog, type ModalState } from "../dashboard/ContentDialog";
import { sections, visibleRows, type RecordData } from "../dashboard/resources";
import "../dashboard/dashboard.css";

type Account={ username:string; first_name:string; last_name:string };
const pageSize=8;
const endpoints=[...new Set(Object.values(sections).map(s=>s.endpoint))];

export function KelolaPage() {
  const {profil,reload}=useSchool(), navigate=useNavigate();
  const [params,setParams]=useSearchParams();
  const selected=params.get("menu") ?? "";
  const key=Object.hasOwn(sections,selected)?selected:"";
  const config=sections[key];
  const [data,setData]=useState<Record<string,RecordData[]>>({});
  const [account,setAccount]=useState<Account>();
  const [refresh,setRefresh]=useState(0), [loading,setLoading]=useState(true), [error,setError]=useState("");
  const [query,setQuery]=useState(""), [filter,setFilter]=useState(""), [page,setPage]=useState(1);
  const [sidebar,setSidebar]=useState(false),[collapsed,setCollapsed]=useState(false);
  const [modal,setModal]=useState<ModalState>(),[toast,setToast]=useState("");
  const hasToken=Boolean(getAccessToken());
  const label=config?.label || "Ikhtisar";
  useDocumentMeta(label+" · Ruang pengurus","Pengelolaan konten dan korespondensi sekolah.");
  const authError=useCallback((e:unknown)=>{
    if(e instanceof ApiError && (e.status===401 || e.status===403)){
      clearTokens();navigate("/masuk",{replace:true,state:{message:e.status===403?"Akses memerlukan akun staf.":"Sesi berakhir. Silakan masuk kembali."}});return true;
    }return false;
  },[navigate]);
  useEffect(()=>{
    if(!hasToken) return;
    const controller=new AbortController();
    async function load(){
      try{
        setLoading(true);setError("");
        const who=await authFetch<Account>("/api/kelola/saya/",{signal:controller.signal});
        const result=await Promise.all(endpoints.map(async endpoint=>{
          const records=await authFetch<RecordData|RecordData[]>("/api/kelola/"+endpoint+"/",{signal:controller.signal});
          return [endpoint,Array.isArray(records)?records:[records]] as const;
        }));
        if(!controller.signal.aborted){setAccount(who);setData(Object.fromEntries(result));}
      }catch(e){if(!controller.signal.aborted && !authError(e))setError(e instanceof Error?e.message:"Konten belum dapat dimuat.");}
      finally{if(!controller.signal.aborted)setLoading(false);}
    }
    void load();return ()=>controller.abort();
  },[hasToken,refresh,authError]);
  useEffect(()=>{if(!toast)return;const id=setTimeout(()=>setToast(""),4000);return ()=>clearTimeout(id);},[toast]);
  if(!hasToken)return <Navigate to="/masuk" replace/>;
  function openSection(next:string){
    setParams(next?{menu:next}:{});setPage(1);setFilter("");setQuery("");setSidebar(false);
  }
  function logout(){clearTokens();navigate("/masuk",{replace:true});}
  const list=config?visibleRows(key,data[config.endpoint]||[]):[];
  const options=key==="berita"?["draf","terbit"]:key==="pesan"?["Belum dibaca","Sudah dibaca"]:[];
  const filtered=list.filter(row=>{
    const matches=Object.values(row).some(v=>typeof v==="string" && v.toLocaleLowerCase("id").includes(query.toLocaleLowerCase("id")));
    return matches && (!filter || (key==="berita"?row.status_terbit===filter:Boolean(row.sudah_dibaca)===(filter==="Sudah dibaca")));
  });
  const pages=Math.max(1,Math.ceil(filtered.length/pageSize)), activePage=Math.min(page,pages);
  const who=account?.first_name || account?.username || "Pengurus";
  function manageLink(k:string){return <button className="cm-link" onClick={()=>openSection(k)}>Kelola <ArrowUpRight size={15}/></button>;}
  return <div className={"cm-workspace"+(collapsed?" cm-collapsed":"")}>
    {sidebar && <button className="cm-scrim" aria-label="Tutup navigasi" onClick={()=>setSidebar(false)}/>}
    <aside className={"cm-sidebar"+(sidebar?" cm-open":"")}>
      <Link className="cm-brand" to="/"><img src="/logo-muhammadiyah.svg" alt="Muhammadiyah"/><span>{profil?.nama_singkat || "Portal sekolah"}<small>Ruang pengurus</small></span></Link>
      <button className="cm-nav-close cm-icon" aria-label="Tutup menu" onClick={()=>setSidebar(false)}><X/></button>
      <nav aria-label="Pengelolaan sekolah">
        <button className={!key?"current":""} title="Ikhtisar" onClick={()=>openSection("")}><LayoutDashboard size={19}/><span>Ikhtisar</span></button>
        {Object.entries(sections).map(([id,s])=><button key={id} title={s.label} className={id===key?"current":""} aria-current={id===key?"page":undefined} onClick={()=>openSection(id)}><s.icon size={19}/><span>{s.label}</span></button>)}
      </nav><button className="cm-exit" title="Keluar" onClick={logout}><LogOut size={17}/><span>Keluar</span></button>
    </aside>
    <main className="cm-main"><header className="cm-top">
      <button className="cm-icon" aria-label="Buka atau ringkas navigasi" onClick={()=>window.matchMedia("(max-width: 760px)").matches?setSidebar(!sidebar):setCollapsed(!collapsed)}><Menu size={20}/></button>
      <p>Ruang pengurus <ChevronRight size={13}/> <strong>{label}</strong></p>
      <Link to="/" className="cm-site">Lihat portal <ExternalLink size={14}/></Link><span className="cm-account" title={who}>{who.slice(0,2).toUpperCase()}</span>
    </header>
    <section className="cm-page"><div className="cm-page-title"><div><small>{profil?.nama_singkat || "Pengelolaan sekolah"}</small><h1>{label}</h1></div>
      {config && !["pesan","profil"].includes(key) && !loading && !error && <button className="cm-primary" onClick={()=>setModal({section:key,mode:"create"})}><Plus size={17}/>Tambah konten</button>}</div>
      {loading ? <div className="cm-loading" role="status">Memuat konten sekolah…</div>: error ? <div role="alert" className="cm-alert">{error} <button className="cm-link" onClick={()=>setRefresh(n=>n+1)}>Coba lagi</button></div> : !config ? <>
        <div className="cm-stat-grid">{["berita","layanan","pengurus","pesan"].map(id=>{const sec=sections[id]; const value=id==="pesan"?data.pesan?.filter(r=>!r.sudah_dibaca).length:data[id]?.length;
          return <button onClick={()=>openSection(id)} key={id}><sec.icon size={22}/><strong>{value ?? 0}</strong><span>{id==="pesan"?"Pesan belum dibaca":id==="layanan"?"Program & ekstrakurikuler":sec.label}</span></button>;})}</div>
        <section className="cm-panel"><header><h2>Berita terbaru</h2>{manageLink("berita")}</header>{data.berita?.length ? data.berita.slice(0,4).map(row=><button className="cm-story" key={row.id} onClick={()=>setModal({section:"berita",mode:"edit",record:row})}><span>{String(row.judul)}</span><small>{String(row.status_terbit)}</small><ChevronRight size={15}/></button>):<p>Belum ada berita.</p>}</section>
        <section className="cm-panel"><header><h2>Program sekolah</h2>{manageLink("layanan")}</header>{visibleRows("layanan",data.layanan||[]).slice(0,3).map(row=><button key={row.id} className="cm-story" onClick={()=>setModal({section:"layanan",mode:"edit",record:row})}><span>{String(row.nama)}</span><small>{String(row.kategori)}</small><ChevronRight size={15}/></button>)}</section>
      </> : <>
        <div className="cm-toolbar"><label><Search size={17}/><input aria-label={"Cari "+label} placeholder={"Cari "+label.toLocaleLowerCase("id")+"…"} value={query} onChange={e=>{setQuery(e.target.value);setPage(1);}}/></label>
          {options.length>0 && <select aria-label="Filter status" value={filter} onChange={e=>{setFilter(e.target.value);setPage(1);}}><option value="">Semua status</option>{options.map(o=><option key={o}>{o}</option>)}</select>}</div>
        {filtered.length===0 ? <div className="cm-empty"><config.icon size={30}/><h2>{list.length?"Tidak ada hasil pencarian":"Belum ada konten"}</h2>{list.length>0 && <button className="cm-link" onClick={()=>{setQuery("");setFilter("");}}>Hapus filter</button>}</div>:
          <div className="cm-table-scroll"><table><thead><tr><th>{key==="pesan"?"Subjek":"Nama / judul"}</th><th>{key==="berita"?"Status":key==="pesan"?"Pengirim":"Keterangan"}</th><th><span className="cm-sr">Tindakan</span></th></tr></thead><tbody>{filtered.slice((activePage-1)*pageSize,activePage*pageSize).map(row=><tr key={row.id}><td><strong>{String(row[config.title])}</strong>{key==="pesan" && !row.sudah_dibaca && <small className="cm-new">Belum dibaca</small>}</td><td>{String(row[config.detail]||"—")}</td><td><div className="cm-actions"><button className="cm-icon" title={key==="pesan"?"Baca":"Sunting"} aria-label={(key==="pesan"?"Baca ":"Sunting ")+row[config.title]} onClick={()=>setModal({section:key,mode:key==="pesan"?"read":"edit",record:row})}>{key==="pesan"?<Eye size={16}/>:<Pencil size={16}/>}</button>{!["profil","pesan"].includes(key) && <button className="cm-icon" title="Hapus" aria-label={"Hapus "+row[config.title]} onClick={()=>setModal({section:key,mode:"delete",record:row})}><Trash2 size={16}/></button>}</div></td></tr>)}</tbody></table></div>}
        <div className="cm-pagination"><span>{filtered.length} entri</span><button className="cm-icon" disabled={activePage===1} aria-label="Halaman sebelumnya" onClick={()=>setPage(activePage-1)}><ChevronLeft size={17}/></button><span>{activePage} / {pages}</span><button className="cm-icon" disabled={activePage>=pages} aria-label="Halaman berikutnya" onClick={()=>setPage(activePage+1)}><ChevronRight size={17}/></button></div>
      </>}
    </section></main>
    {modal && <ContentDialog modal={modal} close={()=>setModal(undefined)} authError={authError} changed={message=>{setModal(undefined);setToast(message);setRefresh(n=>n+1);if(modal.section==="profil"||modal.section==="tautan")reload();}}/>}
    {toast && <div role="status" className="cm-toast"><CheckCircle size={18}/>{toast}</div>}
  </div>;
}

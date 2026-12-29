import { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { BUILDER_PROFILES, DEFAULT_PROJECTS } from "./data.js";

const GLOBAL_MAX = 600;
const SK_PROJECTS  = "re_proj_v3";
const SK_FILTERS   = "re_filt_v3";
const SK_LASTEDIT  = "re_edit_v3";

// ── safe helpers ─────────────────────────────────────────────
const safeArr  = (v) => (Array.isArray(v) ? v : []);
const safeCPs  = (p) => safeArr(p?.configPricing);
const lakh     = (v) => v >= 100 ? `₹${(v / 100).toFixed(v % 100 === 0 ? 0 : 1)}Cr` : `₹${v}L`;

// ── default filter options ────────────────────────────────────
const DEFAULT_FOPTS = {
  locations: ["North Bangalore","South Bangalore","East Bangalore","Hyderabad"],
  configs:   ["1 BHK","2 BHK","3 BHK","3.5 BHK","3 BHK+Study","4 BHK","3 BHK Villa","4 BHK Villa"],
  statuses:  ["New Launch","Luxury","Ready Soon","Ready to Move"],
  types:     ["Apartment","Villa","Plot"],
};

// ── STATUS COLORS ─────────────────────────────────────────────
const SC = { "New Launch":{bg:"#e8f5e9",tx:"#2e7d32",dot:"#43a047"}, "Luxury":{bg:"#fce4ec",tx:"#880e4f",dot:"#e91e63"}, "Ready Soon":{bg:"#fff8e1",tx:"#e65100",dot:"#ff9800"}, "Ready to Move":{bg:"#e3f2fd",tx:"#0d47a1",dot:"#1976d2"} };
const BUDGET_PRESETS = [{label:"Under ₹75L",min:0,max:75},{label:"₹75L–₹1.5Cr",min:75,max:150},{label:"₹1.5Cr–₹3Cr",min:150,max:300},{label:"₹3Cr–₹5Cr",min:300,max:500},{label:"₹5Cr+",min:500,max:600}];
const CFG_ORDER = ["1 BHK","2 BHK","3 BHK","3.5 BHK","3 BHK+Study","4 BHK","3 BHK Villa","4 BHK Villa"];

function Badge({status}){ const c=SC[status]||{bg:"#f5f5f5",tx:"#333",dot:"#999"}; return <span style={{background:c.bg,color:c.tx,borderRadius:20,padding:"3px 10px",fontSize:11,fontWeight:700,display:"inline-flex",alignItems:"center",gap:5,whiteSpace:"nowrap"}}><span style={{width:6,height:6,borderRadius:"50%",background:c.dot,display:"inline-block",flexShrink:0}}/>{status}</span>; }

// ── BUDGET SLIDER ─────────────────────────────────────────────
function BudgetSlider({bMin,bMax,setBMin,setBMax}){
  const lp=(bMin/GLOBAL_MAX)*100; const rp=100-(bMax/GLOBAL_MAX)*100;
  return <div style={{marginBottom:18,padding:"11px 10px",background:"#f8f9ff",borderRadius:11,border:"1.5px solid #e0e4f0"}}>
    <div style={{display:"flex",justifyContent:"space-between",marginBottom:7}}>
      <span style={{fontSize:10,fontWeight:800,color:"#1a237e",letterSpacing:1,textTransform:"uppercase"}}>💰 Budget</span>
      <span style={{fontSize:11,fontWeight:800,color:"#1a237e"}}>{lakh(bMin)} – {lakh(bMax)}</span>
    </div>
    <div style={{display:"flex",flexWrap:"wrap",gap:4,marginBottom:8}}>
      {BUDGET_PRESETS.map(p=>{const a=bMin===p.min&&bMax===p.max; return <button key={p.label} onClick={()=>{setBMin(p.min);setBMax(p.max);}} style={{padding:"2px 7px",borderRadius:20,border:a?"2px solid #1a237e":"1.5px solid #ccc",background:a?"#1a237e":"#fff",color:a?"#fff":"#666",fontSize:9,fontWeight:a?700:400,cursor:"pointer"}}>{p.label}</button>;})}
    </div>
    <div style={{position:"relative",height:22}}>
      <div style={{position:"absolute",top:"50%",left:0,right:0,height:4,background:"#dde0f0",borderRadius:4,transform:"translateY(-50%)"}}/>
      <div style={{position:"absolute",top:"50%",left:`${lp}%`,right:`${rp}%`,height:4,background:"#1a237e",borderRadius:4,transform:"translateY(-50%)"}}/>
      <input type="range" min={0} max={GLOBAL_MAX} step={5} value={bMin} onChange={e=>{const v=+e.target.value;if(v<bMax-10)setBMin(v);}} style={{position:"absolute",width:"100%",appearance:"none",WebkitAppearance:"none",background:"transparent",height:"100%",margin:0,cursor:"pointer",zIndex:2}}/>
      <input type="range" min={0} max={GLOBAL_MAX} step={5} value={bMax} onChange={e=>{const v=+e.target.value;if(v>bMin+10)setBMax(v);}} style={{position:"absolute",width:"100%",appearance:"none",WebkitAppearance:"none",background:"transparent",height:"100%",margin:0,cursor:"pointer",zIndex:2}}/>
    </div>
    <div style={{display:"flex",justifyContent:"space-between",fontSize:9,color:"#aaa",margin:"2px 0 6px"}}><span>₹0</span><span>₹3Cr</span><span>₹6Cr</span></div>
    <div style={{display:"flex",gap:6}}>
      <div style={{flex:1}}><div style={{fontSize:9,color:"#888",fontWeight:700,marginBottom:2}}>MIN (L)</div><input type="number" min={0} max={GLOBAL_MAX} step={5} value={bMin} onChange={e=>{const v=+e.target.value||0;if(v<bMax)setBMin(v);}} style={{width:"100%",padding:"4px",border:"1.5px solid #dde0f0",borderRadius:6,fontSize:11,boxSizing:"border-box",textAlign:"center",fontWeight:700,color:"#1a237e"}}/></div>
      <span style={{color:"#ccc",paddingTop:14}}>—</span>
      <div style={{flex:1}}><div style={{fontSize:9,color:"#888",fontWeight:700,marginBottom:2}}>MAX (L)</div><input type="number" min={0} max={GLOBAL_MAX} step={5} value={bMax} onChange={e=>{const v=+e.target.value||GLOBAL_MAX;if(v>bMin)setBMax(v);}} style={{width:"100%",padding:"4px",border:"1.5px solid #dde0f0",borderRadius:6,fontSize:11,boxSizing:"border-box",textAlign:"center",fontWeight:700,color:"#1a237e"}}/></div>
    </div>
  </div>;
}

// ── FILTER EDITOR MODAL ───────────────────────────────────────
function FilterEditorModal({filterOpts,onClose,onSave}){
  const [opts,setOpts]=useState({
    locations:[...safeArr(filterOpts.locations)],
    configs:[...safeArr(filterOpts.configs)],
    statuses:[...safeArr(filterOpts.statuses)],
    types:[...safeArr(filterOpts.types)],
  });
  const [nv,setNv]=useState({locations:"",configs:"",statuses:"",types:""});
  const add=(k)=>{const v=nv[k].trim();if(!v||opts[k].includes(v))return;setOpts(o=>({...o,[k]:[...o[k],v]}));setNv(n=>({...n,[k]:""}));};
  const rem=(k,v)=>setOpts(o=>({...o,[k]:o[k].filter(x=>x!==v)}));
  const Section=({title,k})=>(
    <div style={{marginBottom:18}}>
      <div style={{fontSize:12,fontWeight:800,color:"#1a237e",marginBottom:8}}>{title}</div>
      <div style={{display:"flex",flexWrap:"wrap",gap:5,marginBottom:8}}>
        {opts[k].map(v=><span key={v} style={{display:"inline-flex",alignItems:"center",gap:4,background:"#e8eaf6",color:"#1a237e",borderRadius:20,padding:"4px 10px",fontSize:11,fontWeight:600}}>
          {v}<button onClick={()=>rem(k,v)} style={{background:"none",border:"none",cursor:"pointer",color:"#e53935",fontSize:13,lineHeight:1,padding:0}}>×</button></span>)}
      </div>
      <div style={{display:"flex",gap:6}}>
        <input value={nv[k]} onChange={e=>setNv(n=>({...n,[k]:e.target.value}))} onKeyDown={e=>e.key==="Enter"&&add(k)} placeholder={`Add new…`} style={{flex:1,padding:"6px 9px",border:"1.5px solid #ddd",borderRadius:7,fontSize:12,outline:"none"}}/>
        <button onClick={()=>add(k)} style={{padding:"6px 12px",background:"#1a237e",color:"#fff",border:"none",borderRadius:7,fontSize:12,cursor:"pointer",fontWeight:700}}>+ Add</button>
      </div>
    </div>
  );
  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.55)",zIndex:2000,display:"flex",alignItems:"center",justifyContent:"center",padding:16}}>
      <div style={{background:"#fff",borderRadius:15,padding:26,width:520,maxHeight:"88vh",overflowY:"auto",boxShadow:"0 20px 60px rgba(0,0,0,0.3)"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
          <h3 style={{margin:0,fontSize:17,color:"#1a237e",fontWeight:800}}>⚙️ Edit Filter Options</h3>
          <div style={{display:"flex",gap:8,alignItems:"center"}}>
            <span style={{fontSize:10,color:"#888",background:"#f0f4ff",borderRadius:6,padding:"3px 8px"}}>💾 Saves in this browser</span>
            <button onClick={onClose} style={{background:"none",border:"none",fontSize:22,cursor:"pointer",color:"#999"}}>×</button>
          </div>
        </div>
        {Section({title:"📍 Location Zones",k:"locations"})}
        {Section({title:"🏠 Configurations",k:"configs"})}
        {Section({title:"🏷️ Statuses",k:"statuses"})}
        {Section({title:"🏢 Property Types",k:"types"})}
        <div style={{display:"flex",gap:10,justifyContent:"flex-end",marginTop:10}}>
          <button onClick={onClose} style={{padding:"9px 20px",borderRadius:8,border:"1.5px solid #ddd",background:"#fff",cursor:"pointer",fontSize:13}}>Cancel</button>
          <button onClick={()=>{onSave(opts);onClose();}} style={{padding:"9px 22px",borderRadius:8,border:"none",background:"#1a237e",color:"#fff",cursor:"pointer",fontSize:13,fontWeight:700}}>Save</button>
        </div>
      </div>
    </div>
  );
}

// ── EDIT/ADD FORM BODY (shared) ───────────────────────────────
function ProjectForm({form,setForm,filterOpts,isAdd}){
  const set=(k,v)=>setForm(f=>({...f,[k]:v}));
  const cps=safeArr(form.configPricing);
  const setCPF=(i,field,val)=>setForm(f=>{
    const cp=[...safeArr(f.configPricing)];cp[i]={...cp[i],[field]:val};
    if(field==="priceMin"||field==="priceMax"){const mn=field==="priceMin"?+val:+cp[i].priceMin;const mx=field==="priceMax"?+val:+cp[i].priceMax;cp[i].priceDisplay=`${lakh(mn||0)} – ${lakh(mx||0)}`;}
    return {...f,configPricing:cp};
  });
  const addCP=()=>setForm(f=>({...f,configPricing:[...safeArr(f.configPricing),{config:"",size:"",priceMin:0,priceMax:0,priceDisplay:""}]}));
  const remCP=(i)=>setForm(f=>({...f,configPricing:safeArr(f.configPricing).filter((_,idx)=>idx!==i)}));
  const inp={width:"100%",padding:"6px 8px",border:"1.5px solid #ddd",borderRadius:7,fontSize:12,boxSizing:"border-box",outline:"none"};
  const ta={...inp,resize:"vertical",fontFamily:"inherit"};
  const L=(t)=><label style={{display:"block",fontSize:10,fontWeight:700,color:"#666",marginBottom:3}}>{t}</label>;
  return (<>
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:9,marginBottom:12}}>
      {[["Project Name *","name"],["Builder *","builder"],["Area / Micro-location","area"],["Possession (e.g. Dec 2027)","possession"],["RERA No.","rera"],["Total Units","totalUnits"],["Towers / Floors","towers"],["Land Area","landArea"],["Size Range","sizeRange"],["Approx PSF","approxPSF"]].map(([label,key])=>(
        <div key={key}>{L(label)}<input value={form[key]||""} onChange={e=>set(key,e.target.value)} style={inp}/></div>
      ))}
      <div>{L("Location Zone")}
        <select value={form.location||""} onChange={e=>set("location",e.target.value)} style={{...inp,width:"100%"}}>
          {isAdd&&<option value="">Select…</option>}
          {safeArr(filterOpts.locations).map(l=><option key={l}>{l}</option>)}
        </select>
      </div>
      <div>{L("Status")}
        <select value={form.status||"New Launch"} onChange={e=>set("status",e.target.value)} style={{...inp,width:"100%"}}>
          {safeArr(filterOpts.statuses).map(s=><option key={s}>{s}</option>)}
        </select>
      </div>
      <div>{L("Type")}
        <select value={form.type||"Apartment"} onChange={e=>set("type",e.target.value)} style={{...inp,width:"100%"}}>
          {safeArr(filterOpts.types).map(t=><option key={t}>{t}</option>)}
        </select>
      </div>
    </div>
    <div style={{marginBottom:12,background:"#f0f4ff",borderRadius:10,padding:12}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:9}}>
        <div style={{fontSize:12,fontWeight:800,color:"#1a237e"}}>🏠 Configuration-wise Pricing</div>
        <button onClick={addCP} style={{padding:"3px 9px",background:"#1a237e",color:"#fff",border:"none",borderRadius:5,fontSize:11,cursor:"pointer",fontWeight:700}}>+ Add</button>
      </div>
      {cps.map((cp,i)=>(
        <div key={i} style={{display:"grid",gridTemplateColumns:"1.2fr 1.3fr 0.8fr 0.8fr auto",gap:6,marginBottom:6,alignItems:"end"}}>
          <div>{L("Config")}<input value={cp.config||""} onChange={e=>setCPF(i,"config",e.target.value)} style={inp} placeholder="2 BHK"/></div>
          <div>{L("Size (sqft)")}<input value={cp.size||""} onChange={e=>setCPF(i,"size",e.target.value)} style={inp} placeholder="1200–1500"/></div>
          <div>{L("Min (L)")}<input type="number" value={cp.priceMin||0} onChange={e=>setCPF(i,"priceMin",e.target.value)} style={inp}/></div>
          <div>{L("Max (L)")}<input type="number" value={cp.priceMax||0} onChange={e=>setCPF(i,"priceMax",e.target.value)} style={inp}/></div>
          <button onClick={()=>remCP(i)} style={{padding:"5px 7px",background:"#fff5f5",border:"1px solid #ffcdd2",borderRadius:5,cursor:"pointer",color:"#e53935",fontSize:13,alignSelf:"flex-end"}}>×</button>
        </div>
      ))}
    </div>
    {[["Amenities","amenities",2],["Connectivity","connectivity",2],["Nearby IT Hubs","nearbyIT",1],["Nearby Schools","nearbySchools",1],["Nearby Hospitals","nearbyHospitals",1],["Nearby Malls","nearbyMalls",1],["Key Highlights (one per line)","highlights",3],["Pros (one per line)","pros",3],["Cons (one per line)","cons",3],["Pitch Template","pitch",4]].map(([label,key,rows])=>(
      <div key={key} style={{marginBottom:8}}>{L(label)}<textarea value={form[key]||""} onChange={e=>set(key,e.target.value)} rows={rows} style={ta}/></div>
    ))}
  </>);
}

// ── EDIT MODAL ────────────────────────────────────────────────
function EditModal({project,onClose,onSave,filterOpts}){
  const toForm=(p)=>({...p,configPricing:safeArr(p.configPricing).map(cp=>({...cp})),highlights:safeArr(p.highlights).join("\n"),pros:safeArr(p.pros).join("\n"),cons:safeArr(p.cons).join("\n")});
  const [form,setForm]=useState(toForm(project));
  const save=()=>{
    const cps=safeArr(form.configPricing);
    const ym=(form.possession||"").match(/\d{4}/);
    const mins=cps.map(c=>+c.priceMin||0).filter(v=>v>0);
    const maxs=cps.map(c=>+c.priceMax||0).filter(v=>v>0);
    onSave({...form,possessionYear:ym?parseInt(ym[0]):2099,possessionQ:0,
      priceMin:mins.length?Math.min(...mins):0,priceMax:maxs.length?Math.max(...maxs):0,
      priceRange:mins.length?`${lakh(Math.min(...mins))} – ${lakh(Math.max(...maxs))}`:"On Request",
      highlights:(form.highlights||"").split("\n").filter(Boolean),
      pros:(form.pros||"").split("\n").filter(Boolean),
      cons:(form.cons||"").split("\n").filter(Boolean),
    });
    onClose();
  };
  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.6)",zIndex:2500,display:"flex",alignItems:"center",justifyContent:"center",padding:16}}>
      <div style={{background:"#fff",borderRadius:15,padding:24,width:640,maxHeight:"90vh",overflowY:"auto",boxShadow:"0 20px 60px rgba(0,0,0,0.3)"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
          <h3 style={{margin:0,fontSize:16,color:"#1a237e",fontWeight:800}}>✏️ Edit: {form.name}</h3>
          <div style={{display:"flex",gap:8,alignItems:"center"}}>
            <span style={{fontSize:10,color:"#888",background:"#f0f4ff",borderRadius:6,padding:"3px 8px"}}>💾 Saves in this browser</span>
            <button onClick={onClose} style={{background:"none",border:"none",fontSize:22,cursor:"pointer",color:"#999"}}>×</button>
          </div>
        </div>
        <ProjectForm form={form} setForm={setForm} filterOpts={filterOpts} isAdd={false}/>
        <div style={{display:"flex",gap:9,justifyContent:"flex-end",marginTop:14}}>
          <button onClick={onClose} style={{padding:"9px 18px",borderRadius:7,border:"1.5px solid #ddd",background:"#fff",cursor:"pointer",fontSize:13}}>Cancel</button>
          <button onClick={save} style={{padding:"9px 20px",borderRadius:7,border:"none",background:"#1a237e",color:"#fff",cursor:"pointer",fontSize:13,fontWeight:700}}>Save</button>
        </div>
      </div>
    </div>
  );
}

// ── ADD MODAL ─────────────────────────────────────────────────
function AddModal({onClose,onAdd,filterOpts}){
  const [form,setForm]=useState({name:"",builder:"",location:"",area:"",type:"Apartment",configPricing:[{config:"",size:"",priceMin:0,priceMax:0,priceDisplay:""}],possession:"",rera:"",totalUnits:"",towers:"",landArea:"",sizeRange:"",approxPSF:"",amenities:"",connectivity:"",nearbyIT:"",nearbySchools:"",nearbyHospitals:"",nearbyMalls:"",highlights:"",pros:"",cons:"",pitch:"",status:"New Launch"});
  const save=()=>{
    if(!form.name||!form.location)return;
    const cps=safeArr(form.configPricing);
    const ym=(form.possession||"").match(/\d{4}/);
    const mins=cps.map(c=>+c.priceMin||0).filter(v=>v>0);
    const maxs=cps.map(c=>+c.priceMax||0).filter(v=>v>0);
    onAdd({...form,id:Date.now(),possessionYear:ym?parseInt(ym[0]):2099,possessionQ:0,
      priceMin:mins.length?Math.min(...mins):0,priceMax:maxs.length?Math.max(...maxs):0,
      priceRange:mins.length?`${lakh(Math.min(...mins))} – ${lakh(Math.max(...maxs))}`:"On Request",
      highlights:(form.highlights||"").split("\n").filter(Boolean),
      pros:(form.pros||"").split("\n").filter(Boolean),
      cons:(form.cons||"").split("\n").filter(Boolean),
    });
    onClose();
  };
  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.6)",zIndex:2500,display:"flex",alignItems:"center",justifyContent:"center",padding:16}}>
      <div style={{background:"#fff",borderRadius:15,padding:24,width:640,maxHeight:"90vh",overflowY:"auto",boxShadow:"0 20px 60px rgba(0,0,0,0.3)"}}>
        <div style={{display:"flex",justifyContent:"space-between",marginBottom:15}}>
          <h3 style={{margin:0,fontSize:16,color:"#1a237e",fontWeight:800}}>+ Add New Project</h3>
          <button onClick={onClose} style={{background:"none",border:"none",fontSize:22,cursor:"pointer",color:"#999"}}>×</button>
        </div>
        <ProjectForm form={form} setForm={setForm} filterOpts={filterOpts} isAdd={true}/>
        <div style={{display:"flex",gap:9,justifyContent:"flex-end",marginTop:14}}>
          <button onClick={onClose} style={{padding:"9px 18px",borderRadius:7,border:"1.5px solid #ddd",background:"#fff",cursor:"pointer",fontSize:13}}>Cancel</button>
          <button onClick={save} style={{padding:"9px 20px",borderRadius:7,border:"none",background:"#1a237e",color:"#fff",cursor:"pointer",fontSize:13,fontWeight:700}}>Add</button>
        </div>
      </div>
    </div>
  );
}

// ── DETAIL MODAL ──────────────────────────────────────────────
function DetailModal({project,onClose,onEdit}){
  const [tab,setTab]=useState("overview");
  const [pc,setPc]=useState(false);
  const bp=BUILDER_PROFILES[project.builder];
  const cps=safeCPs(project);
  const TABS=[["overview","📋 Overview"],["pricing","💰 Pricing"],["specs","🏗️ Specs"],["amenities","🏊 Amenities"],["location","📍 Location"],["pitch","📣 Pitch"],["proscons","👍 Pros/Cons"],["builder","🏢 Builder"]];
  const c=SC[project.status]||{bg:"#f5f5f5",tx:"#333",dot:"#999"};
  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.65)",zIndex:1500,display:"flex",alignItems:"center",justifyContent:"center",padding:16}}>
      <div style={{background:"#fff",borderRadius:17,width:740,maxHeight:"92vh",overflow:"hidden",display:"flex",flexDirection:"column",boxShadow:"0 24px 80px rgba(0,0,0,0.4)"}}>
        <div style={{background:"linear-gradient(135deg,#1a237e,#3949ab)",padding:"16px 20px 12px",flexShrink:0}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
            <div>
              <div style={{fontSize:10,color:"#90caf9",letterSpacing:2,fontWeight:700,textTransform:"uppercase",marginBottom:3}}>{project.builder}</div>
              <h2 style={{margin:0,color:"#fff",fontSize:20,fontWeight:800}}>{project.name}</h2>
              <div style={{color:"#90caf9",fontSize:12,marginTop:2}}>📍 {project.area}</div>
            </div>
            <div style={{display:"flex",gap:7}}>
              <button onClick={onEdit} style={{background:"rgba(255,255,255,0.2)",border:"1px solid rgba(255,255,255,0.3)",color:"#fff",borderRadius:7,padding:"6px 12px",fontSize:12,cursor:"pointer",fontWeight:600}}>✏️ Edit</button>
              <button onClick={onClose} style={{background:"rgba(255,255,255,0.15)",border:"1px solid rgba(255,255,255,0.2)",color:"#fff",borderRadius:7,padding:"6px 11px",fontSize:18,cursor:"pointer",lineHeight:1}}>×</button>
            </div>
          </div>
          <div style={{display:"flex",gap:7,marginTop:9,flexWrap:"wrap"}}>
            <span style={{background:c.bg,color:c.tx,borderRadius:20,padding:"3px 10px",fontSize:11,fontWeight:700}}>{project.status}</span>
            <span style={{background:"rgba(255,255,255,0.2)",color:"#fff",borderRadius:20,padding:"3px 10px",fontSize:11,fontWeight:700}}>📅 {project.possession}</span>
            <span style={{background:"rgba(255,255,255,0.2)",color:"#fff",borderRadius:20,padding:"3px 10px",fontSize:11,fontWeight:700}}>🏗️ {project.totalUnits} units</span>
          </div>
        </div>
        <div style={{display:"flex",borderBottom:"2px solid #f0f2f8",background:"#fafbff",padding:"0 18px",overflowX:"auto",flexShrink:0}}>
          {TABS.map(([id,label])=><button key={id} onClick={()=>setTab(id)} style={{padding:"10px 10px",border:"none",background:"none",cursor:"pointer",fontSize:11,fontWeight:tab===id?800:500,color:tab===id?"#1a237e":"#888",borderBottom:tab===id?"3px solid #1a237e":"3px solid transparent",whiteSpace:"nowrap",marginBottom:-2}}>{label}</button>)}
        </div>
        <div style={{flex:1,overflowY:"auto",padding:"16px 20px"}}>
          {tab==="overview"&&<div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,marginBottom:14}}>
              {[["🏢 Builder",project.builder],["📍 Location",project.area],["📅 Possession",project.possession],["🏗️ Towers",project.towers||"—"],["🏠 Total Units",project.totalUnits||"—"],["📐 Size Range",project.sizeRange||"—"]].map(([lbl,val])=>(
                <div key={lbl} style={{background:"#f8f9ff",borderRadius:8,padding:"9px 11px"}}>
                  <div style={{fontSize:9,color:"#888",fontWeight:700,marginBottom:2,textTransform:"uppercase"}}>{lbl}</div>
                  <div style={{fontSize:12,fontWeight:700,color:"#1a237e"}}>{val}</div>
                </div>
              ))}
            </div>
            {safeArr(project.highlights).length>0&&<div>
              <div style={{fontSize:13,fontWeight:800,color:"#1a237e",marginBottom:7}}>⭐ Key Highlights</div>
              {safeArr(project.highlights).map((h,i)=><div key={i} style={{display:"flex",gap:8,marginBottom:5,fontSize:13,color:"#333"}}><span style={{color:"#1a237e",fontWeight:700,flexShrink:0}}>→</span>{h}</div>)}
            </div>}
          </div>}
          {tab==="pricing"&&<div>
            <div style={{fontSize:13,fontWeight:800,color:"#1a237e",marginBottom:11}}>💰 Configuration-wise Pricing</div>
            {cps.map((cp,i)=>(
              <div key={i} style={{background:"linear-gradient(135deg,#f8f9ff,#eef0fa)",borderRadius:11,padding:"13px 17px",border:"1.5px solid #e0e4f0",display:"grid",gridTemplateColumns:"1.5fr 1.5fr 1fr",gap:10,alignItems:"center",marginBottom:9}}>
                <div><div style={{fontSize:9,color:"#888",fontWeight:700,textTransform:"uppercase",marginBottom:2}}>Config</div><div style={{fontSize:16,fontWeight:800,color:"#1a237e"}}>{cp.config}</div></div>
                <div><div style={{fontSize:9,color:"#888",fontWeight:700,textTransform:"uppercase",marginBottom:2}}>Size</div><div style={{fontSize:13,fontWeight:600,color:"#333"}}>{cp.size}</div></div>
                <div style={{textAlign:"right"}}><div style={{fontSize:9,color:"#888",fontWeight:700,textTransform:"uppercase",marginBottom:2}}>Price Range</div><div style={{fontSize:14,fontWeight:800,color:"#2e7d32"}}>{cp.priceDisplay}</div></div>
              </div>
            ))}
            <div style={{marginTop:9,background:"#fff8e1",borderRadius:8,padding:"9px 13px",fontSize:12,color:"#e65100",fontWeight:600}}>⚠️ Prices are indicative. Contact for latest pricing and floor plan specifics.</div>
          </div>}
          {tab==="specs"&&<div>
            {[["Land Area",project.landArea],["Towers / Structure",project.towers],["Total Units",project.totalUnits],["Size Range",project.sizeRange],["Approx Price/sqft",project.approxPSF],["RERA No.",project.rera]].map(([lbl,val])=>(
              <div key={lbl} style={{display:"flex",borderBottom:"1px solid #f0f2f8",padding:"9px 0"}}>
                <div style={{width:170,fontSize:12,color:"#888",fontWeight:600,flexShrink:0}}>{lbl}</div>
                <div style={{fontSize:13,color:"#222",fontWeight:600}}>{val||"—"}</div>
              </div>
            ))}
          </div>}
          {tab==="amenities"&&<div style={{background:"#f8f9ff",borderRadius:10,padding:14}}>
            <div style={{fontSize:12,fontWeight:800,color:"#1a237e",marginBottom:7}}>🏊 Amenities</div>
            <div style={{fontSize:13,color:"#444",lineHeight:1.8}}>{project.amenities||"—"}</div>
          </div>}
          {tab==="location"&&<div>
            {[["🔗 Connectivity",project.connectivity],["💼 Nearby IT Hubs",project.nearbyIT],["🎓 Nearby Schools",project.nearbySchools],["🏥 Nearby Hospitals",project.nearbyHospitals],["🛍️ Nearby Malls",project.nearbyMalls]].map(([lbl,val])=>(
              <div key={lbl} style={{marginBottom:9,background:"#f8f9ff",borderRadius:9,padding:"10px 13px"}}>
                <div style={{fontSize:11,fontWeight:700,color:"#1a237e",marginBottom:3}}>{lbl}</div>
                <div style={{fontSize:13,color:"#444"}}>{val||"—"}</div>
              </div>
            ))}
          </div>}
          {tab==="pitch"&&<div>
            <div style={{background:"#1a237e",borderRadius:12,padding:16,marginBottom:11}}>
              <div style={{fontSize:10,color:"#90caf9",fontWeight:700,marginBottom:6,textTransform:"uppercase",letterSpacing:1}}>📣 WhatsApp / Customer Pitch</div>
              <pre style={{color:"#fff",fontSize:13,lineHeight:1.8,margin:0,whiteSpace:"pre-wrap",fontFamily:"inherit"}}>{project.pitch||"No pitch template. Edit project to add one."}</pre>
            </div>
            <button onClick={()=>{navigator.clipboard.writeText(project.pitch||"");setPc(true);setTimeout(()=>setPc(false),2000);}} style={{width:"100%",padding:"11px",background:pc?"#2e7d32":"#fff",color:pc?"#fff":"#1a237e",border:"2px solid",borderColor:pc?"#2e7d32":"#1a237e",borderRadius:9,fontSize:14,fontWeight:700,cursor:"pointer"}}>
              {pc?"✓ Copied!":"📋 Copy Pitch to Clipboard"}
            </button>
          </div>}
          {tab==="proscons"&&<div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:11}}>
            <div style={{background:"#e8f5e9",borderRadius:11,padding:13}}>
              <div style={{fontSize:13,fontWeight:800,color:"#2e7d32",marginBottom:8}}>👍 Pros</div>
              {safeArr(project.pros).map((p,i)=><div key={i} style={{fontSize:13,color:"#2e7d32",marginBottom:5,display:"flex",gap:6}}><span>✅</span>{p}</div>)}
            </div>
            <div style={{background:"#fff5f5",borderRadius:11,padding:13}}>
              <div style={{fontSize:13,fontWeight:800,color:"#c62828",marginBottom:8}}>👎 Cons</div>
              {safeArr(project.cons).map((c,i)=><div key={i} style={{fontSize:13,color:"#c62828",marginBottom:5,display:"flex",gap:6}}><span>⚠️</span>{c}</div>)}
            </div>
          </div>}
          {tab==="builder"&&<div>
            {bp?(<div>
              <div style={{background:"linear-gradient(135deg,#1a237e,#3949ab)",borderRadius:12,padding:"15px 19px",marginBottom:13,color:"#fff"}}>
                <div style={{fontSize:17,fontWeight:800,marginBottom:3}}>{project.builder}</div>
                <div style={{fontSize:12,color:"#90caf9"}}>Founded: {bp.founded} · {bp.type}</div>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:12}}>
                {[["📍 HQ",bp.hq],["👤 Founder",bp.founder],["🏗️ Projects",bp.projects],["📐 Total Area",bp.area],["🌍 Presence",bp.presence],["💹 Financials",bp.financials]].map(([lbl,val])=>(
                  <div key={lbl} style={{background:"#f8f9ff",borderRadius:8,padding:"9px 11px"}}>
                    <div style={{fontSize:9,color:"#888",fontWeight:700,textTransform:"uppercase",marginBottom:2}}>{lbl}</div>
                    <div style={{fontSize:12,fontWeight:600,color:"#222"}}>{val||"—"}</div>
                  </div>
                ))}
              </div>
              {[["🏆 Awards",bp.awards,"#f8f9ff","#1a237e"],["🏠 Landmark Projects",bp.landmarks,"#f8f9ff","#1a237e"],["📖 About & Reputation",bp.reputation,"#e8f5e9","#2e7d32"],["📦 Delivery Track Record",bp.delivery,"#fff8e1","#e65100"]].map(([lbl,val,bg,tc])=>(
                <div key={lbl} style={{marginBottom:10,background:bg,borderRadius:9,padding:"11px 13px"}}>
                  <div style={{fontSize:11,fontWeight:800,color:tc,marginBottom:5}}>{lbl}</div>
                  <div style={{fontSize:13,color:tc,lineHeight:1.6}}>{val}</div>
                </div>
              ))}
            </div>):(
              <div style={{background:"#f8f9ff",borderRadius:10,padding:20,textAlign:"center",color:"#888"}}>
                <div style={{fontSize:32,marginBottom:8}}>🏢</div>
                <div style={{fontSize:14,fontWeight:600}}>Builder profile not available for {project.builder}</div>
              </div>
            )}
          </div>}
        </div>
      </div>
    </div>
  );
}

// ── MAIN APP ──────────────────────────────────────────────────
export default function App(){
  const [projects,  setProjects]  = useState([]);
  const [fopts,     setFopts]     = useState(DEFAULT_FOPTS);
  const [loading,   setLoading]   = useState(true);
  const [syncSt,    setSyncSt]    = useState("idle");
  const [lastEdit,  setLastEdit]  = useState(null);
  const pollRef = useRef(null);

  // personal filter state
  const [fLoc,setFLoc]   = useState([]);
  const [fCfg,setFCfg]   = useState([]);
  const [fType,setFType] = useState([]);
  const [fStat,setFStat] = useState([]);
  const [fPoss,setFPoss] = useState("");
  const [bMin,setBMin]   = useState(0);
  const [bMax,setBMax]   = useState(GLOBAL_MAX);
  const [search,setSearch]=useState("");
  const [sortBy,setSortBy]=useState("possession");

  // modal state
  const [detailP,setDetailP]           = useState(null);
  const [editP,setEditP]               = useState(null);
  const [showAdd,setShowAdd]           = useState(false);
  const [showFEdit,setShowFEdit]       = useState(false);
  const [copied,setCopied]             = useState(null);

  const load = useCallback(async()=>{
    try{
      const [pR,fR,eR] = await Promise.all([
        window.storage.get(SK_PROJECTS,true).catch(()=>null),
        window.storage.get(SK_FILTERS,true).catch(()=>null),
        window.storage.get(SK_LASTEDIT,true).catch(()=>null),
      ]);
      if(pR?.value){ try{ const p=JSON.parse(pR.value); if(Array.isArray(p)) setProjects(p); else setProjects(DEFAULT_PROJECTS); }catch(e){ setProjects(DEFAULT_PROJECTS); }}
      else setProjects(DEFAULT_PROJECTS);
      if(fR?.value){ try{ const f=JSON.parse(fR.value); if(f&&typeof f==="object") setFopts({...DEFAULT_FOPTS,...f}); }catch(e){} }
      if(eR?.value){ try{ setLastEdit(JSON.parse(eR.value)); }catch(e){} }
    }catch(e){ setProjects(DEFAULT_PROJECTS); }
    setLoading(false);
  },[]);

  useEffect(()=>{ load(); pollRef.current=setInterval(load,15000); return()=>clearInterval(pollRef.current); },[load]);

  const saveP = useCallback(async(np,note)=>{
    setSyncSt("saving");
    try{
      const ei={at:new Date().toLocaleString("en-IN",{dateStyle:"short",timeStyle:"short"}),note:note||"Updated"};
      await Promise.all([window.storage.set(SK_PROJECTS,JSON.stringify(np),true),window.storage.set(SK_LASTEDIT,JSON.stringify(ei),true)]);
      setLastEdit(ei); setSyncSt("saved");
    }catch(e){ setSyncSt("error"); }
    setTimeout(()=>setSyncSt("idle"),3000);
  },[]);

  const saveF = useCallback(async(nf)=>{
    setSyncSt("saving");
    try{ await window.storage.set(SK_FILTERS,JSON.stringify(nf),true); setSyncSt("saved"); }
    catch(e){ setSyncSt("error"); }
    setTimeout(()=>setSyncSt("idle"),3000);
  },[]);

  const toggle=(arr,set,v)=>set(p=>p.includes(v)?p.filter(x=>x!==v):[...p,v]);
  const budgetActive = bMin>0||bMax<GLOBAL_MAX;
  const sortedCfgs = [...safeArr(fopts.configs)].sort((a,b)=>{ const ai=CFG_ORDER.indexOf(a); const bi=CFG_ORDER.indexOf(b); return (ai===-1?99:ai)-(bi===-1?99:bi); });

  const filtered = useMemo(()=>{
    let res = projects.filter(p=>{
      const cps = safeCPs(p);
      if(fLoc.length  && !fLoc.includes(p.location))  return false;
      if(fType.length && !fType.includes(p.type))      return false;
      if(fStat.length && !fStat.includes(p.status))    return false;
      if(fPoss && p.possessionYear > parseInt(fPoss))  return false;
      if(fCfg.length  && !fCfg.some(c=>cps.some(cp=>cp.config===c))) return false;
      if(budgetActive){
        const rel = fCfg.length ? cps.filter(cp=>fCfg.includes(cp.config)) : cps;
        if(!rel.some(cp=>+cp.priceMax>=bMin && +cp.priceMin<=bMax)) return false;
      }
      if(search && ![p.name,p.builder,p.area].some(s=>(s||"").toLowerCase().includes(search.toLowerCase()))) return false;
      return true;
    });
    const minOf = p => Math.min(...safeCPs(p).map(c=>+c.priceMin||0).filter(v=>v>0), Infinity);
    const maxOf = p => Math.max(...safeCPs(p).map(c=>+c.priceMax||0), 0);
    if(sortBy==="possession") res.sort((a,b)=>a.possessionYear-b.possessionYear||a.possessionQ-b.possessionQ);
    else if(sortBy==="price_asc")  res.sort((a,b)=>minOf(a)-minOf(b));
    else if(sortBy==="price_desc") res.sort((a,b)=>maxOf(b)-maxOf(a));
    else res.sort((a,b)=>(a.name||"").localeCompare(b.name||""));
    return res;
  },[projects,fLoc,fCfg,fType,fStat,fPoss,bMin,bMax,budgetActive,search,sortBy]);

  const clearAll=()=>{setFLoc([]);setFCfg([]);setFType([]);setFStat([]);setFPoss("");setBMin(0);setBMax(GLOBAL_MAX);setSearch("");};
  const activeF = fLoc.length+fCfg.length+fType.length+fStat.length+(fPoss?1:0)+(budgetActive?1:0);

  const matchCPs=(p)=>{ const cps=safeCPs(p); if(!fCfg.length&&!budgetActive) return cps; return cps.filter(cp=>{ const ok1=!fCfg.length||fCfg.includes(cp.config); const ok2=!budgetActive||(+cp.priceMax>=bMin&&+cp.priceMin<=bMax); return ok1&&ok2; }); };

  const copyCard=(p)=>{ const cps=safeCPs(p); navigator.clipboard.writeText(`🏢 *${p.name}* by ${p.builder}\n📍 ${p.area}\n\n💰 Pricing:\n${cps.map(cp=>`${cp.config} (${cp.size}): ${cp.priceDisplay}`).join("\n")}\n\n📅 Possession: ${p.possession}\n✅ RERA: ${p.rera||"Applied"}`); setCopied(p.id); setTimeout(()=>setCopied(null),2000); };
  const doSaveEdit=(updated)=>{ const np=projects.map(p=>p.id===updated.id?updated:p); setProjects(np); saveP(np,"Updated: "+updated.name); if(detailP?.id===updated.id) setDetailP(updated); };
  const doAdd=(p)=>{ const np=[...projects,p]; setProjects(np); saveP(np,"Added: "+p.name); };
  const doDelete=(id)=>{ if(window.confirm("Delete this project from this browser?")) { const np=projects.filter(p=>p.id!==id); setProjects(np); saveP(np,"Project deleted"); }};
  const doSaveFopts=(nf)=>{ setFopts(nf); saveF(nf); };

  const SC_SYNC={idle:"transparent",saving:"#ff9800",saved:"#4caf50",error:"#f44336"};
  const SL_SYNC={idle:"",saving:"⏳ Saving…",saved:"✓ Saved",error:"⚠ Save failed"};

  if(loading) return(
    <div style={{display:"flex",alignItems:"center",justifyContent:"center",height:"100vh",background:"#f0f2f8",flexDirection:"column",gap:12}}>
      <div style={{fontSize:36}}>🏗️</div>
      <div style={{fontSize:16,color:"#1a237e",fontWeight:700}}>Loading project data…</div>
      <div style={{fontSize:12,color:"#888"}}>One moment</div>
    </div>
  );

  return (
    <div style={{fontFamily:"'Segoe UI',sans-serif",minHeight:"100vh",background:"#f0f2f8"}}>
      {/* Header */}
      <div style={{background:"linear-gradient(135deg,#1a237e,#3949ab)",padding:"13px 22px",display:"flex",alignItems:"center",justifyContent:"space-between",boxShadow:"0 4px 20px rgba(26,35,126,0.4)"}}>
        <div>
          <div style={{fontSize:10,color:"#90caf9",letterSpacing:3,fontWeight:700,textTransform:"uppercase"}}>Real Estate · Marketing Partner</div>
          <h1 style={{margin:"3px 0 1px",color:"#fff",fontSize:19,fontWeight:800}}>Project Intelligence Dashboard</h1>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            <p style={{margin:0,color:"#90caf9",fontSize:11}}>Filter · Match · Pitch</p>
            {syncSt!=="idle"&&<span style={{fontSize:10,color:"#fff",background:SC_SYNC[syncSt],borderRadius:12,padding:"2px 8px",fontWeight:700}}>{SL_SYNC[syncSt]}</span>}
            {lastEdit&&syncSt==="idle"&&<span style={{fontSize:10,color:"#90caf9"}}>Last edit: {lastEdit.at}</span>}
          </div>
        </div>
        <div style={{display:"flex",gap:7,alignItems:"center"}}>
          {[["Matching",filtered.length],["Total",projects.length]].map(([l,n])=>(
            <div key={l} style={{background:"rgba(255,255,255,0.15)",borderRadius:8,padding:"6px 12px",textAlign:"center"}}>
              <div style={{fontSize:18,fontWeight:800,color:"#fff"}}>{n}</div>
              <div style={{fontSize:9,color:"#90caf9",textTransform:"uppercase"}}>{l}</div>
            </div>
          ))}
          <button onClick={()=>setShowAdd(true)} style={{background:"#fff",color:"#1a237e",border:"none",borderRadius:8,padding:"8px 13px",fontWeight:700,fontSize:12,cursor:"pointer"}}>+ Add Project</button>
          <button onClick={load} style={{background:"rgba(255,255,255,0.15)",color:"#fff",border:"1px solid rgba(255,255,255,0.3)",borderRadius:8,padding:"8px 10px",fontSize:11,cursor:"pointer",fontWeight:600}}>🔄 Refresh</button>
        </div>
      </div>

      {/* Multi-user bar */}
      <div style={{background:"#e8f5e9",borderBottom:"1px solid #c8e6c9",padding:"5px 22px",display:"flex",alignItems:"center",gap:8}}>
        <span style={{fontSize:11,color:"#2e7d32",fontWeight:700}}>💾 Demo mode</span>
        <span style={{fontSize:11,color:"#555"}}>Sample projects and builders. Your edits save in this browser only.</span>
      </div>

      <div style={{display:"flex",minHeight:"calc(100vh - 108px)"}}>
        {/* Sidebar */}
        <div style={{width:248,background:"#fff",padding:"13px 11px",borderRight:"1px solid #e0e4f0",flexShrink:0,overflowY:"auto"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
            <span style={{fontWeight:800,fontSize:12,color:"#1a237e"}}>🎯 FILTERS</span>
            <div style={{display:"flex",gap:5}}>
              <button onClick={()=>setShowFEdit(true)} style={{fontSize:10,color:"#1a237e",background:"#e8eaf6",border:"1px solid #c5cae9",borderRadius:5,padding:"2px 7px",cursor:"pointer",fontWeight:700}}>⚙️ Edit</button>
              {activeF>0&&<button onClick={clearAll} style={{fontSize:10,color:"#e53935",background:"#fff5f5",border:"1px solid #ffcdd2",borderRadius:5,padding:"2px 7px",cursor:"pointer",fontWeight:700}}>✕ Clear ({activeF})</button>}
            </div>
          </div>

          <div style={{marginBottom:13}}>
            <div style={{fontSize:10,fontWeight:700,color:"#888",letterSpacing:1,textTransform:"uppercase",marginBottom:5}}>Search</div>
            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Builder, project, area…" style={{width:"100%",padding:"6px 9px",border:"1.5px solid #e0e4f0",borderRadius:7,fontSize:12,boxSizing:"border-box",outline:"none"}}/>
          </div>

          <BudgetSlider bMin={bMin} bMax={bMax} setBMin={setBMin} setBMax={setBMax}/>

          {/* Location */}
          <div style={{marginBottom:13}}>
            <div style={{fontSize:10,fontWeight:700,color:"#888",letterSpacing:1,textTransform:"uppercase",marginBottom:6}}>Location Zone</div>
            {safeArr(fopts.locations).map(loc=>(
              <label key={loc} style={{display:"flex",alignItems:"center",gap:7,cursor:"pointer",marginBottom:4,fontSize:12}}>
                <input type="checkbox" checked={fLoc.includes(loc)} onChange={()=>toggle(fLoc,setFLoc,loc)} style={{accentColor:"#1a237e"}}/>
                <span style={{color:fLoc.includes(loc)?"#1a237e":"#444",fontWeight:fLoc.includes(loc)?700:400}}>{loc}</span>
              </label>
            ))}
          </div>

          {/* Config chips */}
          <div style={{marginBottom:13}}>
            <div style={{fontSize:10,fontWeight:700,color:"#888",letterSpacing:1,textTransform:"uppercase",marginBottom:6}}>Configuration</div>
            <div style={{display:"flex",flexWrap:"wrap",gap:4}}>
              {sortedCfgs.map(cfg=><button key={cfg} onClick={()=>toggle(fCfg,setFCfg,cfg)} style={{padding:"3px 8px",borderRadius:20,border:fCfg.includes(cfg)?"2px solid #1a237e":"1.5px solid #ddd",background:fCfg.includes(cfg)?"#e8eaf6":"#fff",color:fCfg.includes(cfg)?"#1a237e":"#555",fontSize:10,fontWeight:fCfg.includes(cfg)?700:400,cursor:"pointer"}}>{cfg}</button>)}
            </div>
          </div>

          {/* Possession */}
          <div style={{marginBottom:13}}>
            <div style={{fontSize:10,fontWeight:700,color:"#888",letterSpacing:1,textTransform:"uppercase",marginBottom:6}}>Possession By</div>
            {["2026","2027","2028","2029","2030","2031"].map(yr=>(
              <label key={yr} style={{display:"flex",alignItems:"center",gap:7,cursor:"pointer",marginBottom:4,fontSize:12}}>
                <input type="radio" name="poss" checked={fPoss===yr} onChange={()=>setFPoss(fPoss===yr?"":yr)} style={{accentColor:"#1a237e"}}/>
                <span style={{color:fPoss===yr?"#1a237e":"#444",fontWeight:fPoss===yr?700:400}}>By {yr}</span>
              </label>
            ))}
          </div>

          {/* Type */}
          <div style={{marginBottom:13}}>
            <div style={{fontSize:10,fontWeight:700,color:"#888",letterSpacing:1,textTransform:"uppercase",marginBottom:6}}>Property Type</div>
            {safeArr(fopts.types).map(t=>(
              <label key={t} style={{display:"flex",alignItems:"center",gap:7,cursor:"pointer",marginBottom:4,fontSize:12}}>
                <input type="checkbox" checked={fType.includes(t)} onChange={()=>toggle(fType,setFType,t)} style={{accentColor:"#1a237e"}}/>
                <span style={{color:fType.includes(t)?"#1a237e":"#444",fontWeight:fType.includes(t)?700:400}}>{t}</span>
              </label>
            ))}
          </div>

          {/* Status */}
          <div>
            <div style={{fontSize:10,fontWeight:700,color:"#888",letterSpacing:1,textTransform:"uppercase",marginBottom:6}}>Status</div>
            {safeArr(fopts.statuses).map(s=>(
              <label key={s} style={{display:"flex",alignItems:"center",gap:7,cursor:"pointer",marginBottom:4,fontSize:12}}>
                <input type="checkbox" checked={fStat.includes(s)} onChange={()=>toggle(fStat,setFStat,s)} style={{accentColor:"#1a237e"}}/>
                <span style={{color:fStat.includes(s)?"#1a237e":"#444",fontWeight:fStat.includes(s)?700:400}}>{s}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Main grid */}
        <div style={{flex:1,padding:"13px 17px",overflowY:"auto"}}>
          {activeF>0&&<div style={{display:"flex",flexWrap:"wrap",gap:5,marginBottom:10}}>
            {budgetActive&&<span style={{background:"#1a237e",color:"#fff",borderRadius:20,padding:"3px 10px",fontSize:11,fontWeight:700}}>💰 {lakh(bMin)}–{lakh(bMax)}</span>}
            {fLoc.map(l=><span key={l} style={{background:"#e8eaf6",color:"#1a237e",borderRadius:20,padding:"3px 10px",fontSize:11,fontWeight:700}}>📍{l}</span>)}
            {fCfg.map(c=><span key={c} style={{background:"#e8eaf6",color:"#1a237e",borderRadius:20,padding:"3px 10px",fontSize:11,fontWeight:700}}>🏠{c}</span>)}
            {fPoss&&<span style={{background:"#e8eaf6",color:"#1a237e",borderRadius:20,padding:"3px 10px",fontSize:11,fontWeight:700}}>📅By {fPoss}</span>}
            {fStat.map(s=><span key={s} style={{background:"#e8eaf6",color:"#1a237e",borderRadius:20,padding:"3px 10px",fontSize:11,fontWeight:700}}>●{s}</span>)}
          </div>}

          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
            <div style={{fontSize:13,color:"#555"}}><strong style={{color:"#1a237e"}}>{filtered.length}</strong> project{filtered.length!==1?"s":""} match</div>
            <select value={sortBy} onChange={e=>setSortBy(e.target.value)} style={{padding:"6px 10px",border:"1.5px solid #e0e4f0",borderRadius:7,fontSize:12,background:"#fff"}}>
              <option value="possession">Earliest Possession</option>
              <option value="price_asc">Price: Low → High</option>
              <option value="price_desc">Price: High → Low</option>
              <option value="name">Name A–Z</option>
            </select>
          </div>

          {filtered.length===0?(
            <div style={{textAlign:"center",padding:"80px 20px"}}>
              <div style={{fontSize:48,marginBottom:10}}>🏗️</div>
              <div style={{fontSize:16,fontWeight:600,color:"#bbb"}}>No projects match</div>
              <button onClick={clearAll} style={{marginTop:12,padding:"9px 22px",background:"#1a237e",color:"#fff",border:"none",borderRadius:7,cursor:"pointer",fontWeight:700,fontSize:13}}>Reset All</button>
            </div>
          ):(
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(300px,1fr))",gap:12}}>
              {filtered.map(p=>{
                const mCPs = matchCPs(p);
                return (
                  <div key={p.id} style={{background:"#fff",borderRadius:12,overflow:"hidden",boxShadow:"0 2px 12px rgba(0,0,0,0.07)",border:"1px solid #e8eaf0",transition:"transform 0.15s,box-shadow 0.15s"}}
                    onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-2px)";e.currentTarget.style.boxShadow="0 8px 24px rgba(26,35,126,0.12)";}}
                    onMouseLeave={e=>{e.currentTarget.style.transform="";e.currentTarget.style.boxShadow="0 2px 12px rgba(0,0,0,0.07)";}}>
                    {/* pitch strip */}
                    <div style={{background:"linear-gradient(90deg,#e8eaf6,#f3f4f9)",padding:"6px 12px",borderBottom:"1px solid #e0e4f0"}}>
                      <div style={{fontSize:10,color:"#1a237e",fontWeight:700,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>📣 {(p.pitch||"").split("\n")[0]||p.name}</div>
                    </div>
                    {/* header */}
                    <div style={{padding:"10px 12px 8px",borderBottom:"1px solid #f0f2f8"}}>
                      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:6}}>
                        <div>
                          <div style={{fontSize:13,fontWeight:800,color:"#1a237e",lineHeight:1.3}}>{p.name}</div>
                          <div style={{fontSize:11,color:"#888",marginTop:1}}>{p.builder} · {p.area}</div>
                        </div>
                        <Badge status={p.status}/>
                      </div>
                    </div>
                    {/* body */}
                    <div style={{padding:"10px 12px"}}>
                      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"6px 0",marginBottom:8}}>
                        <div><div style={{fontSize:9,fontWeight:700,color:"#aaa",textTransform:"uppercase"}}>Location</div><div style={{fontSize:11,fontWeight:700,color:"#333",marginTop:1}}>{p.location}</div></div>
                        <div><div style={{fontSize:9,fontWeight:700,color:"#aaa",textTransform:"uppercase"}}>Possession</div><div style={{fontSize:11,fontWeight:700,color:p.possessionYear<=2026?"#2e7d32":"#333",marginTop:1}}>{p.possession}</div></div>
                      </div>
                      {/* per-config pricing */}
                      <div style={{marginBottom:9}}>
                        <div style={{fontSize:9,fontWeight:700,color:"#aaa",textTransform:"uppercase",marginBottom:4}}>{(fCfg.length||budgetActive)?"Matching Config Prices":"All Config Prices"}</div>
                        <div style={{display:"flex",flexDirection:"column",gap:3}}>
                          {mCPs.map((cp,i)=>(
                            <div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"center",background:"#f8f9ff",borderRadius:5,padding:"4px 8px"}}>
                              <span style={{fontSize:10,fontWeight:700,color:"#3949ab"}}>{cp.config}</span>
                              <span style={{fontSize:9,color:"#666"}}>{cp.size}</span>
                              <span style={{fontSize:10,fontWeight:800,color:"#1a237e"}}>{cp.priceDisplay}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      {/* actions */}
                      <div style={{display:"flex",gap:5}}>
                        <button onClick={()=>setDetailP(p)} style={{flex:1,padding:"7px 0",background:"#1a237e",color:"#fff",border:"none",borderRadius:7,fontSize:11,fontWeight:700,cursor:"pointer"}}>View Details</button>
                        <button onClick={()=>setEditP(p)} style={{padding:"7px 9px",background:"#f5f5f5",border:"1px solid #e0e0e0",borderRadius:7,fontSize:11,cursor:"pointer"}} title="Edit">✏️</button>
                        <button onClick={()=>copyCard(p)} style={{padding:"7px 9px",background:copied===p.id?"#e8f5e9":"#f5f5f5",border:`1px solid ${copied===p.id?"#a5d6a7":"#e0e0e0"}`,borderRadius:7,fontSize:11,cursor:"pointer",color:copied===p.id?"#2e7d32":"#555"}} title="Copy">{copied===p.id?"✓":"📋"}</button>
                        <button onClick={()=>doDelete(p.id)} style={{padding:"7px 9px",background:"#fff5f5",border:"1px solid #ffcdd2",borderRadius:7,fontSize:11,cursor:"pointer",color:"#e53935"}} title="Delete">🗑️</button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {detailP   && <DetailModal   project={detailP}   onClose={()=>setDetailP(null)}    onEdit={()=>{setEditP(detailP);setDetailP(null);}}/>}
      {editP     && <EditModal     project={editP}     onClose={()=>setEditP(null)}       onSave={doSaveEdit} filterOpts={fopts}/>}
      {showAdd   && <AddModal      onClose={()=>setShowAdd(false)}   onAdd={doAdd}        filterOpts={fopts}/>}
      {showFEdit && <FilterEditorModal filterOpts={fopts} onClose={()=>setShowFEdit(false)} onSave={doSaveFopts}/>}
    </div>
  );
}
import React, { useEffect, useMemo, useState } from "react";
import { ArrowRight, Check, ChevronRight, MapPin, MessageCircle, Phone, Sparkles, Trash2, X, Play, Pause, Calendar, Building2, Home, Briefcase } from "lucide-react";
import { api, key } from "./api";

// Replace with the real WhatsApp number (country code, digits only) before going live.
const WHATSAPP_NUMBER = "923005546630";
const PHONE_OK = (v:string)=> v.replace(/\D/g,"").length>=10;
const todayISO = ()=> { const d=new Date(); d.setMinutes(d.getMinutes()-d.getTimezoneOffset()); return d.toISOString().slice(0,10); };
import receptionUrl from "./assets/4780347622e98f64-image_20261202_191405.webp";
import galleryUrl from "./assets/453f5d1fe426d22c-image_20261202_191402.webp";
import meetingUrl from "./assets/b5a268dbd1eeca20-image_20261202_191403.webp";
import officeUrl from "./assets/b041f984973de12c-image_20261202_191413.webp";
import portraitUrl from "./assets/7a6b923bc199230e-img-u7533898288186403244-1.jpg";

type Property = { id:number; name:string; initials:string; location:string; city:"Lahore"|"Islamabad"; type:"House"|"Plot"|"Commercial"; size:string; price:string; priceLabel:string; status:"Available"|"Hot"|"New"|"Sold"; detail:string; features:string[] };
const PROPERTIES: Property[] = [
  {id:1,name:"10 Marla House",initials:"DH",location:"DHA Phase 9 Town, Lahore",city:"Lahore",type:"House",size:"10 Marla",price:"PKR 4.2 Crore",priceLabel:"4.2 Cr",status:"Available",detail:"A light-filled family residence with a calm front lawn, solid construction and a practical layout for everyday living and hosting.",features:["5 bedrooms","Family lounge","Covered parking","Near park & commercial"]},
  {id:2,name:"1 Kanal Modern Villa",initials:"MV",location:"DHA Phase 6, Lahore",city:"Lahore",type:"House",size:"1 Kanal",price:"PKR 9.5 Crore",priceLabel:"9.5 Cr",status:"Hot",detail:"A contemporary villa with generous volumes, refined finishes and outdoor space designed for long, unhurried evenings.",features:["6 bedrooms","Home theatre","Swimming pool","Smart home fittings"]},
  {id:3,name:"5 Marla Plot",initials:"BT",location:"Bahria Town, Lahore",city:"Lahore",type:"Plot",size:"5 Marla",price:"PKR 85 Lakh",priceLabel:"85 Lakh",status:"Available",detail:"A well-positioned residential plot in a maintained sector â€” a clear starting point for a future home or a long-term holding.",features:["Corner advantage","Ready possession","Developed sector","Clear documentation"]},
  {id:4,name:"10 Marla Commercial Plaza Floor",initials:"CP",location:"Gulberg III, Lahore",city:"Lahore",type:"Commercial",size:"10 Marla",price:"PKR 6.8 Crore",priceLabel:"6.8 Cr",status:"New",detail:"A prominent commercial floor on a high-visibility corridor, suited to offices, showrooms and service-led businesses.",features:["Main boulevard front","Lift access","High footfall","Flexible fit-out"]},
  {id:5,name:"8 Marla House",initials:"BE",location:"Bahria Enclave, Islamabad",city:"Islamabad",type:"House",size:"8 Marla",price:"PKR 3.9 Crore",priceLabel:"3.9 Cr",status:"Available",detail:"A composed hillside-facing home with quiet rooms, practical storage and easy access to the enclaveâ€™s daily amenities.",features:["4 bedrooms","Drawing + dining","Powder room","Near school & market"]},
  {id:6,name:"1 Kanal Plot",initials:"DP",location:"DHA Phase 2, Islamabad",city:"Islamabad",type:"Plot",size:"1 Kanal",price:"PKR 5.6 Crore",priceLabel:"5.6 Cr",status:"Hot",detail:"A substantial residential plot in an established phase, offering room to design a home around light, privacy and landscape.",features:["Level land","Wide road","Established phase","Development complete"]},
];
const INVEST = [
  {city:"Lahore", cat:"Plots", title:"DHA & Bahria Residential Plots", entry:"From PKR 85 Lakh", ideal:"First-time land buyers", note:"Established sectors with clear development status."},
  {city:"Lahore", cat:"Commercial", title:"Gulberg Commercial Floors", entry:"From PKR 6.8 Crore", ideal:"Business owners & landlords", note:"High-visibility corridors with strong tenant demand."},
  {city:"Lahore", cat:"Residential", title:"Modern Family Homes", entry:"From PKR 3.9 Crore", ideal:"Families moving soon", note:"Ready homes with possession-ready documentation."},
  {city:"Islamabad", cat:"Development Projects", title:"Planned Enclave Holdings", entry:"From PKR 1.2 Crore", ideal:"Patient investors", note:"Phased development with office-verified milestones."},
  {city:"Islamabad", cat:"Plots", title:"DHA Islamabad Kanal Plots", entry:"From PKR 5.6 Crore", ideal:"Long-term portfolio builders", note:"Established phase, level land and wide access."},
  {city:"Islamabad", cat:"Residential", title:"Bahria Enclave Family Homes", entry:"From PKR 3.9 Crore", ideal:"Families seeking calm living", note:"Hillside-facing homes near schools and daily amenities."},
];
type RoomId = "reception"|"gallery"|"consultation"|"investment"|"meeting"|"office"|"lounge";
type Hotspot = { x:number; y:number; label:string; target:RoomId; openPanel?:boolean };
type Room = { id:RoomId; label:string; short:string; photo:string; alt:string; tint:string; caption:string; sub:string; hotspots:Hotspot[] };
const ROOMS: Room[] = [
  {id:"reception", label:"Reception / Lobby", short:"Reception", photo:receptionUrl, alt:"Photorealistic reception lobby with MQ reception desk", tint:"linear-gradient(180deg, rgba(7,31,24,.08), rgba(7,31,24,.18) 62%, rgba(7,31,24,.38))", caption:"The MQ reception desk", sub:"A calm welcome, in person and in detail.", hotspots:[{x:50,y:68,label:"Talk to Reception",target:"reception",openPanel:true},{x:79,y:52,label:"Client Lounge",target:"lounge"},{x:22,y:48,label:"Property Gallery",target:"gallery"}]},
  {id:"gallery", label:"Property Gallery", short:"Gallery", photo:galleryUrl, alt:"Photorealistic property gallery wall with illuminated display screens", tint:"linear-gradient(180deg, rgba(13,59,46,.10), rgba(13,59,46,.12) 60%, rgba(7,31,24,.38))", caption:"The illuminated gallery wall", sub:"Six featured properties, presented clearly.", hotspots:[{x:50,y:44,label:"Explore Properties",target:"gallery",openPanel:true},{x:18,y:70,label:"Consultation",target:"consultation"},{x:82,y:70,label:"Investment Room",target:"investment"}]},
  {id:"consultation", label:"Consultation Area", short:"Consultation", photo:receptionUrl, alt:"Photorealistic consultation area in the reception lounge", tint:"linear-gradient(180deg, rgba(198,161,91,.12), rgba(13,59,46,.18) 60%, rgba(7,31,24,.42))", caption:"Consultation, at your pace", sub:"City, budget and timeline â€” shaped into a shortlist.", hotspots:[{x:50,y:66,label:"Start Consultation",target:"consultation",openPanel:true},{x:80,y:50,label:"Investment Room",target:"investment"}]},
  {id:"investment", label:"Investment Room", short:"Investment", photo:galleryUrl, alt:"Photorealistic investment room with gallery display wall", tint:"linear-gradient(180deg, rgba(13,59,46,.28), rgba(13,59,46,.22) 60%, rgba(7,31,24,.45))", caption:"Verified investment screens", sub:"Prices confirmed by the office, not estimates.", hotspots:[{x:50,y:44,label:"View Opportunities",target:"investment",openPanel:true},{x:20,y:72,label:"Book a Meeting",target:"meeting"}]},
  {id:"meeting", label:"Meeting Room", short:"Meeting", photo:meetingUrl, alt:"Photorealistic meeting room with Lahore city view", tint:"linear-gradient(180deg, rgba(7,31,24,.05), rgba(7,31,24,.10) 60%, rgba(7,31,24,.34))", caption:"The meeting table, Lahore beyond", sub:"Private, unhurried, and documented.", hotspots:[{x:50,y:68,label:"Book This Room",target:"meeting",openPanel:true},{x:82,y:34,label:"Mahwish Office",target:"office"}]},
  {id:"office", label:"Mahwish Office", short:"Mahwish Office", photo:officeUrl, alt:"Photorealistic private office of Mahwish Qudratullah", tint:"linear-gradient(180deg, rgba(7,31,24,.06), rgba(7,31,24,.12) 60%, rgba(7,31,24,.36))", caption:"Mahwishâ€™s private office", sub:"One consultant, one clear conversation.", hotspots:[{x:52,y:64,label:"Meet Mahwish",target:"office",openPanel:true},{x:20,y:70,label:"Meeting Room",target:"meeting"}]},
  {id:"lounge", label:"Client Lounge", short:"Lounge", photo:receptionUrl, alt:"Photorealistic client lounge seating area", tint:"linear-gradient(180deg, rgba(231,207,154,.14), rgba(13,59,46,.16) 60%, rgba(7,31,24,.42))", caption:"The client lounge", sub:"Your journey, kept in one place.", hotspots:[{x:50,y:68,label:"My Journey",target:"lounge",openPanel:true},{x:78,y:52,label:"Reception",target:"reception"}]},
];
const roomById = (id:RoomId)=> ROOMS.find(r=>r.id===id)!;

const croreOf = (p:Property)=> { const n=parseFloat(p.priceLabel); return /lakh/i.test(p.priceLabel) ? n/100 : n; };
const TOUR_ORDER: RoomId[] = ["reception","gallery","consultation","investment","meeting","office","lounge"];

export default function App(){
  const [room, setRoom] = useState<RoomId>("reception");
  const [panelOpen, setPanelOpen] = useState(false);
  const [intro, setIntro] = useState(true);
  const [selected, setSelected] = useState<Property|null>(null);
  const [cityFilter, setCityFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [budgetFilter, setBudgetFilter] = useState("All");
  const [consultMode, setConsultMode] = useState<"Buy"|"Rent"|"Investment"|"Sell">("Buy");
  const [step, setStep] = useState(1);
  const [answers, setAnswers] = useState({purpose:"Buy", city:"Lahore", budget:"1â€“2 Crore", timeline:"1â€“3 months"});
  const [contact, setContact] = useState({name:"", phone:"", whatsapp:true, property:""});
  const [consultDone, setConsultDone] = useState(false);
  const [enquiries, setEnquiries] = useState<any[]>([]);
  const [shortlist, setShortlist] = useState<any[]>([]);
  const [meetings, setMeetings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [chat, setChat] = useState<{who:string; text:string}[]>([{who:"Receptionist", text:"Welcome to Mahwish Qudratullah Real Estate. How may I assist you today? I can guide you to the Gallery, Consultation Area, Investment Room or a private meeting."}]);
  const [chatInput, setChatInput] = useState("");
  const [meetingForm, setMeetingForm] = useState({type:"Property Consultation", date:"", time:"10:00", name:"", phone:""});
  const [meetingDone, setMeetingDone] = useState(false);
  const [investTab, setInvestTab] = useState("All");
  const [autoTour, setAutoTour] = useState(false);
  const [tourIndex, setTourIndex] = useState(0);
  const [parallax, setParallax] = useState({x:0,y:0});
  const [photoNote, setPhotoNote] = useState("");

  async function reloadRecords(){
    const [e,s,m] = await Promise.all([ api("records.list",{collection:"mq_enquiries"}), api("records.list",{collection:"mq_shortlist"}), api("records.list",{collection:"mq_meetings"}) ]);
    setEnquiries(e.records||[]); setShortlist(s.records||[]); setMeetings(m.records||[]);
  }
  useEffect(()=>{ reloadRecords().then(()=>setLoading(false)).catch(()=>{ setApiError("Saved records are temporarily unavailable in this preview. Your selections will still work in this session."); setLoading(false); }); },[]);

  function goTo(id:RoomId, openPanel=true){
    setAutoTour(false); setRoom(id); setNotice(""); setIntro(false); setPanelOpen(openPanel);
    setPhotoNote(`${roomById(id).label} â€” photographed room`);
  }
  function enterOffice(){ setAutoTour(false); setIntro(false); setRoom("reception"); setPanelOpen(false); setPhotoNote("Reception â€” photographed room"); }
  function startAutoTour(){
    setIntro(false); setPanelOpen(false); setAutoTour(true); setTourIndex(0);
    setRoom("reception"); setPhotoNote("Auto Tour â€” Reception");
  }
  function stopAutoTour(){ setAutoTour(false); setNotice("Auto Tour paused â€” explore freely."); }
  useEffect(()=>{
    if(!autoTour) return;
    const t = setTimeout(()=>{
      const nextIdx = tourIndex+1;
      if(nextIdx>=TOUR_ORDER.length){ setAutoTour(false); setRoom("reception"); setTourIndex(0); setPhotoNote("Reception â€” photographed room"); setNotice("Auto Tour complete â€” welcome back to Reception."); return; }
      const next = TOUR_ORDER[nextIdx];
      setTourIndex(nextIdx); setRoom(next); setPanelOpen(false);
      setPhotoNote(`Auto Tour â€” ${roomById(next).label}`);
    }, 4200);
    return ()=>clearTimeout(t);
  },[autoTour, tourIndex]);

  // Escape closes the details modal first, then the panel
  useEffect(()=>{
    const onKey=(e:KeyboardEvent)=>{ if(e.key!=="Escape") return; if(selected) setSelected(null); else if(panelOpen) setPanelOpen(false); };
    window.addEventListener("keydown",onKey); return ()=>window.removeEventListener("keydown",onKey);
  },[selected,panelOpen]);
  // auto-dismiss notices
  useEffect(()=>{ if(!notice) return; const t=setTimeout(()=>setNotice(""),6000); return ()=>clearTimeout(t); },[notice]);

  const filtered = useMemo(()=> PROPERTIES.filter(p=>{
    if(cityFilter!=="All" && p.city!==cityFilter) return false;
    if(typeFilter!=="All" && p.type!==typeFilter) return false;
    const c=croreOf(p);
    if(budgetFilter==="Under 1 Cr") return c<1;
    if(budgetFilter==="1â€“5 Cr") return c>=1 && c<5;
    if(budgetFilter==="5 Cr+") return c>=5;
    return true;
  }),[cityFilter,typeFilter,budgetFilter]);

  async function addShortlist(p:Property){
    if(shortlist.some((x:any)=>x.value.propertyId===p.id)){ setNotice(`${p.name} is already in your shortlist.`); return; }
    setBusy(true);
    try{ await api("records.create",{collection:"mq_shortlist", value:{propertyId:p.id, name:p.name, location:p.location, price:p.price, size:p.size, type:p.type}, idempotency_key:key()}); await reloadRecords(); setNotice(`${p.name} added to your shortlist.`); }
    catch(e:any){ setNotice(`Could not save shortlist: ${e.message}`); }
    setBusy(false);
  }
  async function removeShortlist(id:string){ try{ await api("records.delete",{collection:"mq_shortlist", id}); await reloadRecords(); setNotice("Removed from shortlist."); }catch(e:any){ setNotice(e.message); } }
  function enquire(p:Property){ setConsultMode("Buy"); setAnswers(a=>({...a,purpose:"Buy"})); setContact(c=>({...c,property:p.name})); setConsultDone(false); setStep(5); goTo("consultation", true); }
  async function submitConsultation(e:React.FormEvent){
    e.preventDefault(); if(!contact.name.trim() || !contact.phone.trim()){ setNotice("Please add your name and phone so the office can reach you."); return; }
    if(!PHONE_OK(contact.phone)){ setNotice("That phone number looks incomplete â€” e.g. 0300 1234567."); return; }
    setBusy(true); let error:string|null=null;
    try{ await api("records.create",{collection:"mq_enquiries", value:{...answers, purpose: consultMode, ...contact, name:contact.name.trim(), createdLabel:new Date().toLocaleDateString()}, idempotency_key:key()}); await reloadRecords(); }
    catch(err:any){ error=err.message; }
    setBusy(false);
    if(error) setNotice(`Could not save enquiry: ${error}`); else { setConsultDone(true); setNotice("Enquiry saved. Mahwish's office will contact you."); }
  }
  async function scheduleMeeting(e:React.FormEvent){
    e.preventDefault(); if(!meetingForm.date || !meetingForm.name.trim() || !meetingForm.phone.trim()){ setNotice("Please choose a date and add your name and phone."); return; }
    if(meetingForm.date<todayISO()){ setNotice("Please choose today or a future date."); return; }
    if(!PHONE_OK(meetingForm.phone)){ setNotice("That phone number looks incomplete â€” e.g. 0300 1234567."); return; }
    setBusy(true);
    try{ await api("records.create",{collection:"mq_meetings", value:{...meetingForm, status:"Requested"}, idempotency_key:key()}); await reloadRecords(); setMeetingDone(true); setNotice("Meeting request sent. The office will confirm by phone or WhatsApp."); }
    catch(err:any){ setNotice(`Could not save meeting: ${err.message}`); }
    setBusy(false);
  }
  function sendChat(e:React.FormEvent){
    e.preventDefault(); const text=chatInput.trim(); if(!text) return; const lower=text.toLowerCase();
    let reply="I can take you to the right room. The Property Gallery has our featured wall, or the Consultation Area can shape your search by city, budget and timeline."; let target:RoomId|null=null;
    if(lower.includes("sell")){ reply="For selling, open the Consultation Area and choose Sell My Property. We will ask about your property, timeline and preferred way to be contacted."; target="consultation"; setConsultMode("Sell"); }
    else if(lower.includes("invest")){ reply="The Investment Room focuses on verified plots, commercial, residential and development opportunities in Lahore and Islamabad."; target="investment"; }
    else if(lower.includes("meet")||lower.includes("book")||lower.includes("appointment")){ reply="The Meeting Room is ready. Choose a date and time, and your request will be saved for Mahwish's office."; target="meeting"; }
    else if(lower.includes("mahwish")||lower.includes("talk")){ reply="Mahwish's Office shares her services, areas and booking options. You can book a private meeting from there too."; target="office"; }
    else if(lower.includes("property")||lower.includes("buy")||lower.includes("rent")){ reply="The Property Gallery is the best next step. Open a card for details, then use Enquire to start your consultation."; target="gallery"; }
    setChat(c=>[...c,{who:"You",text},{who:"Receptionist",text:reply}]); setChatInput("");
    if(target) setTimeout(()=>{ goTo(target!, true); },650);
  }
  function whatsappLink(){ const msg = encodeURIComponent(`Hello Mahwish, I visited your Virtual Real Estate Office. I am interested in ${contact.property || "a property consultation"} in ${answers.city}.`); return `https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`; }
  const journey = [
    {label:"My Enquiries", count:enquiries.length, detail:"Saved consultation requests"},
    {label:"Shortlisted Properties", count:shortlist.length, detail:"Properties you are considering"},
    {label:"Property Visits", count:Math.max(0,meetings.filter((m:any)=>m.value.type?.includes("Visit")).length), detail:"Visits arranged through the office"},
    {label:"Offers / Discussions", count:0, detail:"Next after a visit"},
    {label:"Completed Deal", count:0, detail:"Your office will guide the final steps"},
  ];
  const current = roomById(room);
  const onMouse = (e:React.MouseEvent)=>{ const r=e.currentTarget.getBoundingClientRect(); setParallax({x:((e.clientX-r.left)/r.width-0.5)*10, y:((e.clientY-r.top)/r.height-0.5)*6}); };

  return (
    <div style={{boxSizing:"border-box", height:"100dvh", background:"#0d3b2e"}} className="overflow-x-clip relative text-[var(--ink)]" onMouseMove={onMouse}>
      {/* PHOTOREALISTIC BACKGROUND */}
      <div className="absolute inset-0 overflow-hidden bg-[#0d3b2e]" aria-label={`Photograph of ${current.label}`}>
        <div className="absolute -inset-[3%] transition-transform duration-300 ease-out" style={{transform:`translate(${parallax.x}px, ${parallax.y}px)`}}>
          <div key={current.id} className="photo-crossfade absolute inset-0">
            <div className="kenburns absolute inset-0 will-change-transform">
              <img src={current.photo} alt={current.alt} className="h-full w-full object-cover" />
            </div>
          </div>
        </div>
        <div className="absolute inset-0" style={{background: current.tint}} />
        <div className="absolute inset-0 luxury-vignette" />
      </div>

      {/* HOTSPOTS */}
      {!intro && !panelOpen && (
        <div className="absolute inset-0 z-20 pointer-events-none">
          {current.hotspots.map((h,i)=>(
            <button key={i} onClick={()=>goTo(h.target, h.openPanel ?? true)} className="hotspot pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2" style={{left:`${h.x}%`, top:`${h.y}%`}} aria-label={`${h.label} â€” open ${roomById(h.target).label}`}>
              <span className="hotspot-ring" />
              <span className="hotspot-pill"><Sparkles size={13} /> {h.label}</span>
            </button>
          ))}
        </div>
      )}

      {/* TOP BAR */}
      <header className="absolute top-0 inset-x-0 z-40 pt-[env(safe-area-inset-top)]">
        <div className="mx-2 sm:mx-4 mt-2 rounded-2xl bg-[#0d3b2e]/92 text-white backdrop-blur border border-[#e7cf9a]/50 shadow-[0_16px_40px_rgba(0,0,0,0.35)] px-3 sm:px-4 py-2.5 flex items-center gap-3">
          <button onClick={()=>{setIntro(true); setPanelOpen(false)}} className="flex items-center gap-2.5 text-left shrink-0" aria-label="Go to welcome"><span className="w-10 h-10 rounded-full bg-gradient-to-br from-[#e7cf9a] to-[#b48a38] text-[#0d3b2e] grid place-items-center font-serif-d font-bold shadow-lg border border-white/40">MQ</span><span className="leading-tight hidden xs:block sm:block"><span className="block font-serif-d font-bold text-[15px] tracking-wide">Mahwish Qudratullah</span><span className="block text-[9px] tracking-[.18em] text-[#e7cf9a] font-bold">LUXURY REAL ESTATE â€¢ PHOTOGRAPHED OFFICE</span></span></button>
          <div className="hidden md:flex items-center gap-2 ml-2 bg-white/10 rounded-full px-3 py-1.5 text-xs font-bold"><span className="w-2 h-2 rounded-full bg-[#e7cf9a] animate-pulse"/> You are in: <span className="text-[#e7cf9a]">{current.label}</span><span className="opacity-70 font-normal hidden lg:inline">â€” {current.sub}</span></div>
          <div className="ml-auto flex items-center gap-2">
            {autoTour ? <button className="inline-flex items-center gap-1.5 bg-[#e7cf9a] text-[#1d1403] rounded-full px-3.5 py-2 text-xs font-extrabold" onClick={stopAutoTour}><Pause size={14}/> Pause Tour</button> : <button className="hidden sm:inline-flex items-center gap-1.5 bg-[#e7cf9a] text-[#1d1403] rounded-full px-3.5 py-2 text-xs font-extrabold" onClick={startAutoTour}><Play size={14}/> Auto Tour</button>}
            <button className="hidden sm:inline-flex bg-white/10 border border-white/25 rounded-full px-3 py-2 text-xs font-bold" onClick={()=>goTo("meeting", true)}>Book a Visit</button>
            <button className="bg-white/10 border border-white/25 rounded-full px-3 py-2 text-xs font-bold" onClick={()=>setPanelOpen(!panelOpen)}>{panelOpen?"Close Panel":"Open Panel"} <ChevronRight size={14} className="inline"/></button>
          </div>
        </div>
        {notice && <div className="mx-2 sm:mx-4 mt-2 bg-[#fff7df] text-[#1d1403] border border-[#e7cf9a] rounded-2xl px-4 py-2.5 text-sm font-semibold flex justify-between gap-3 shadow"><span className="[overflow-wrap:anywhere]">{notice}</span><button onClick={()=>setNotice("")} aria-label="Dismiss notice"><X size={17}/></button></div>}
        {apiError && <div className="mx-2 sm:mx-4 mt-2 text-[11px] bg-[#fff7df] text-[#7a5a17] border border-[#e7cf9a] rounded-xl px-3 py-2">{apiError}</div>}
      </header>

      {/* ROOM CAPTION â€” visible when panel is closed */}
      {!intro && !panelOpen && (
        <div className="absolute z-20 left-3 sm:left-5 bottom-[96px] sm:bottom-[102px] max-w-[min(520px,88vw)] pointer-events-none">
          <p className="text-[10px] tracking-[.28em] font-extrabold text-[#e7cf9a] drop-shadow">PHOTOGRAPHED ROOM â€¢ {current.label.toUpperCase()}</p>
          <h2 className="font-serif-d text-white text-[clamp(1.8rem,4.5vw,3.2rem)] leading-[.95] drop-shadow-lg mt-1">{current.caption}</h2>
          <p className="text-white/85 text-sm mt-2 drop-shadow">{current.sub} {photoNote && <span className="text-white/70">â€¢ {photoNote}</span>}</p>
          <button onClick={()=>setPanelOpen(true)} className="pointer-events-auto btn-gold mt-4 !py-3">Open {current.short} Panel <ArrowRight className="inline ml-1" size={16}/></button>
        </div>
      )}

      {/* INTRO */}
      {intro && (
        <div className="absolute inset-0 z-30 flex items-end sm:items-center justify-center pointer-events-none">
          <div className="pointer-events-auto w-full sm:max-w-[680px] m-3 sm:m-6 rounded-[28px] bg-[#071f18]/82 text-white backdrop-blur-md border border-[#e7cf9a]/50 p-6 sm:p-8 shadow-[0_30px_80px_rgba(0,0,0,0.55)] luxury-fade">
            <div className="flex items-center gap-3"><span className="w-12 h-12 rounded-full bg-gradient-to-br from-[#e7cf9a] to-[#b48a38] text-[#0d3b2e] grid place-items-center font-serif-d font-bold text-lg shadow-lg">MQ</span><p className="text-[11px] tracking-[.28em] text-[#e7cf9a] font-bold leading-tight">PRIVATE VIRTUAL OFFICE<br/>LAHORE â€¢ ISLAMABAD</p></div>
            <p className="text-[11px] tracking-[.3em] text-white/70 font-bold mt-5">WELCOME TO MQ</p>
            <h1 className="font-serif-d text-[clamp(2.1rem,6vw,3.6rem)] leading-[.95] mt-1">Welcome to <em className="text-[#e7cf9a]">MQ</em></h1>
            <p className="font-serif-d italic text-[#e7cf9a]/90 text-lg mt-1">Mahwish Qudratullah â€¢ Real Estate Consultant</p>
            <p className="text-white/85 mt-3 text-sm sm:text-[15px] leading-relaxed">Step into real photographed rooms â€” not illustrations. The reception desk, the gallery wall, the meeting room over Lahore, and Mahwishâ€™s own office. Move through them at your own pace.</p>
            <button onClick={()=>goTo("office", true)} className="mt-4 flex w-full items-center gap-3 rounded-2xl border border-[#e7cf9a]/50 bg-white/10 p-3 text-left hover:bg-white/15" aria-label="Meet Your Consultant â€” open Mahwish's office">
              <img src={portraitUrl} alt="Mahwish Qudratullah" className="h-14 w-14 shrink-0 rounded-full border-2 border-[#e7cf9a] object-cover" />
              <span className="min-w-0"><span className="block text-[10px] font-extrabold tracking-[.22em] text-[#e7cf9a]">MEET YOUR CONSULTANT</span><span className="block font-serif-d text-lg leading-tight">Mahwish Qudratullah</span><span className="block text-xs text-white/75">Real Estate Consultant â€¢ 4+ Years Experience â€¢ Lahore + Islamabad</span></span>
              <ArrowRight size={18} className="ml-auto shrink-0 text-[#e7cf9a]" />
            </button>
            <div className="flex flex-wrap gap-2.5 mt-5"><button className="btn-gold !px-6" onClick={enterOffice}>Enter Office <ArrowRight className="inline ml-1" size={18}/></button><button className="rounded-full border border-[#e7cf9a]/60 px-5 py-3 text-sm font-bold bg-white/10 hover:bg-white/20" onClick={startAutoTour}><Play className="inline mr-1" size={15}/> Start Auto Tour</button><button className="rounded-full border border-white/40 px-4 py-3 text-sm font-bold bg-white/5" onClick={()=>goTo("gallery", true)}>Skip to Gallery</button></div>
            <p className="text-[11px] text-white/60 mt-4">Move your cursor for a gentle parallax â€¢ Tap a gold hotspot to open a room</p>
            <div className="gold-line mt-4" />
            <div className="flex flex-wrap gap-4 mt-3 text-[11px] text-white/70 font-semibold"><span>6 Featured Properties</span><span>Verified Investment</span><span>Private Meetings</span></div>
          </div>
        </div>
      )}

      {/* BOTTOM NAVIGATOR */}
      <nav className="absolute bottom-0 inset-x-0 z-40 bg-[#fffdf7]/96 backdrop-blur border-t border-[var(--line)] shadow-[0_-10px_30px_rgba(0,0,0,0.12)]" aria-label="Room navigator" style={{paddingBottom:"env(safe-area-inset-bottom)"}}>
        <div className="flex items-center gap-1.5 overflow-x-auto px-2 py-2.5 no-scrollbar">
          <span className="hidden md:inline-flex shrink-0 items-center gap-1.5 text-[10px] font-extrabold tracking-[.18em] text-[#8f6b2e] px-2"><Sparkles size={12}/> PHOTOGRAPHED ROOMS</span>
          {ROOMS.map(z=>(
            <button key={z.id} onClick={()=>{setAutoTour(false); goTo(z.id, true)}} className={`shrink-0 rounded-full px-4 py-2.5 text-xs font-bold whitespace-nowrap transition ${room===z.id?"bg-[var(--emerald)] text-white shadow-lg scale-[1.02]":"bg-[#f7f1e5] border border-[var(--line)] hover:border-[#c6a15b]"}`}>{z.short}</button>
          ))}
          <button onClick={()=>setPanelOpen(true)} className="shrink-0 rounded-full px-4 py-2.5 text-xs font-extrabold bg-gradient-to-br from-[#e7cf9a] to-[#c6a15b] text-[#1d1403] whitespace-nowrap shadow">Open {current.short} Panel <ArrowRight className="inline" size={13}/></button>
          <button onClick={autoTour?stopAutoTour:startAutoTour} className="shrink-0 rounded-full px-3.5 py-2.5 text-xs font-extrabold bg-[#0d3b2e] text-white whitespace-nowrap">{autoTour?"Pause Tour":"Auto Tour"}</button>
        </div>
      </nav>

      {/* SIDE PANEL / BOTTOM SHEET */}
      {panelOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto pt-[max(1rem,env(safe-area-inset-top))] pb-4 px-0 pointer-events-none" role="dialog" aria-modal="true" aria-label={`${current.label} panel`}>
          <div className="min-h-full flex items-end sm:items-stretch sm:justify-end">
            <div className="pointer-events-auto w-full sm:w-[560px] sm:max-w-[94vw] bg-[rgba(255,253,247,0.98)] backdrop-blur sm:rounded-l-[28px] rounded-t-[28px] border border-[#e7cf9a]/60 shadow-[0_30px_80px_rgba(0,0,0,0.35)] overflow-hidden flex flex-col max-h-[88dvh] sm:max-h-none sm:h-full luxury-panel">
              <div className="bg-gradient-to-br from-[#0d3b2e] to-[#123f32] text-white px-5 py-4 flex items-start justify-between gap-3 shrink-0 border-b border-[#e7cf9a]/40">
                <div><p className="text-[10px] tracking-[.22em] text-[#e7cf9a] font-bold">PHOTOGRAPHED ROOM â€¢ {current.label.toUpperCase()}</p><h2 className="font-serif-d text-[26px] leading-tight mt-0.5">{current.label}</h2><p className="text-xs text-white/75">{current.caption} â€” {current.sub}</p></div>
                <div className="flex gap-2 shrink-0"><button className="text-xs font-bold bg-white/15 rounded-full px-3 py-2" onClick={()=>{setPanelOpen(false)}}>View photo</button><button className="bg-white rounded-full p-2 text-[#0d3b2e]" onClick={()=>setPanelOpen(false)} aria-label="Close panel"><X size={17}/></button></div>
              </div>
              <div className="overflow-y-auto p-4 sm:p-5 pb-8">
                {room==="reception" && <div>
                  <div className="flex gap-3"><img src={portraitUrl} alt="Mahwish Qudratullah" className="h-14 w-14 shrink-0 rounded-full border-2 border-[#c6a15b] object-cover shadow-md" /><div><p className="text-xs font-bold tracking-widest text-[#8f6b2e]">RECEPTIONIST</p><h3 className="font-serif-d text-xl leading-tight">Welcome, valued guest.</h3><p className="text-sm text-[var(--muted)]">Welcome to Mahwish Qudratullah Real Estate. How may I assist you today?</p></div></div>
                  <div className="grid sm:grid-cols-2 gap-2.5 mt-4">
                    <button className="option" onClick={()=>goTo("gallery", true)}><span className="flex items-center gap-2"><Home size={16}/> Find a Property</span><span className="block text-xs font-normal text-[var(--muted)]">Featured gallery &amp; search</span></button>
                    <button className="option" onClick={()=>{setConsultMode("Sell"); goTo("consultation", true);}}><span className="flex items-center gap-2"><Building2 size={16}/> Sell My Property</span><span className="block text-xs font-normal text-[var(--muted)]">Guided seller consultation</span></button>
                    <button className="option" onClick={()=>goTo("investment", true)}><span className="flex items-center gap-2"><Briefcase size={16}/> Investment Consultation</span><span className="block text-xs font-normal text-[var(--muted)]">Verified opportunities</span></button>
                    <button className="option" onClick={()=>goTo("meeting", true)}><span className="flex items-center gap-2"><Calendar size={16}/> Book an Appointment</span><span className="block text-xs font-normal text-[var(--muted)]">Private meeting room</span></button>
                    <button className="option !bg-[var(--emerald)] !text-white sm:col-span-2" onClick={()=>goTo("office", true)}><span className="flex items-center gap-2"><MessageCircle size={16}/> Talk to Mahwish</span><span className="block text-xs font-normal opacity-80">Meet your consultant</span></button>
                  </div>
                  <form onSubmit={sendChat} className="mt-5 border-t pt-4"><label className="text-sm font-bold" htmlFor="chat">Ask the receptionist</label><div className="flex gap-2 mt-2"><input id="chat" className="input" value={chatInput} onChange={e=>setChatInput(e.target.value)} placeholder="Try: I want to invest in Lahore"/><button className="btn-dark shrink-0 !px-4 !py-2.5" disabled={busy}>Send</button></div><div className="mt-3 space-y-2.5 max-h-[220px] overflow-y-auto pr-1">{chat.map((m,i)=><div key={i} className={`max-w-[88%] rounded-2xl px-3 py-2 text-sm ${m.who==="You"?"ml-auto bg-[#e9dfc5]":"bg-[#f2ead8]"}`}><b className="text-xs">{m.who}</b><p className="[overflow-wrap:anywhere]">{m.text}</p></div>)}</div></form>
                </div>}

                {room==="gallery" && <div>
                  <div className="rounded-2xl overflow-hidden border border-[var(--line)]"><img src={galleryUrl} alt="Property gallery wall close-up" className="h-36 w-full object-cover" /><p className="text-[11px] text-[var(--muted)] px-3 py-2 bg-white">The gallery wall, photographed in the office.</p></div>
                  <div className="flex flex-wrap gap-2 mt-3"><Filter label="City" value={cityFilter} set={setCityFilter} options={["All","Lahore","Islamabad"]}/><Filter label="Type" value={typeFilter} set={setTypeFilter} options={["All","House","Plot","Commercial"]}/><Filter label="Budget" value={budgetFilter} set={setBudgetFilter} options={["All","Under 1 Cr","1â€“5 Cr","5 Cr+"]}/></div>
                  <p className="text-sm font-bold mt-3">{filtered.length} of 6 properties</p>
                  <div className="space-y-4 mt-3">{filtered.map(p=><article key={p.id} className="card overflow-hidden"><div className="p-4 flex flex-col gap-2 text-[var(--ink)] bg-[#f7f1e5]"><div className="flex justify-between"><span className="bg-white border border-[var(--line)] px-2.5 py-1 rounded-full text-[11px] font-bold">{p.type} â€¢ {p.size}</span><span className="bg-[#e7cf9a] text-[#1d1403] px-2.5 py-1 rounded-full text-[11px] font-extrabold">{p.status}</span></div><p className="font-serif-d text-[26px] leading-none">{p.initials}</p><p className="text-[11px] tracking-[.2em] text-[var(--muted)]">{p.city.toUpperCase()} â€¢ {p.location}</p></div><div className="p-4"><h3 className="font-serif-d text-xl">{p.name}</h3><p className="text-sm text-[var(--muted)] flex gap-1 mt-0.5"><MapPin size={15}/> {p.location}</p><p className="font-serif-d text-xl mt-2">{p.price}</p><div className="flex flex-wrap gap-2 mt-3"><button className="btn-ghost !py-2 !px-3 text-sm" onClick={()=>setSelected(p)}>View Details</button><button className="btn-dark !py-2 !px-3 text-sm" onClick={()=>enquire(p)}>Enquire</button><button className="text-sm font-bold text-[var(--emerald)]" onClick={()=>addShortlist(p)} disabled={busy}>{shortlist.some((x:any)=>x.value.propertyId===p.id)?"âœ“ Shortlisted":"+ Shortlist"}</button></div></div></article>)}</div>
                  {filtered.length===0 && <div className="card p-5 text-center mt-4"><p className="font-serif-d text-xl">No properties match this filter.</p><button className="btn-gold mt-3" onClick={()=>{setCityFilter("All");setTypeFilter("All");setBudgetFilter("All")}}>Clear filters</button></div>}
                </div>}

                {room==="consultation" && <div>
                  <div className="flex gap-2"><button className={`chip ${consultMode!=="Sell"?"!bg-[var(--emerald)] !text-white":""}`} onClick={()=>{setConsultMode("Buy"); setAnswers(a=>({...a,purpose:"Buy"}));}}>Find a Property</button><button className={`chip ${consultMode==="Sell"?"!bg-[var(--emerald)] !text-white":""}`} onClick={()=>{setConsultMode("Sell"); setAnswers(a=>({...a,purpose:"Sell"}));}}>Sell My Property</button></div>
                  {!consultDone ? <div className="mt-4"><div className="flex justify-between text-sm font-bold"><span>Step {step} of 5</span><span>{step===5?"Your details":"Almost there"}</span></div><div className="h-2 bg-[#eee5cb] rounded-full mt-2 overflow-hidden"><div className="h-full bg-[var(--gold)] transition-all" style={{width:`${step*20}%`}}/></div>
                    {step===1 && <StepWrap title="What are you looking for?" desc="Choose the path that fits today."><Options options={["Buy","Rent","Investment","Sell"]} value={consultMode} onPick={v=>{setConsultMode(v as any); setAnswers(a=>({...a,purpose:v}))}}/></StepWrap>}
                    {step===2 && <StepWrap title="Which city?" desc="Where should the office focus?"><Options options={["Lahore","Islamabad","Either"]} value={answers.city} onPick={v=>setAnswers(a=>({...a,city:v}))}/></StepWrap>}
                    {step===3 && <StepWrap title="Budget?" desc="A range helps the office shortlist with care."><Options options={["Under 1 Crore","1â€“2 Crore","2â€“5 Crore","5 Crore+","Not sure"]} value={answers.budget} onPick={v=>setAnswers(a=>({...a,budget:v}))}/></StepWrap>}
                    {step===4 && <StepWrap title="When are you planning to move / invest?" desc="Your timeline shapes availability and visit planning."><Options options={["Immediately","1 month","1â€“3 months","3â€“6 months","Just exploring"]} value={answers.timeline} onPick={v=>setAnswers(a=>({...a,timeline:v}))}/></StepWrap>}
                    {step===5 && <div className="mt-5"><h3 className="font-serif-d text-2xl">How should the office reach you?</h3><form onSubmit={submitConsultation} className="grid sm:grid-cols-2 gap-3 mt-4"><div><label className="text-sm font-bold">Full name</label><input className="input mt-1" value={contact.name} onChange={e=>setContact({...contact,name:e.target.value})} placeholder="Your full name"/></div><div><label className="text-sm font-bold">Phone</label><input className="input mt-1" value={contact.phone} onChange={e=>setContact({...contact,phone:e.target.value})} placeholder="03XX XXXXXXX"/></div><div className="sm:col-span-2"><label className="text-sm font-bold">Property of interest (optional)</label><input className="input mt-1" value={contact.property} onChange={e=>setContact({...contact,property:e.target.value})} placeholder="e.g. 10 Marla House, DHA Phase 9 Town"/></div><label className="flex gap-2 items-center text-sm font-semibold sm:col-span-2"><input type="checkbox" checked={contact.whatsapp} onChange={e=>setContact({...contact,whatsapp:e.target.checked})}/> I prefer WhatsApp for the first contact</label><div className="sm:col-span-2 flex flex-wrap gap-2"><button className="btn-gold" disabled={busy}>{busy?"Savingâ€¦":"Submit Enquiry"}</button><button type="button" className="btn-ghost" onClick={()=>setStep(4)}>Back</button></div></form></div>}
                    {step<5 && <div className="flex gap-2 mt-5"><button className="btn-gold" onClick={()=>setStep(step+1)}>Continue <ArrowRight className="inline" size={16}/></button>{step>1 && <button className="btn-ghost" onClick={()=>setStep(step-1)}>Back</button>}</div>}
                  </div> : <div className="text-center mt-4"><div className="w-12 h-12 mx-auto rounded-full bg-[#e7f3ea] grid place-items-center"><Check size={22} className="text-[var(--emerald)]"/></div><h3 className="font-serif-d text-2xl mt-3">Thank you â€” Mahwish's office will contact you.</h3><p className="text-[var(--muted)] text-sm mt-1">Your enquiry has been saved.</p><div className="text-left bg-[#f7f1e5] rounded-2xl p-4 mt-4 space-y-1.5 text-sm"><Summary k="Purpose" v={consultMode}/><Summary k="City" v={answers.city}/><Summary k="Budget" v={answers.budget}/><Summary k="Timeline" v={answers.timeline}/><Summary k="Name" v={contact.name}/><Summary k="Phone" v={contact.phone}/></div><div className="flex flex-wrap justify-center gap-2 mt-4"><a className="btn-gold !py-2.5" href={whatsappLink()} target="_blank" rel="noopener">WhatsApp Mahwish</a><button className="btn-dark !py-2.5" onClick={()=>goTo("meeting", true)}>Book a Visit</button><button className="btn-ghost !py-2.5" onClick={()=>{setConsultDone(false);setStep(1);setContact({name:"",phone:"",whatsapp:true,property:""})}}>Start another</button></div></div>}
                </div>}

                {room==="investment" && <div>
                  <p className="text-sm text-[var(--muted)]">A focused room for patient, informed decisions. Verified listings only â€” prices confirmed by office, not AI estimates.</p>
                  <div className="flex gap-2 mt-4 flex-wrap">{["All","Lahore","Islamabad"].map(t=><button key={t} className={`chip ${investTab===t?"!bg-[var(--emerald)] !text-white":""}`} onClick={()=>setInvestTab(t)}>{t}</button>)}</div>
                  <div className="space-y-3 mt-4">{INVEST.filter(x=>investTab==="All"||x.city===investTab).map((x,i)=><article key={i} className="card p-4"><div className="flex justify-between"><span className="chip !py-1">{x.city}</span><span className="text-[11px] font-bold text-[#8f6b2e] tracking-widest">{x.cat.toUpperCase()}</span></div><h3 className="font-serif-d text-xl mt-3">{x.title}</h3><p className="text-sm text-[var(--muted)] mt-1">{x.note}</p><p className="text-sm mt-2"><b>Entry:</b> {x.entry} â€¢ <b>Ideal:</b> {x.ideal}</p><button className="btn-ghost w-full mt-3 !py-2.5 text-sm" onClick={()=>{setConsultMode("Investment");setAnswers(a=>({...a,city:x.city})); goTo("consultation", true);}}>Discuss this opportunity</button></article>)}</div>
                  <div className="card p-4 mt-4 overflow-x-auto"><h3 className="font-serif-d text-lg">Opportunity Comparison</h3><table className="w-full min-w-[460px] text-left text-xs mt-2"><thead><tr className="border-b"><th className="py-2">Opportunity</th><th>City</th><th>Entry</th></tr></thead><tbody>{INVEST.map((x,i)=><tr key={i} className="border-b last:border-0"><td className="py-2 font-bold pr-2">{x.title}</td><td>{x.city}</td><td>{x.entry}</td></tr>)}</tbody></table></div>
                </div>}

                {room==="meeting" && <div>
                  <div className="rounded-2xl overflow-hidden border border-[var(--line)]"><img src={meetingUrl} alt="Meeting room with Lahore view" className="h-32 w-full object-cover" /></div>
                  {!meetingDone ? <form onSubmit={scheduleMeeting}><h3 className="font-serif-d text-2xl mt-3">Schedule Meeting</h3><p className="text-sm text-[var(--muted)]">Selected type: <b className="text-[var(--ink)]">{meetingForm.type}</b></p><div className="grid sm:grid-cols-2 gap-3 mt-4">{[["Property Consultation","A focused property search"],["Investment Consultation","Portfolio & opportunity review"],["Request Callback","The office calls you"],["Property Visit","Schedule a visit"]].map((b,i)=><button type="button" key={i} className="option" onClick={()=>setMeetingForm(f=>({...f,type:b[0]}))}><b>{b[0]}</b><span className="block text-xs font-normal text-[var(--muted)]">{b[1]}</span></button>)}</div><div className="grid sm:grid-cols-2 gap-3 mt-4"><div><label className="text-sm font-bold">Date</label><input type="date" min={todayISO()} className="input mt-1" value={meetingForm.date} onChange={e=>setMeetingForm({...meetingForm,date:e.target.value})}/></div><div><label className="text-sm font-bold">Time</label><select className="input select mt-1" value={meetingForm.time} onChange={e=>setMeetingForm({...meetingForm,time:e.target.value})}><option>10:00</option><option>12:00</option><option>15:00</option><option>17:00</option><option>18:30</option></select></div><div><label className="text-sm font-bold">Full name</label><input className="input mt-1" value={meetingForm.name} onChange={e=>setMeetingForm({...meetingForm,name:e.target.value})} placeholder="Your full name"/></div><div><label className="text-sm font-bold">Phone</label><input className="input mt-1" value={meetingForm.phone} onChange={e=>setMeetingForm({...meetingForm,phone:e.target.value})} placeholder="03XX XXXXXXX"/></div></div><button className="btn-gold mt-4 w-full" disabled={busy}>{busy?"Savingâ€¦":"Request Meeting"}</button></form> : <div className="text-center mt-4"><div className="w-12 h-12 mx-auto rounded-full bg-[#e7f3ea] grid place-items-center"><Check size={22} className="text-[var(--emerald)]"/></div><h3 className="font-serif-d text-2xl mt-2">Meeting requested</h3><p className="text-[var(--muted)] mt-1">Thank you, {meetingForm.name}. Your <b className="text-[var(--ink)]">{meetingForm.type}</b> is requested for {meetingForm.date} at {meetingForm.time}. The office will confirm shortly.</p><button className="btn-ghost mt-4" onClick={()=>{setMeetingDone(false); setMeetingForm(f=>({...f,date:"",time:"10:00"}));}}>Book another meeting</button></div>}
                  <a className="btn-gold w-full mt-4 inline-block text-center !py-3" href={whatsappLink()} target="_blank" rel="noopener">WhatsApp Mahwish</a>
                  {meetings.length>0 && <div className="mt-4"><h3 className="font-serif-d text-lg">Your Meeting Requests</h3><div className="space-y-2 mt-2">{meetings.slice(0,4).map((m:any)=><div key={m.id} className="border rounded-xl p-3 flex justify-between gap-2"><div><p className="font-bold text-sm">{m.value.type}</p><p className="text-xs text-[var(--muted)]">{m.value.name} â€¢ {m.value.date} at {m.value.time}</p></div><span className="chip !py-1 text-xs">{m.value.status==="Confirmed"?"Confirmed":"Requested"}</span></div>)}</div></div>}
                </div>}

                {room==="office" && <div>
                  <div className="rounded-2xl overflow-hidden border border-[#e7cf9a]/40"><img src={officeUrl} alt="Mahwish Qudratullah private office" className="h-40 w-full object-cover" /></div>
                  <div className="mt-4 overflow-hidden rounded-2xl border-4 border-[#c6a15b] bg-[#0d3b2e] p-2 shadow-[0_18px_40px_rgba(18,45,34,0.18)]"><div className="overflow-hidden rounded-xl border border-[#e7cf9a]/60"><img src={portraitUrl} alt="Mahwish Qudratullah" className="h-72 w-full object-cover sm:h-80" /></div><div className="px-2 pb-2 pt-4 text-center text-white"><h3 className="font-serif-d text-2xl">Mahwish Qudratullah</h3><p className="font-bold text-sm text-[#e7cf9a]">Real Estate Consultant</p><p className="mt-2 text-xs font-bold tracking-wide text-white/80">4+ Years Experience â€¢ Lahore + Islamabad</p></div></div>
                  <p className="text-sm text-[var(--muted)] mt-4 leading-relaxed">A consultant-first approach: understand the goal, verify the options, and keep every conversation clear, calm and documented.</p>
                  <div className="grid grid-cols-2 gap-2 mt-4 text-sm font-semibold"><span className="flex gap-2"><Check size={16} className="text-[var(--emerald)]"/> Buying</span><span className="flex gap-2"><Check size={16} className="text-[var(--emerald)]"/> Selling</span><span className="flex gap-2"><Check size={16} className="text-[var(--emerald)]"/> Investment Advisory</span><span className="flex gap-2"><Check size={16} className="text-[var(--emerald)]"/> Property Visits</span><span className="flex gap-2"><Check size={16} className="text-[var(--emerald)]"/> Portfolio Review</span></div>
                  <h3 className="font-serif-d text-xl mt-5">Areas Served</h3><div className="flex flex-wrap gap-2 mt-2">{["DHA Lahore","Bahria Town","Gulberg","DHA Islamabad","Bahria Enclave"].map(a=><span key={a} className="chip !py-1 text-xs">{a}</span>)}</div>
                  <div className="grid grid-cols-3 gap-2 mt-4"><a className="option text-center !p-3 text-sm flex items-center justify-center gap-1" href={whatsappLink()} target="_blank" rel="noopener"><Phone size={14}/> WhatsApp</a><button className="option text-center !p-3 text-sm" onClick={()=>goTo("meeting", true)}>Meeting</button><button className="option text-center !p-3 text-sm" onClick={()=>goTo("consultation", true)}>Enquiry</button></div>
                  <button className="btn-gold w-full mt-4" onClick={()=>goTo("meeting", true)}>Book a Meeting With Mahwish</button>
                </div>}

                {room==="lounge" && <div>
                  {loading ? <p>Loading your journeyâ€¦</p> : <>
                    <div className="grid grid-cols-2 gap-2.5">{journey.map(j=><div key={j.label} className="card p-3 text-center"><p className="font-serif-d text-2xl">{j.count}</p><p className="text-[11px] font-bold">{j.label}</p><p className="text-[10px] text-[var(--muted)]">{j.detail}</p></div>)}</div>
                    <h3 className="font-serif-d text-xl mt-5">Journey Tracker</h3><div className="mt-3 space-y-0">{journey.map((j,i)=><div key={j.label} className="flex gap-3"><div className="flex flex-col items-center"><span className={`w-7 h-7 rounded-full grid place-items-center text-xs font-bold shrink-0 ${j.count>0?"bg-[var(--emerald)] text-white":"bg-[#eee5cb]"}`}>{j.count>0?<Check size={14}/>:i+1}</span>{i<4 && <span className="w-px h-6 bg-[var(--line)]"/>}</div><div className="pb-4"><p className="font-bold text-sm">{j.label}</p><p className="text-xs text-[var(--muted)]">{j.count} item{j.count===1?"":"s"} â€¢ {j.detail}</p></div></div>)}</div>
                    <div className="card p-4 mt-2"><div className="flex justify-between items-center"><h3 className="font-serif-d text-lg">Shortlisted Properties</h3><button className="text-xs font-bold" onClick={()=>goTo("gallery", true)}>Browse Gallery <ArrowRight className="inline" size={12}/></button></div>{shortlist.length===0 ? <p className="text-sm mt-2">No shortlisted properties yet.</p> : <div className="space-y-2 mt-3">{shortlist.map((s:any)=><div key={s.id} className="flex justify-between gap-2 border rounded-xl p-2.5"><div><p className="font-bold text-sm">{s.value.name}</p><p className="text-xs text-[var(--muted)]">{s.value.location} â€¢ {s.value.price}</p></div><button className="text-red-700 font-bold flex gap-1 items-center text-xs" onClick={()=>removeShortlist(s.id)}><Trash2 size={14}/> Remove</button></div>)}</div>}</div>
                    <div className="card p-4 mt-3"><h3 className="font-serif-d text-lg">My Enquiries</h3>{enquiries.length===0 ? <p className="text-sm mt-2">No enquiries yet. Start with a two-minute consultation.</p> : <div className="space-y-2 mt-3">{enquiries.map((e:any)=><div key={e.id} className="border rounded-xl p-2.5"><p className="font-bold text-sm">{e.value.purpose} â€¢ {e.value.city}</p><p className="text-xs text-[var(--muted)]">{e.value.budget} â€¢ {e.value.timeline} â€¢ {e.value.name}</p></div>)}</div>}</div>
                    <div className="card p-4 mt-3"><h3 className="font-serif-d text-lg">Your Meeting Requests</h3>{meetings.length===0 ? <p className="text-sm mt-2">No meetings booked yet.</p> : <div className="space-y-2 mt-3">{meetings.map((m:any)=><div key={m.id} className="border rounded-xl p-2.5 flex justify-between"><div><p className="font-bold text-sm">{m.value.type}</p><p className="text-xs text-[var(--muted)]">{m.value.name} â€¢ {m.value.date} at {m.value.time}</p></div><span className="chip !py-1 text-xs">{m.value.status==="Confirmed"?"Confirmed":"Requested"}</span></div>)}</div>}</div>
                  </>}
                </div>}
              </div>
            </div>
          </div>
        </div>
      )}

      {selected && <div role="dialog" aria-modal="true" aria-label={`${selected.name} details`} onClick={e=>{ if(e.target===e.currentTarget) setSelected(null); }} className="fixed inset-0 overflow-y-auto bg-black/60 z-[60] pt-[max(1rem,env(safe-area-inset-top))] pb-6 px-4"><div className="min-h-full flex items-center justify-center"><div className="card w-full max-w-2xl overflow-hidden"><div className="p-5 flex justify-between items-start bg-[#0d3b2e]"><div className="text-white"><p className="text-xs tracking-widest">{selected.city.toUpperCase()} â€¢ {selected.type}</p><h3 className="font-serif-d text-3xl mt-1">{selected.name}</h3><p className="text-[#e7cf9a] mt-1 font-bold">{selected.price}</p></div><button className="bg-white rounded-full p-2 shrink-0" onClick={()=>setSelected(null)} aria-label="Close details"><X size={18}/></button></div><div className="p-5 sm:p-7"><p className="text-[var(--muted)] leading-relaxed">{selected.detail}</p><div className="grid grid-cols-3 gap-3 my-5 text-center"><Mini k="Location" v={selected.location}/><Mini k="Size" v={selected.size}/><Mini k="Price" v={selected.price}/></div><h4 className="font-bold">Features</h4><ul className="grid sm:grid-cols-2 gap-2 mt-3">{selected.features.map(f=><li key={f} className="flex gap-2 text-sm"><Check size={17} className="text-[var(--emerald)] shrink-0"/> {f}</li>)}</ul><div className="flex flex-wrap gap-3 mt-6"><button className="btn-gold" onClick={()=>{setSelected(null); enquire(selected)}}>Enquire</button><a className="btn-dark" href={whatsappLink()} target="_blank" rel="noopener">WhatsApp</a><button className="btn-ghost" onClick={()=>addShortlist(selected)}>Add to Shortlist</button></div></div></div></div></div>}
    </div>
  );
}
function Filter({label,value,set,options}:{label:string;value:string;set:(v:string)=>void;options:string[]}){ return <label className="text-sm font-bold">{label}<select className="input select mt-1 !w-auto block" value={value} onChange={e=>set(e.target.value)}>{options.map(o=><option key={o}>{o}</option>)}</select></label> }
function StepWrap({title,desc,children}:{title:string;desc:string;children:React.ReactNode}){ return <div className="mt-5"><h3 className="font-serif-d text-2xl">{title}</h3><p className="text-[var(--muted)] text-sm mt-1">{desc}</p><div className="grid sm:grid-cols-2 gap-2.5 mt-4">{children}</div></div> }
function Options({options,value,onPick}:{options:string[];value:string;onPick:(v:string)=>void}){ return <>{options.map(o=><button type="button" key={o} className="option" aria-pressed={value===o} onClick={()=>onPick(o)}>{o}</button>)}</> }
function Summary({k,v}:{k:string;v:any}){ return <p><span className="text-[var(--muted)]">{k}:</span> <b>{String(v||"â€”")}</b></p> }
function Mini({k,v}:{k:string;v:string}){ return <div className="bg-[#f7f1e5] rounded-xl p-3"><p className="text-[10px] font-bold tracking-widest text-[#8f6b2e]">{k.toUpperCase()}</p><p className="text-xs font-bold mt-1 [overflow-wrap:anywhere]">{v}</p></div> }

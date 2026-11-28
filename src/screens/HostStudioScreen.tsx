import { useEffect, useState, type FormEvent } from 'react';
import { ArrowUpRight, Building2, Camera, CheckCircle2, CircleAlert, Home, ImagePlus, Loader2, Pause, Send, Trash2 } from 'lucide-react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';

type HostListing = { id:string; title:string; city:string; country:string; nightly_rate:number; currency:string; status:string; available:boolean; created_at:string };
const initial = { title:'', description:'', city:'', country:'Kenya', address:'', property_type:'Apartment', currency:'KES', nightly_rate:'', bedrooms:'1', bathrooms:'1', max_guests:'2', amenities:'Wi-Fi, Kitchen', host_type:'individual' as 'individual'|'professional', host_display_name:'', contact_email:'', available:true };
export function HostStudioScreen({ session, onOpenAccount }: { session:Session|null; onOpenAccount:()=>void }) {
  const [form,setForm]=useState(initial);
  const [files,setFiles]=useState<File[]>([]);
  const [listings,setListings]=useState<HostListing[]>([]);
  const [loading,setLoading]=useState(false);
  const [saving,setSaving]=useState(false);
  const [notice,setNotice]=useState('');
  const [error,setError]=useState('');
  const update=(key:keyof typeof initial,value:string|boolean)=>setForm(current=>({...current,[key]:value}));
  const load=async()=>{
    if(!supabase||!session)return;
    setLoading(true);
    const {data,error:queryError}=await supabase.from('songa_homes').select('id,title,city,country,nightly_rate,currency,status,available,created_at').eq('owner_id',session.user.id).order('created_at',{ascending:false});
    if(queryError)setError('Your listings could not be loaded. Check that the Songa Homes migration has been applied.');
    else setListings((data||[]) as HostListing[]);
    setLoading(false);
  };
  useEffect(()=>{void load();},[session?.user.id]);
  const publish=async(e:FormEvent)=>{
    e.preventDefault();setError('');setNotice('');
    if(!session||!supabase){setError('Sign in before publishing a property.');return;}
    if(files.length===0){setError('Add at least one property photo before publishing.');return;}
    if(!form.contact_email.trim()){setError('Add a contact email so travellers can enquire with you.');return;}
    setSaving(true);
    try{
      const {data:home,error:insertError}=await supabase.from('songa_homes').insert({
        owner_id:session.user.id,title:form.title.trim(),description:form.description.trim(),city:form.city.trim(),country:form.country.trim(),
        address:form.address.trim(),property_type:form.property_type,currency:form.currency,nightly_rate:Number(form.nightly_rate),
        bedrooms:Number(form.bedrooms),bathrooms:Number(form.bathrooms),max_guests:Number(form.max_guests),
        amenities:form.amenities.split(',').map(x=>x.trim()).filter(Boolean),host_type:form.host_type,host_display_name:form.host_display_name.trim()||session.user.email?.split('@')[0]||'Songa host',
        contact_email:form.contact_email.trim(),available:form.available,status:'draft'
      }).select('id').single();
      if(insertError)throw insertError;
      const uploaded=[];
      for(let i=0;i<files.length;i++){
        const file=files[i];const ext=file.name.split('.').pop()?.toLowerCase()||'jpg';
        const path=`${session.user.id}/${home.id}/${Date.now()}-${i}.${ext}`;
        const {error:uploadError}=await supabase.storage.from('songa-homes').upload(path,file,{upsert:false,contentType:file.type});
        if(uploadError)throw uploadError;
        const {data:urlData}=supabase.storage.from('songa-homes').getPublicUrl(path);
        uploaded.push({home_id:home.id,storage_path:path,public_url:urlData.publicUrl,sort_order:i});
      }
      const {error:imageError}=await supabase.from('songa_home_images').insert(uploaded);
      if(imageError)throw imageError;
      const {error:publishError}=await supabase.from('songa_homes').update({status:'published'}).eq('id',home.id).eq('owner_id',session.user.id);
      if(publishError)throw publishError;
      setNotice('Your property is published and now appears in Songa Homes discovery.');
      setForm(initial);setFiles([]);await load();
    }catch(err){
      setError(err instanceof Error?err.message:'We could not publish this property. Please try again.');
    }finally{setSaving(false);}
  };
  const toggleAvailability=async(item:HostListing)=>{
    if(!supabase||!session)return;
    const {error:updateError}=await supabase.from('songa_homes').update({available:!item.available}).eq('id',item.id).eq('owner_id',session.user.id);
    if(updateError)setError('Availability could not be updated.');else await load();
  };
  const unpublish=async(item:HostListing)=>{
    if(!supabase||!session)return;
    const {error:updateError}=await supabase.from('songa_homes').update({status:'paused'}).eq('id',item.id).eq('owner_id',session.user.id);
    if(updateError)setError('Listing could not be paused.');else await load();
  };
  if(!session)return <section className="v38-page v38-host"><div className="v38-host-hero"><span className="v38-eyebrow">SONGA HOMES · HOST STUDIO</span><h1>Your space.<br/><em>A new journey.</em></h1><p>Share your property with travellers whose journeys bring them to your city.</p><button className="v38-primary-btn" onClick={onOpenAccount}>Sign in to become a host <ArrowUpRight size={17}/></button></div></section>;
  return <section className="v38-page v38-host">
    <div className="v38-host-hero"><span className="v38-eyebrow">SONGA HOMES · HOST STUDIO</span><h1>Make room for<br/><em>the world.</em></h1><p>Publish your stay, manage availability and meet travellers arriving in your city.</p><div className="v38-host-stats"><span><strong>{listings.length}</strong> Your listings</span><span><strong>{listings.filter(x=>x.status==='published').length}</strong> Published</span><span><strong>{listings.filter(x=>x.available).length}</strong> Marked available</span></div></div>
    <div className="v38-host-layout"><form className="v38-host-form" onSubmit={publish}>
      <div className="v38-form-heading"><div><span className="v38-eyebrow">CREATE A LISTING</span><h2>Introduce your property</h2><p>Complete the essentials. Your listing becomes visible after it is published.</p></div><Home size={25}/></div>
      <label>Host type<select value={form.host_type} onChange={e=>update('host_type',e.target.value)}><option value="individual">Individual host</option><option value="professional">Professional host / property manager</option></select></label>
      <div className="v38-form-grid"><label>Property name<input required value={form.title} onChange={e=>update('title',e.target.value)} placeholder="e.g. The Meridian Loft"/></label><label>Property type<select value={form.property_type} onChange={e=>update('property_type',e.target.value)}>{['Apartment','Villa','Hotel','Guest house','Cottage','Homestay','Serviced apartment','Other'].map(x=><option key={x}>{x}</option>)}</select></label></div>
      <label>Description<textarea required rows={4} value={form.description} onChange={e=>update('description',e.target.value)} placeholder="Describe the experience, atmosphere and what makes this stay special."/></label>
      <div className="v38-form-grid"><label>City<input required value={form.city} onChange={e=>update('city',e.target.value)} placeholder="Nairobi"/></label><label>Country<input required value={form.country} onChange={e=>update('country',e.target.value)} /></label></div>
      <label>Street / neighbourhood<input value={form.address} onChange={e=>update('address',e.target.value)} placeholder="Neighbourhood or address"/></label>
      <div className="v38-form-grid v38-four-grid"><label>Currency<select value={form.currency} onChange={e=>update('currency',e.target.value)}>{['KES','USD','GBP','EUR','AED','TZS','UGX'].map(x=><option key={x}>{x}</option>)}</select></label><label>Price / night<input required type="number" min="1" value={form.nightly_rate} onChange={e=>update('nightly_rate',e.target.value)} placeholder="6500"/></label><label>Bedrooms<input type="number" min="0" value={form.bedrooms} onChange={e=>update('bedrooms',e.target.value)}/></label><label>Bathrooms<input type="number" min="0" value={form.bathrooms} onChange={e=>update('bathrooms',e.target.value)}/></label></div>
      <div className="v38-form-grid"><label>Maximum guests<input type="number" min="1" max="50" value={form.max_guests} onChange={e=>update('max_guests',e.target.value)}/></label><label>Host display name<input value={form.host_display_name} onChange={e=>update('host_display_name',e.target.value)} placeholder="Your name or business"/></label></div>
      <label>Contact email<input required type="email" value={form.contact_email} onChange={e=>update('contact_email',e.target.value)} placeholder="host@example.com"/></label>
      <label>Amenities <small>Separate with commas</small><input value={form.amenities} onChange={e=>update('amenities',e.target.value)} placeholder="Wi-Fi, Pool, Parking"/></label>
      <label className="v38-upload-zone"><ImagePlus size={22}/><strong>Add property photography</strong><span>Choose up to 8 JPG, PNG or WebP images · 8 MB each</span><input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={e=>setFiles(Array.from(e.target.files||[]).filter(f=>f.size<=8*1024*1024).slice(0,8))}/>{files.length>0&&<small>{files.length} photo(s) selected</small>}</label>
      <label className="v38-check"><input type="checkbox" checked={form.available} onChange={e=>update('available',e.target.checked)}/> I am currently accepting enquiries for this property</label>
      {error&&<p className="v38-form-error"><CircleAlert size={16}/>{error}</p>}{notice&&<p className="v38-form-success"><CheckCircle2 size={16}/>{notice}</p>}
      <button className="v38-primary-btn v38-publish-btn" disabled={saving}>{saving?<><Loader2 className="v38-spin" size={17}/> Publishing…</>:<><Send size={16}/> Publish property</>}</button>
      <p className="v38-form-note">Publishing makes the listing visible in Songa Homes. Availability, pricing and host information are supplied by you and can be updated at any time.</p>
    </form>
    <aside className="v38-host-list"><div className="v38-form-heading"><div><span className="v38-eyebrow">YOUR INVENTORY</span><h2>Live listings</h2></div><Building2 size={24}/></div>
      {loading?<p className="v38-loading">Loading your properties…</p>:listings.length===0?<div className="v38-empty"><Camera size={23}/><h3>Your first stay starts here</h3><p>Publish a property and it will appear in the traveller discovery experience.</p></div>:listings.map(item=><article className="v38-host-listing" key={item.id}><div><strong>{item.title}</strong><small>{item.city}, {item.country} · {item.currency} {item.nightly_rate}/night</small><span className={item.status==='published'?'v38-status-live':'v38-status-paused'}>{item.status==='published'?'Published':'Paused'} · {item.available?'Available':'Not available'}</span></div><div className="v38-host-actions"><button onClick={()=>toggleAvailability(item)} title="Toggle availability">{item.available?<Pause size={15}/>:<CheckCircle2 size={15}/>}</button>{item.status==='published'&&<button onClick={()=>unpublish(item)} title="Pause listing"><Trash2 size={15}/></button>}</div></article>)}
    </aside></div>
  </section>;
}

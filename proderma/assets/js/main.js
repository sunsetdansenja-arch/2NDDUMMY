
(()=>{const header=document.getElementById('header'),progress=document.getElementById('progress'),menu=document.getElementById('menu'),nav=document.getElementById('navlinks');
const homeCta=document.getElementById('homeConsultCta');let scrollStopTimer;
const onScroll=()=>{const y=window.scrollY,max=document.documentElement.scrollHeight-innerHeight;header.classList.toggle('sticky',y>50);progress.style.width=(max>0?y/max*100:0)+'%';if(homeCta){homeCta.classList.add('is-scrolling');window.clearTimeout(scrollStopTimer);scrollStopTimer=window.setTimeout(()=>homeCta.classList.remove('is-scrolling'),260)}};
window.addEventListener('scroll',onScroll,{passive:true});onScroll();
menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Tutup navigasi':'Buka navigasi');menu.textContent=open?'×':'☰';document.body.classList.toggle('lock',open)});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.textContent='☰';document.body.classList.remove('lock')}));
const nodes=document.querySelectorAll('.reveal');if('IntersectionObserver'in window){const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');io.unobserve(e.target)}}),{threshold:.12,rootMargin:'0px 0px -35px 0px'});nodes.forEach(n=>io.observe(n))}else nodes.forEach(n=>n.classList.add('visible'));
const video=document.getElementById('heroVideo'),still=document.getElementById('heroStill');if(video&&still){const second=new Image();second.src='https://res.cloudinary.com/naqr1mob/image/upload/v1793335220/Luxury_Clinic_Reception_Celebration.png';video.addEventListener('ended',()=>{video.pause();video.style.opacity='0';still.classList.add('show');window.setTimeout(()=>{still.src=second.src},3000);window.setTimeout(()=>{still.classList.remove('show');video.style.opacity='.55';video.currentTime=0;const p=video.play();if(p&&p.catch)p.catch(()=>{})},5000)});video.addEventListener('error',()=>{video.style.display='none';still.classList.add('show')})}
const range=document.getElementById('baRange'),visual=document.getElementById('baVisual');
const baBefore=document.getElementById('baBeforeImage'),baAfter=document.getElementById('baAfterImage');
const baTag=document.getElementById('baTreatmentTag'),baTitle=document.getElementById('baTreatmentTitle'),baSummary=document.getElementById('baTreatmentSummary');
const baPrev=document.getElementById('baPrev'),baNext=document.getElementById('baNext'),baCount=document.getElementById('baGalleryCount');
const galleryItems=[
 {title:'Bebas Jerawat',before:'https://res.cloudinary.com/naqr1mob/image/upload/v1793335190/Clinical_Acne_Skin_Portrait.png',after:'https://res.cloudinary.com/naqr1mob/image/upload/v1793335117/Clearer_Skin_at_the_Dermatology_Clinic.png',description:'Perawatan difokuskan untuk membantu mengurangi tampilan jerawat dan membuat tekstur kulit terlihat lebih bersih serta merata.'},
 {title:'Flek Removal',before:'https://res.cloudinary.com/naqr1mob/image/upload/v1793609642/Detailed_Facial_Skin_Texture_Close-Up.png',after:'https://res.cloudinary.com/naqr1mob/image/upload/v1793609624/Dermatological_Close-Up_Portrait.png',description:'Perawatan ditujukan untuk menyamarkan tampilan flek dan membantu warna kulit terlihat lebih merata.'},
 {title:'Filler Area Dagu & Hidung',before:'https://res.cloudinary.com/naqr1mob/image/upload/v1793610057/Clinical_Side-Profile_Portrait.png',after:'https://res.cloudinary.com/naqr1mob/image/upload/v1793609921/Clinical_Side_Profile_with_Skin_Texture.png',description:'Filler bertujuan membantu mempertegas kontur dagu dan menyeimbangkan proporsi profil wajah sesuai kebutuhan individu.'},
 {title:'Prolift Signature MPT',before:'https://res.cloudinary.com/naqr1mob/image/upload/v1798694578/Clinical_Before_Portrait_with_Surgical_Cap.png',after:'https://res.cloudinary.com/naqr1mob/image/upload/v1798694572/Clinical_After-Treatment_Portrait.png',description:'Dokumentasi perbandingan sebelum dan sesudah perawatan Prolift Signature MPT.'},
 {title:'Botox',before:'https://res.cloudinary.com/naqr1mob/image/upload/v1798695126/Clinical_Portrait_with_Teal_Bouffant_Cap-1.png',after:'https://res.cloudinary.com/naqr1mob/image/upload/v1798695152/Clinical_Beauty_Portrait_of_Asian_Woman-2.png',description:'Dokumentasi perbandingan sebelum dan sesudah perawatan Botox.'},
 {title:'Eksisi',before:'https://res.cloudinary.com/naqr1mob/image/upload/v1798695580/proderma_nose_before_16x9.png',after:'https://res.cloudinary.com/naqr1mob/image/upload/v1798695584/proderma_nose_after_16x9.png',description:'Dokumentasi perbandingan sebelum dan sesudah tindakan eksisi.'},
 {title:'Threads Lift',before:'https://res.cloudinary.com/naqr1mob/image/upload/v1793609918/Clinical_Close-Up_of_Natural_Lips.png',after:'https://res.cloudinary.com/naqr1mob/image/upload/v1793609708/Clinical_Close-Up_of_Natural_Lips_1.png',description:'Dokumentasi perbandingan sebelum dan sesudah treatment Threads Lift.'}
];
let galleryIndex=0;
const showGalleryItem=(index)=>{
 galleryIndex=(index+galleryItems.length)%galleryItems.length;
 const item=galleryItems[galleryIndex];
 baBefore.src=item.before;baAfter.src=item.after;
 baBefore.alt='Kondisi sebelum treatment '+item.title;baAfter.alt='Kondisi setelah treatment '+item.title;
 baTag.textContent='Treatment · '+item.title;baTitle.textContent=item.title;if(baSummary)baSummary.textContent=item.description;
 if(baCount)baCount.textContent=String(galleryIndex+1).padStart(2,'0')+' / '+String(galleryItems.length).padStart(2,'0');

 if(range&&visual){range.value='50';visual.style.setProperty('--split','50%')}
};
if(range&&visual){const set=()=>visual.style.setProperty('--split',range.value+'%');range.addEventListener('input',set);set()}
if(baBefore&&baAfter&&baTag&&baTitle){
 if(baPrev)baPrev.addEventListener('click',()=>showGalleryItem(galleryIndex-1));
 if(baNext)baNext.addEventListener('click',()=>showGalleryItem(galleryIndex+1));
 showGalleryItem(0);
}
const year=document.getElementById('year');if(year)year.textContent=new Date().getFullYear();

const offerTrigger=document.getElementById('homeOfferTrigger'),offerPopup=document.getElementById('homeOfferPopup');
if(offerTrigger&&offerPopup){
 const closeOffer=()=>{offerPopup.classList.remove('is-open');offerPopup.setAttribute('aria-hidden','true');document.body.classList.remove('offer-open');offerTrigger.focus()};
 const openOffer=()=>{offerPopup.classList.add('is-open');offerPopup.setAttribute('aria-hidden','false');document.body.classList.add('offer-open');const close=offerPopup.querySelector('.home-offer-close');if(close)close.focus()};
 offerTrigger.addEventListener('click',openOffer);

 let offerScrollTimer;
 window.addEventListener('scroll',()=>{offerTrigger.classList.add('is-scrolling');window.clearTimeout(offerScrollTimer);offerScrollTimer=window.setTimeout(()=>offerTrigger.classList.remove('is-scrolling'),260)},{passive:true});

 offerPopup.querySelectorAll('[data-offer-close]').forEach(el=>el.addEventListener('click',closeOffer));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&offerPopup.classList.contains('is-open'))closeOffer()});
}


// Treatment card galleries — open only when that treatment has verified matching assets.
const treatmentBaModal=document.getElementById('treatmentBeforeAfter');
if(treatmentBaModal){
 const treatmentBaGalleries={"picoway":[["https://res.cloudinary.com/naqr1mob/image/upload/v1796611210/picoway.jpg","picoway.jpg"],["https://res.cloudinary.com/naqr1mob/image/upload/v1796611210/bright_beauty_picoway.jpg","bright_beauty_picoway.jpg"],["https://res.cloudinary.com/naqr1mob/image/upload/v1796611208/treatment_bye_bye_flek.jpg","treatment_bye_bye_flek.jpg"]],"prolift":[["https://res.cloudinary.com/naqr1mob/image/upload/v1796611211/prolift_signature.jpg","prolift_signature.jpg"],["https://res.cloudinary.com/naqr1mob/image/upload/v1796611210/prolift_signature_mpt.jpg","prolift_signature_mpt.jpg"],["https://res.cloudinary.com/naqr1mob/image/upload/v1796611209/before_after_prilift_signature_mpt.jpg","before_after_prilift_signature_mpt.jpg"],["https://res.cloudinary.com/naqr1mob/image/upload/v1798694578/Clinical_Before_Portrait_with_Surgical_Cap.png","Prolift_Signature_MPT_Before.png"],["https://res.cloudinary.com/naqr1mob/image/upload/v1798694572/Clinical_After-Treatment_Portrait.png","Prolift_Signature_MPT_After.png"]],"facial":[["https://res.cloudinary.com/naqr1mob/image/upload/v1796611211/rutin_treatment_facial.jpg","rutin_treatment_facial.jpg"],["https://res.cloudinary.com/naqr1mob/image/upload/v1796611209/facial_treatment_rutin.jpg","facial_treatment_rutin.jpg"]],"acne":[["https://res.cloudinary.com/naqr1mob/image/upload/v1796611209/acne_skin_journey.jpg","acne_skin_journey.jpg"],["https://res.cloudinary.com/naqr1mob/image/upload/v1796611209/acne_skin_before_after.jpg","acne_skin_before_after.jpg"]],"peeling":[["https://res.cloudinary.com/naqr1mob/image/upload/v1796611209/treatment_hempas_bekas_jerawat.jpg","treatment_hempas_bekas_jerawat.jpg"]],"botox":[["https://res.cloudinary.com/naqr1mob/image/upload/v1798695126/Clinical_Portrait_with_Teal_Bouffant_Cap-1.png","Botox_Before.png"],["https://res.cloudinary.com/naqr1mob/image/upload/v1798695152/Clinical_Beauty_Portrait_of_Asian_Woman-2.png","Botox_After.png"]],"filler":[["https://res.cloudinary.com/naqr1mob/image/upload/v1793610057/Clinical_Side-Profile_Portrait.png","Filler_Dagu_dan_Hidung_Before.png"],["https://res.cloudinary.com/naqr1mob/image/upload/v1793609921/Clinical_Side_Profile_with_Skin_Texture.png","Filler_Dagu_dan_Hidung_After.png"]],"eksisi":[["https://res.cloudinary.com/naqr1mob/image/upload/v1796611208/before_after_eksisi_punch.jpg","before_after_eksisi_punch.jpg"],["https://res.cloudinary.com/naqr1mob/image/upload/v1798695580/proderma_nose_before_16x9.png","Eksisi_Before.png"],["https://res.cloudinary.com/naqr1mob/image/upload/v1798695584/proderma_nose_after_16x9.png","Eksisi_After.png"]]};
 const treatmentBaTitles={
  botox:'Botox',
  picoway:'PicoWay Laser — Bright Beauty PicoWay',
  prolift:'Ultraformer MPT — Prolift Signature',
  facial:'Signature Facial',
  acne:'Acne Facial',
  peeling:'Peeling Acne',
  filler:'Filler',
  eksisi:'Tindakan bedah & prosedur tertentu'
 };
 const treatmentBaDescriptions={
  botox:'Dokumentasi perbandingan sebelum dan sesudah perawatan Botox.',
  picoway:'Dokumentasi perbandingan untuk perawatan pigmentasi dan peremajaan kulit.',
  prolift:'Dokumentasi perbandingan untuk perawatan lifting dan kontur wajah.',
  facial:'Dokumentasi perbandingan untuk perawatan facial rutin.',
  acne:'Dokumentasi perjalanan perawatan kulit berjerawat.',
  peeling:'Dokumentasi perawatan untuk membantu menangani bekas jerawat.',
  filler:'Dokumentasi perbandingan filler area wajah.',
  eksisi:'Dokumentasi sebelum dan sesudah tindakan eksisi punch.'
 };
 const image=document.getElementById('treatmentBaImage');
 const count=document.getElementById('treatmentBaCount');
 const filename=document.getElementById('treatmentBaFilename');
 const title=document.getElementById('treatmentBaTitle');
 const description=document.getElementById('treatmentBaDescription');
 const prev=document.getElementById('treatmentBaPrev');
 const next=document.getElementById('treatmentBaNext');
 const closeButtons=treatmentBaModal.querySelectorAll('[data-ba-close]');
 let activeGallery=[],index=0,lastFocus=null;
 const render=()=>{
  const item=activeGallery[index];if(!item)return;
  image.src=item[0];image.alt='Dokumentasi '+(title.textContent||'Before & After')+' — '+item[1];
  count.textContent=String(index+1).padStart(2,'0')+' / '+String(activeGallery.length).padStart(2,'0');
  filename.textContent=item[1];
  const multiple=activeGallery.length>1;
  prev.hidden=!multiple;next.hidden=!multiple;
 };
 const open=(card)=>{
  const key=card.dataset.galleryKey;
  const gallery=treatmentBaGalleries[key];
  if(!gallery||!gallery.length)return;
  activeGallery=gallery;index=0;lastFocus=card;
  title.textContent=treatmentBaTitles[key]||'Before & After';
  description.textContent=treatmentBaDescriptions[key]||'Dokumentasi hasil perawatan.';
  render();treatmentBaModal.classList.add('is-open');
  treatmentBaModal.setAttribute('aria-hidden','false');
  document.body.classList.add('treatment-ba-open');
  const close=treatmentBaModal.querySelector('.treatment-ba-close');if(close)close.focus();
 };
 const close=()=>{
  treatmentBaModal.classList.remove('is-open');
  treatmentBaModal.setAttribute('aria-hidden','true');
  document.body.classList.remove('treatment-ba-open');
  image.removeAttribute('src');
  if(lastFocus)lastFocus.focus();
 };
 document.querySelectorAll('.service-category-list [data-gallery-key] [data-ba-open]').forEach(button=>{
  button.addEventListener('click',()=>open(button.closest('[data-gallery-key]')));
 });
 prev.addEventListener('click',()=>{if(activeGallery.length<2)return;index=(index+activeGallery.length-1)%activeGallery.length;render()});
 next.addEventListener('click',()=>{if(activeGallery.length<2)return;index=(index+1)%activeGallery.length;render()});
 closeButtons.forEach(button=>button.addEventListener('click',close));
 document.addEventListener('keydown',e=>{
  if(!treatmentBaModal.classList.contains('is-open'))return;
  if(e.key==='Escape')close();
  if(e.key==='ArrowRight'&&activeGallery.length>1){index=(index+1)%activeGallery.length;render()}
  if(e.key==='ArrowLeft'&&activeGallery.length>1){index=(index+activeGallery.length-1)%activeGallery.length;render()}
 });
}

})();
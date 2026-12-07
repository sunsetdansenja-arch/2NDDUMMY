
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
 {title:'Filler Area Dagu & Hidung',before:'https://res.cloudinary.com/naqr1mob/image/upload/v1793610057/Clinical_Side-Profile_Portrait.png',after:'https://res.cloudinary.com/naqr1mob/image/upload/v1793609921/Clinical_Side_Profile_with_Skin_Texture.png',description:'Filler bertujuan membantu mempertegas kontur dagu dan menyeimbangkan proporsi profil wajah sesuai kebutuhan individu.'}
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


// Treatment card before/after trial — PicoWay gallery
const treatmentBaModal=document.getElementById('treatmentBeforeAfter');
if(treatmentBaModal){
 const treatmentBaImages=[
  {src:'https://res.cloudinary.com/naqr1mob/image/upload/v1796611211/treatment_before_after.jpg',name:'treatment_before_after.jpg'},
  {src:'https://res.cloudinary.com/naqr1mob/image/upload/v1796611211/rutin_treatment_facial.jpg',name:'rutin_treatment_facial.jpg'},
  {src:'https://res.cloudinary.com/naqr1mob/image/upload/v1796611209/acne_skin_journey.jpg',name:'acne_skin_journey.jpg'},
  {src:'https://res.cloudinary.com/naqr1mob/image/upload/v1796611209/acne_skin_before_after.jpg',name:'acne_skin_before_after.jpg'},
  {src:'https://res.cloudinary.com/naqr1mob/image/upload/v1796611209/facial_treatment_rutin.jpg',name:'facial_treatment_rutin.jpg'},
  {src:'https://res.cloudinary.com/naqr1mob/image/upload/v1796611209/treatment_hempas_bekas_jerawat.jpg',name:'treatment_hempas_bekas_jerawat.jpg'},
  {src:'https://res.cloudinary.com/naqr1mob/image/upload/v1796611208/treatment_di_klinik_proderma.jpg',name:'treatment_di_klinik_proderma.jpg'},
  {src:'https://res.cloudinary.com/naqr1mob/image/upload/v1796611208/treatment_bye_bye_flek.jpg',name:'treatment_bye_bye_flek.jpg'}
 ];
 const image=document.getElementById('treatmentBaImage'),count=document.getElementById('treatmentBaCount'),filename=document.getElementById('treatmentBaFilename');
 const closeButtons=treatmentBaModal.querySelectorAll('[data-ba-close]');let index=0,lastFocus=null;
 const render=()=>{const item=treatmentBaImages[index];image.src=item.src;image.alt='Dokumentasi PicoWay — '+item.name;count.textContent=String(index+1).padStart(2,'0')+' / '+String(treatmentBaImages.length).padStart(2,'0');filename.textContent=item.name};
 const open=()=>{lastFocus=document.activeElement;index=0;render();treatmentBaModal.classList.add('is-open');treatmentBaModal.setAttribute('aria-hidden','false');document.body.classList.add('treatment-ba-open');const close=treatmentBaModal.querySelector('.treatment-ba-close');if(close)close.focus()};
 const close=()=>{treatmentBaModal.classList.remove('is-open');treatmentBaModal.setAttribute('aria-hidden','true');document.body.classList.remove('treatment-ba-open');if(lastFocus)lastFocus.focus()};
 document.querySelectorAll('[data-before-after-trigger]').forEach(card=>{
  card.addEventListener('click',e=>{
   if(e.target.closest('.service-arrow'))return;
   open();
  });
  card.addEventListener('keydown',e=>{
   if(e.target.closest('.service-arrow'))return;
   if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}
  });
 });
 document.getElementById('treatmentBaPrev').addEventListener('click',()=>{index=(index+treatmentBaImages.length-1)%treatmentBaImages.length;render()});
 document.getElementById('treatmentBaNext').addEventListener('click',()=>{index=(index+1)%treatmentBaImages.length;render()});
 closeButtons.forEach(button=>button.addEventListener('click',close));
 document.addEventListener('keydown',e=>{if(!treatmentBaModal.classList.contains('is-open'))return;if(e.key==='Escape')close();if(e.key==='ArrowRight'){index=(index+1)%treatmentBaImages.length;render()}if(e.key==='ArrowLeft'){index=(index+treatmentBaImages.length-1)%treatmentBaImages.length;render()}});
}

})();
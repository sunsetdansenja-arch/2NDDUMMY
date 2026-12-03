(()=> {
  const $ = id => document.getElementById(id);
  const form = $('bookingForm');
  if (!form) return;
  const api = '../api/';
  const unit = $('unit'), doctor = $('doctor'), date = $('visitDate'), room = $('room');
  const patientType = $('patientType');
  let selectedPatient = null;
  let currentSchedules = [];

  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const showStatus = (message, type='info') => {
    const el = $('apiStatus');
    el.className = 'demo-notice api-status ' + type;
    el.innerHTML = '<span class="demo-dot"></span><div><strong>' + (type==='error'?'Ada kendala':'Informasi reservasi') + '</strong><br><span>' + escapeHtml(message) + '</span></div>';
  };
  const request = async (action, params={}, method='GET', body=null) => {
    const url = new URL(api, window.location.href);
    url.searchParams.set('action', action);
    Object.entries(params).forEach(([k,v]) => { if(v!==undefined && v!==null && v!=='') url.searchParams.set(k,v); });
    const response = await fetch(url.toString(), {
      method,
      headers: body ? {'Content-Type':'application/json','Accept':'application/json'} : {'Accept':'application/json'},
      body: body ? JSON.stringify(body) : undefined,
      credentials:'same-origin'
    });
    let data;
    try { data = await response.json(); } catch { throw new Error('Respons server bukan JSON. Periksa konfigurasi PHP di hosting.'); }
    if (!response.ok) {
      const details = data.errors ? Object.values(data.errors).join(' · ') : '';
      throw new Error([data.message || 'Request gagal.', details].filter(Boolean).join(' '));
    }
    return data;
  };
  const listFrom = response => Array.isArray(response) ? response : (Array.isArray(response?.data) ? response.data : []);
  const fmtDate = value => {
    if(!value) return 'Belum dipilih';
    const d = new Date(value+'T00:00:00');
    return new Intl.DateTimeFormat('id-ID',{day:'numeric',month:'long',year:'numeric'}).format(d);
  };
  const selectedSchedule = () => form.querySelector('input[name="schedule"]:checked');
  const updateSummary = () => {
    $('summaryUnit').textContent = unit.selectedOptions[0]?.textContent || 'Belum dipilih';
    $('summaryDoctor').textContent = doctor.selectedOptions[0]?.textContent || 'Belum dipilih';
    $('summaryDate').textContent = fmtDate(date.value);
    $('summarySchedule').textContent = selectedSchedule()?.value.replace('-', ' – ') || 'Belum dipilih';
    $('summaryRoom').textContent = room.value ? room.selectedOptions[0].textContent : 'Ditentukan klinik';
  };
  const resetSelect = (el, label) => { el.innerHTML = '<option value="">' + escapeHtml(label) + '</option>'; };
  const loadUnits = async () => {
    resetSelect(unit,'Memuat layanan…');
    const data = await request('units');
    const rows = listFrom(data);
    resetSelect(unit,'Pilih layanan');
    rows.forEach(item => {
      const opt = document.createElement('option');
      opt.value = item.kodepos || '';
      opt.textContent = item.namapost || item.kodepos || 'Layanan';
      unit.appendChild(opt);
    });
    if(!rows.length) showStatus('Belum ada poli yang dikirim oleh SIM Klinik. Hubungi vendor untuk memeriksa master poli.', 'error');
    else showStatus('Daftar layanan berhasil dimuat dari SIM Klinik.');
  };
  const loadDoctors = async () => {
    resetSelect(doctor,'Memuat dokter…'); doctor.disabled = true;
    resetSelect(room,'Biarkan klinik menentukan ruang');
    $('scheduleOptions').innerHTML = '<p class="field-hint">Pilih dokter dan tanggal untuk melihat jadwal praktik.</p>';
    currentSchedules = []; updateSummary();
    if(!unit.value) return;
    const rows = listFrom(await request('doctors',{poli:unit.value}));
    resetSelect(doctor, rows.length ? 'Pilih dokter' : 'Belum ada dokter di poli ini');
    rows.forEach(item => {
      const opt=document.createElement('option');
      opt.value=item.id;
      opt.textContent=item.nadokter || 'Dokter';
      opt.dataset.code=item.kodokter || '';
      doctor.appendChild(opt);
    });
    doctor.disabled = !rows.length;
    try {
      const roomRows = listFrom(await request('rooms',{poli:unit.value}));
      roomRows.forEach(item => {
        const opt=document.createElement('option');
        opt.value=item.id;
        opt.textContent=item.namaruang || item.description || 'Ruang praktik';
        room.appendChild(opt);
      });
      const roomDetails = room.closest('details');
      if(roomDetails) roomDetails.hidden = roomRows.length===0;
    } catch (error) {
      console.warn('Room list unavailable:', error.message);
    }
  };
  const loadSchedules = async () => {
    const doctorOpt=doctor.selectedOptions[0];
    $('scheduleOptions').innerHTML = '<p class="field-hint">Memuat jadwal praktik…</p>';
    currentSchedules=[];
    if(!unit.value || !doctor.value || !date.value){$('scheduleOptions').innerHTML='<p class="field-hint">Pilih layanan, dokter, dan tanggal untuk melihat jadwal.</p>';updateSummary();return;}
    const rows=listFrom(await request('schedules',{doctor_code:doctorOpt.dataset.code,poli:unit.value,date:date.value}));
    currentSchedules=rows.filter(item => Number(item.status)===1 && item.jammulai && item.jamselesai && !(Number(item.quota_pasien)>0 && Number(item.sisa_kuota)<=0));
    if(!currentSchedules.length){
      const msg=rows.some(item=>Number(item.status)!==1)?'Dokter tidak praktik pada tanggal ini.':'Tidak ada jadwal atau kuota tersedia pada tanggal ini.';
      $('scheduleOptions').innerHTML='<p class="field-hint">'+escapeHtml(msg)+'</p>';
      updateSummary();return;
    }
    $('scheduleOptions').innerHTML='';
    currentSchedules.forEach((item,index)=>{
      const start=String(item.jammulai).slice(0,5), end=String(item.jamselesai).slice(0,5);
      const value=start+'-'+end;
      const label=document.createElement('label');
      label.className='schedule-option';
      label.innerHTML='<input type="radio" name="schedule" value="'+escapeHtml(value)+'" '+(index===0?'required':'')+'><span><strong>'+escapeHtml(start+' – '+end)+'</strong><small>'+(Number(item.quota_pasien)===0?'Kuota tidak dibatasi':('Sisa kuota: '+escapeHtml(item.sisa_kuota ?? 0)))+'</small></span>';
      label.querySelector('input').addEventListener('change',updateSummary);
      $('scheduleOptions').appendChild(label);
    });
    updateSummary();
  };
  const togglePatientType = () => {
    const existing=patientType.value==='existing';
    $('existingPatientTools').hidden=!existing;
    $('newPatientFields').hidden=existing;
    $('patientName').required=!existing;
    selectedPatient=null;
    if(existing) {
      $('patientLookupNote').textContent='Cari pasien berdasarkan nomor WhatsApp. Pilih hasil yang sesuai sebelum melanjutkan.';
      resetSelect($('patientMatches'),'Cari pasien terlebih dahulu');
    } else {
      $('patientLookupNote').textContent='Pasien baru: isi data diri. Data akan dikirim ke SIM Klinik saat reservasi.';
    }
  };
  const findPatient = async () => {
    const phone=$('phone').value.trim();
    if(!phone) throw new Error('Masukkan nomor WhatsApp terlebih dahulu.');
    $('findPatient').disabled=true;
    try {
      const rows=listFrom(await request('patient-search',{key:'handphone',value:phone}));
      const select=$('patientMatches');
      resetSelect(select,rows.length?'Pilih data pasien':'Data pasien tidak ditemukan');
      rows.forEach(item=>{
        const opt=document.createElement('option');
        opt.value=item.rekmed;
        opt.textContent=(item.namapas||'Pasien')+' · '+(item.rekmed||'');
        select.appendChild(opt);
      });
      if(!rows.length) showStatus('Nomor ini belum ditemukan. Pastikan pasien baru dipilih atau periksa nomor WhatsApp.', 'info');
      else showStatus('Ditemukan '+rows.length+' data pasien. Pilih data yang benar.');
    } finally { $('findPatient').disabled=false; }
  };
  const selectPatient = async () => {
    const rekmed=$('patientMatches').value;
    selectedPatient=null;
    if(!rekmed) return;
    const response=await request('patient-detail',{rekmed});
    selectedPatient=response.data || response;
    $('patientLookupNote').textContent='Pasien terpilih: '+(selectedPatient.namapas||'')+' · '+rekmed+'. Data identitas akan diambil dari rekam medis.';
  };
  const submitBooking = async event => {
    event.preventDefault();
    if(!form.reportValidity()) return;
    const schedule=selectedSchedule();
    if(!schedule) { showStatus('Pilih jadwal praktik yang tersedia terlebih dahulu.','error'); return; }
    if(patientType.value==='existing' && !selectedPatient) { showStatus('Cari dan pilih data pasien lama terlebih dahulu.','error'); return; }
    const doctorOpt=doctor.selectedOptions[0];
    const payload={
      poliklinik1:unit.value,
      tanggal:date.value,
      jamPraktek:schedule.value,
      dokter:doctor.value,
      ruang:room.value || '',
      keterangan:$('notes').value.trim()
    };
    if(patientType.value==='existing') {
      payload.rekmed=selectedPatient.rekmed;
      payload.hp=$('phone').value.trim();
    } else {
      payload.namapas=$('patientName').value.trim();
      payload.hp=$('phone').value.trim();
      payload.alamat=$('patientAddress').value.trim();
      payload.tgllahir=$('patientDob').value;
      payload.noidentitas=$('patientId').value.trim();
      payload.idpas=$('patientIdType').value;
    }
    const button=form.querySelector('.booking-submit');
    button.disabled=true;
    button.querySelector('.btn-label').textContent='Mengirim reservasi…';
    try {
      const result=await request('booking',{},'POST',payload);
      const booking=result.data || result;
      const details=[
        ['Nomor reservasi',booking.noreservasi || '-'],
        ['Nomor antrean',booking.nomor_antrian_str || booking.nomor_antrian || '-'],
        ['Layanan',unit.selectedOptions[0].textContent],
        ['Dokter',doctorOpt.textContent],
        ['Tanggal',fmtDate(date.value)],
        ['Jam praktik',schedule.value.replace('-', ' – ')],
        ['Nama pasien',booking.namapas || $('patientName').value || selectedPatient?.namapas || '-']
      ];
      $('dialogDetails').innerHTML=details.map(([k,v])=>'<div><strong>'+escapeHtml(k)+':</strong> '+escapeHtml(v)+'</div>').join('');
      $('demoDialog').showModal();
      showStatus('Reservasi berhasil dikirim ke SIM Klinik.');
    } catch(error) {
      showStatus(error.message,'error');
    } finally {
      button.disabled=false;
      button.querySelector('.btn-label').textContent='Lanjutkan reservasi';
    }
  };
  const today=new Date();
  date.min=new Date(today.getTime()-today.getTimezoneOffset()*60000).toISOString().slice(0,10);
  date.value=date.min;
  unit.addEventListener('change',()=>loadDoctors().catch(e=>showStatus(e.message,'error')));
  doctor.addEventListener('change',()=>loadSchedules().catch(e=>showStatus(e.message,'error')));
  date.addEventListener('change',()=>loadSchedules().catch(e=>showStatus(e.message,'error')));
  [unit,doctor,date,room].forEach(el=>el.addEventListener('change',updateSummary));
  patientType.addEventListener('change',togglePatientType);
  $('findPatient').addEventListener('click',()=>findPatient().catch(e=>showStatus(e.message,'error')));
  $('patientMatches').addEventListener('change',()=>selectPatient().catch(e=>showStatus(e.message,'error')));
  form.addEventListener('submit',submitBooking);
  $('closeDialog').addEventListener('click',()=>$('demoDialog').close());
  togglePatientType();
  updateSummary();
  loadUnits().catch(e=>showStatus(e.message,'error'));
})();
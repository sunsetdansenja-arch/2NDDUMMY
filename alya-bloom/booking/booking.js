(()=> {
  const $ = id => document.getElementById(id);
  const form = $('bookingForm');
  if (!form) return;
  const api = '../api/index.php';
  const unit = $('unit'), doctor = $('doctor'), date = $('visitDate'), room = $('room');
  const patientType = $('patientType');
  let selectedPatient = null;
  let schedules = [];

  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const showStatus = (message, type='info') => {
    const el = $('apiStatus');
    el.className = 'demo-notice api-status ' + type;
    el.innerHTML = '<span class="demo-dot"></span><div><strong>' + (type==='error'?'Ada kendala':'Informasi reservasi') + '</strong><br><span>' + escapeHtml(message) + '</span></div>';
  };
  const request = async (action, params={}, method='GET', body=null) => {
    const url = new URL(api, window.location.href);
    url.searchParams.set('action', action);
    Object.entries(params).forEach(([key,value]) => { if(value!==undefined && value!==null && value!=='') url.searchParams.set(key,value); });
    const response = await fetch(url.toString(), {
      method,
      headers: body ? {'Content-Type':'application/json','Accept':'application/json'} : {'Accept':'application/json'},
      body: body ? JSON.stringify(body) : undefined,
      credentials:'same-origin'
    });
    const raw = await response.text();
    let data;
    try { data = JSON.parse(raw); }
    catch {
      const preview = raw.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim().slice(0,180);
      throw new Error('Backend tidak mengirim JSON (HTTP '+response.status+'). '+(preview || 'Periksa URL endpoint dan error PHP.'));
    }
    if (!response.ok) {
      const details = data.errors ? Object.values(data.errors).join(' · ') : '';
      throw new Error([data.message || 'Request gagal.', details].filter(Boolean).join(' '));
    }
    return data;
  };
  const rowsFrom = response => Array.isArray(response) ? response : (Array.isArray(response?.data) ? response.data : []);
  const formatDate = value => {
    if(!value) return 'Belum dipilih';
    return new Intl.DateTimeFormat('id-ID',{day:'numeric',month:'long',year:'numeric'}).format(new Date(value+'T00:00:00'));
  };
  const chosenSchedule = () => form.querySelector('input[name="schedule"]:checked');
  const updateSummary = () => {
    $('summaryUnit').textContent = unit.selectedOptions[0]?.textContent || 'Belum dipilih';
    $('summaryDoctor').textContent = doctor.selectedOptions[0]?.textContent || 'Belum dipilih';
    $('summaryDate').textContent = formatDate(date.value);
    $('summarySchedule').textContent = chosenSchedule()?.value.replace('-', ' – ') || 'Belum dipilih';
    $('summaryRoom').textContent = room.value ? room.selectedOptions[0].textContent : 'Ditentukan klinik';
  };
  const resetSelect = (element,label) => { element.innerHTML='<option value="">'+escapeHtml(label)+'</option>'; };

  const loadUnits = async () => {
    resetSelect(unit,'Memuat layanan…');
    const rows=rowsFrom(await request('units'));
    resetSelect(unit,rows.length?'Pilih layanan':'Tidak ada poli tersedia');
    rows.forEach(item=>{
      const option=document.createElement('option');
      option.value=item.kodepos;
      option.textContent=item.namapost || item.kodepos;
      unit.appendChild(option);
    });
    if(!rows.length) showStatus('SIM Klinik belum mengembalikan daftar poli. Minta vendor memeriksa master unit untuk kode cabang SKI.','error');
    else showStatus('Terhubung. Daftar poli berhasil dimuat dari SIM Klinik.');
  };

  const loadDoctorsAndRooms = async () => {
    resetSelect(doctor,'Memuat dokter…');
    doctor.disabled=true;
    resetSelect(room,'Biarkan klinik menentukan ruang');
    $('scheduleOptions').innerHTML='<p class="field-hint">Pilih dokter dan tanggal untuk melihat jadwal praktik.</p>';
    schedules=[];
    updateSummary();
    if(!unit.value) return;
    const [doctorResult,roomResult]=await Promise.all([
      request('doctors',{poli:unit.value}),
      request('rooms',{poli:unit.value}).catch(error=>({roomError:error.message,data:[]}))
    ]);
    const doctors=rowsFrom(doctorResult);
    resetSelect(doctor,doctors.length?'Pilih dokter':'Belum ada dokter di poli ini');
    doctors.forEach(item=>{
      const option=document.createElement('option');
      option.value=item.id;
      option.dataset.code=item.kodokter || '';
      option.textContent=item.nadokter || 'Dokter';
      doctor.appendChild(option);
    });
    doctor.disabled=!doctors.length;
    const rooms=rowsFrom(roomResult);
    rooms.filter(item=>Number(item.status)===1).forEach(item=>{
      const option=document.createElement('option');
      option.value=item.id;
      option.textContent=item.namaruang || item.description || 'Ruang praktik';
      room.appendChild(option);
    });
    const roomDetails=room.closest('details');
    if(roomDetails) roomDetails.hidden=!rooms.length;
    if(roomResult.roomError) console.warn('Daftar ruang tidak tersedia:',roomResult.roomError);
    updateSummary();
  };

  const loadSchedules = async () => {
    const doctorOption=doctor.selectedOptions[0];
    $('scheduleOptions').innerHTML='<p class="field-hint">Memuat jadwal praktik…</p>';
    schedules=[];
    if(!unit.value || !doctor.value || !date.value) {
      $('scheduleOptions').innerHTML='<p class="field-hint">Pilih layanan, dokter, dan tanggal untuk melihat jadwal.</p>';
      updateSummary(); return;
    }
    const rows=rowsFrom(await request('schedules',{doctor_code:doctorOption.dataset.code,poli:unit.value,date:date.value}));
    schedules=rows.filter(item=>{
      if(Number(item.status)!==1 || !item.jammulai || !item.jamselesai) return false;
      return !(Number(item.quota_pasien)>0 && Number(item.sisa_kuota)<=0);
    });
    if(!schedules.length) {
      const statusZero=rows.some(item=>Number(item.status)!==1);
      $('scheduleOptions').innerHTML='<p class="field-hint">'+(statusZero?'Dokter tidak praktik pada tanggal ini.':'Tidak ada jadwal atau kuota tersedia pada tanggal ini.')+'</p>';
      updateSummary(); return;
    }
    $('scheduleOptions').innerHTML='';
    schedules.forEach((item,index)=>{
      const start=String(item.jammulai).slice(0,5), end=String(item.jamselesai).slice(0,5);
      const option=document.createElement('label');
      option.className='schedule-option';
      const quota=Number(item.quota_pasien)===0?'Kuota tidak dibatasi':'Sisa kuota: '+(item.sisa_kuota ?? 0);
      option.innerHTML='<input type="radio" name="schedule" value="'+escapeHtml(start+'-'+end)+'" '+(index===0?'required':'')+'><span><strong>'+escapeHtml(start+' – '+end)+'</strong><small>'+escapeHtml(quota)+'</small></span>';
      option.querySelector('input').addEventListener('change',updateSummary);
      $('scheduleOptions').appendChild(option);
    });
    updateSummary();
  };

  const togglePatientType = () => {
    const existing=patientType.value==='existing';
    $('existingPatientTools').hidden=!existing;
    $('newPatientFields').hidden=existing;
    $('patientName').required=!existing;
    selectedPatient=null;
    resetSelect($('patientMatches'),'Cari pasien terlebih dahulu');
    $('patientLookupNote').textContent=existing
      ? 'Masukkan nomor WhatsApp, lalu cari data rekam medis pasien.'
      : 'Pasien baru: isi nama dan nomor WhatsApp. Data lain dapat dilengkapi secara opsional.';
  };

  const findPatient = async () => {
    const phone=$('phone').value.trim();
    if(!phone) throw new Error('Masukkan nomor WhatsApp terlebih dahulu.');
    $('findPatient').disabled=true;
    try {
      const rows=rowsFrom(await request('patient-search',{key:'handphone',value:phone}));
      const select=$('patientMatches');
      resetSelect(select,rows.length?'Pilih data pasien':'Pasien tidak ditemukan');
      rows.forEach(item=>{
        const option=document.createElement('option');
        option.value=item.rekmed;
        option.textContent=(item.namapas||'Pasien')+' · '+(item.rekmed||'');
        select.appendChild(option);
      });
      if(!rows.length) showStatus('Data tidak ditemukan. Periksa nomor WhatsApp atau pilih status pasien baru.');
      else showStatus('Ditemukan '+rows.length+' data. Pilih pasien yang sesuai.');
    } finally { $('findPatient').disabled=false; }
  };

  const selectPatient = async () => {
    const rekmed=$('patientMatches').value;
    selectedPatient=null;
    if(!rekmed) return;
    const result=await request('patient-detail',{rekmed});
    selectedPatient=result.data || result;
    $('patientLookupNote').textContent='Pasien terpilih: '+(selectedPatient.namapas||rekmed)+'. Data identitas akan diambil dari rekam medis SIM Klinik.';
  };

  const submitBooking = async event => {
    event.preventDefault();
    if(!form.reportValidity()) return;
    const schedule=chosenSchedule();
    if(!schedule) { showStatus('Pilih jadwal praktik yang tersedia terlebih dahulu.','error'); return; }
    if(patientType.value==='existing' && !selectedPatient) { showStatus('Cari dan pilih data pasien lama terlebih dahulu.','error'); return; }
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
      const response=await request('booking',{},'POST',payload);
      const booking=response.data || response;
      const details=[
        ['Nomor reservasi',booking.noreservasi || '-'],
        ['Nomor antrean',booking.nomor_antrian_str || '-'],
        ['Layanan',unit.selectedOptions[0].textContent],
        ['Dokter',doctor.selectedOptions[0].textContent],
        ['Tanggal',formatDate(date.value)],
        ['Jam praktik',schedule.value.replace('-', ' – ')],
        ['Nama pasien',booking.namapas || selectedPatient?.namapas || $('patientName').value || '-']
      ];
      $('dialogDetails').innerHTML=details.map(([key,value])=>'<div><strong>'+escapeHtml(key)+':</strong> '+escapeHtml(value)+'</div>').join('');
      $('demoDialog').showModal();
      showStatus('Reservasi berhasil tercatat di SIM Klinik.');
    } catch(error) {
      showStatus(error.message,'error');
    } finally {
      button.disabled=false;
      button.querySelector('.btn-label').textContent='Lanjutkan reservasi';
    }
  };

  const now=new Date();
  date.min=new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10);
  date.value=date.min;
  unit.addEventListener('change',()=>loadDoctorsAndRooms().catch(error=>showStatus(error.message,'error')));
  doctor.addEventListener('change',()=>loadSchedules().catch(error=>showStatus(error.message,'error')));
  date.addEventListener('change',()=>loadSchedules().catch(error=>showStatus(error.message,'error')));
  [unit,doctor,date,room].forEach(element=>element.addEventListener('change',updateSummary));
  patientType.addEventListener('change',togglePatientType);
  $('findPatient').addEventListener('click',()=>findPatient().catch(error=>showStatus(error.message,'error')));
  $('patientMatches').addEventListener('change',()=>selectPatient().catch(error=>showStatus(error.message,'error')));
  form.addEventListener('submit',submitBooking);
  $('closeDialog').addEventListener('click',()=>$('demoDialog').close());
  togglePatientType();
  updateSummary();
  loadUnits().catch(error=>showStatus(error.message,'error'));
})();
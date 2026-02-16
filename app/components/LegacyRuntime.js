"use client";
import { useEffect } from 'react';

export default function LegacyRuntime(){
  useEffect(()=>{
    // Helpers
    const $ = (s,root=document)=>root.querySelector(s);
    const $$ = (s,root=document)=>Array.from(root.querySelectorAll(s));

    // tracked timers/RAFs to avoid stale callbacks between runs
    const _trackedTimers = new Set();
    const _trackedRafs = new Set();
    function trackTimer(id){ if (id != null) _trackedTimers.add(id); return id; }
    function clearTrackedTimers(){ for (const id of _trackedTimers){ try{ clearTimeout(id); clearInterval(id); }catch(e){} } _trackedTimers.clear(); }
    function trackRaf(id){ if (id != null) _trackedRafs.add(id); return id; }
    function clearTrackedRafs(){ for (const id of _trackedRafs){ try{ cancelAnimationFrame(id); }catch(e){} } _trackedRafs.clear(); }

    // State
    const totalSteps = 5;
    const state = {
      step:0,
      passed: new Array(totalSteps).fill(false),
      otp:{code:null,expires:0,attempts:3,cooldown:0,resendAvailable:true,interval:null},
      typing:{phrase:'NEVER_TRUST_THE_CLOUD',attempts:2,timer:null,timeLeft:0},
      quiz:{attempts:2},
      glitchTimer:null,
      alertActive:false,
    };

    let activeCleanup = null;
    let _lastFocusedBeforeOpen = null;
    let _lastClickedFileLink = null;

    // UI refs
    const fileLinks = $$('.file-link');
    const wizard = $('#wizard');
    const modalInner = wizard ? wizard.querySelector('.modal-inner') : null;
    const wizardContent = $('#wizard-content');
    const stepCurrent = $('#step-current');
    const stepTotal = $('#step-total');
    const prevBtn = $('#prev-btn');
    const nextBtn = $('#next-btn');
    const closeBtn = $('#close-wizard');
    const glitchContainer = $('#glitch-container');
    const payoffWrap = $('#payoff-wrap');
    const payoffVideo = $('#payoff-video');
    const bgAudio = $('#bg-audio');

    if (stepTotal) stepTotal.textContent = String(totalSteps);

    // per-run cleanup
    function cleanupStep(){ if (typeof activeCleanup === 'function') try{ activeCleanup(); }catch(e){} activeCleanup = null; }

    function resetState(){
      try{ cleanupStep(); }catch(e){}
      clearTrackedTimers(); clearTrackedRafs();
      if (state.otp.interval){ try{ clearInterval(state.otp.interval); }catch(e){} state.otp.interval = null; }
      state.otp.code = null; state.otp.expires = 0; state.otp.attempts = 3; state.otp.resendAvailable = true;
      if (state.typing.timer){ try{ clearInterval(state.typing.timer); }catch(e){} state.typing.timer = null; }
      state.typing.attempts = 2; state.typing.timeLeft = 0;
      state.quiz.attempts = 2;
      state.alertActive = false;
      try{ stopGlitches(); }catch(e){}
    }

    // Focus trap inside modal
    function trapFocus(e){
      if (!wizard || wizard.classList.contains('hidden')) return;
      const focusable = $$('a[href],button:not([disabled]),input,textarea,select,[tabindex]:not([tabindex="-1"])', wizard).filter(el=>el.offsetParent!==null);
      if (!focusable.length) return;
      const first = focusable[0]; const last = focusable[focusable.length-1];
      if (e.key === 'Tab'){
          if (e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); }
          else if (!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); }
      } else if (e.key === 'Escape'){
          e.preventDefault(); closeWizard(); }
    }

    function openWizard(){
      _lastFocusedBeforeOpen = (document.activeElement && document.activeElement instanceof HTMLElement) ? document.activeElement : null;
      resetState();
      if (wizard){ wizard.classList.remove('hidden'); wizard.setAttribute('aria-hidden','false'); }
      state.step = 0; state.passed.fill(false);
      renderStep();
      if (modalInner && typeof modalInner.focus === 'function') modalInner.focus();
      document.addEventListener('keydown', trapFocus);
      startGlitches();
    }

    function closeWizard(){
      if (wizard){ wizard.classList.add('hidden'); wizard.setAttribute('aria-hidden','true'); }
      cleanupStep(); document.removeEventListener('keydown', trapFocus);
      stopGlitches(); if (payoffWrap){ payoffWrap.classList.add('hidden'); payoffWrap.setAttribute('aria-hidden','true'); }
      try{ if (payoffVideo) payoffVideo.pause(); }catch(e){}
      try{
          if (_lastFocusedBeforeOpen && typeof _lastFocusedBeforeOpen.focus === 'function'){
              _lastFocusedBeforeOpen.focus();
          } else if (_lastClickedFileLink && typeof _lastClickedFileLink.focus === 'function'){
              _lastClickedFileLink.focus();
          } else {
              const first = document.querySelector('.file-link'); if (first) first.focus();
          }
      }catch(e){ try{ const first = document.querySelector('.file-link'); if (first) first.focus(); }catch(e){} }
      _lastFocusedBeforeOpen = null;
      resetState();
    }

    // attach click handlers to each discovered file
    const fileLinkHandlers = [];
    fileLinks.forEach(el=>{
      const handler = (e)=>{ e.preventDefault(); _lastClickedFileLink = el; try { if (bgAudio) bgAudio.play().catch(()=>{}); } catch (err) {} openWizard(); };
      el.addEventListener('click', handler);
      fileLinkHandlers.push({el, handler});
    });

    if (closeBtn) closeBtn.addEventListener('click', closeWizard);

    // Try fullscreen helper
    function tryEnterFullscreen(){
      try {
          if (payoffWrap && payoffWrap.requestFullscreen) return payoffWrap.requestFullscreen();
          if (payoffVideo && payoffVideo.requestFullscreen) return payoffVideo.requestFullscreen();
          if (payoffVideo && payoffVideo.webkitRequestFullscreen) return payoffVideo.webkitRequestFullscreen();
          if (payoffVideo && payoffVideo.msRequestFullscreen) return payoffVideo.msRequestFullscreen();
      } catch (e) {}
      return null;
    }

    // prev/next handlers
    const prevHandler = ()=>{ if (state.alertActive) return; if (state.step>0){ cleanupStep(); state.step--; renderStep(); } };
    const nextHandler = ()=>{ if (state.alertActive) return; if (!state.passed[state.step]) return; cleanupStep(); if (state.step < totalSteps-1){ state.step++; renderStep(); } else { tryEnterFullscreen(); runFinalScanAndPayoff(); } };
    if (prevBtn) prevBtn.addEventListener('click', prevHandler);
    if (nextBtn) nextBtn.addEventListener('click', nextHandler);

    // render step content
    function renderStep(){
      if (stepCurrent) stepCurrent.textContent = String(state.step+1);
      if (prevBtn) prevBtn.disabled = state.step===0;
      if (nextBtn) nextBtn.disabled = !state.passed[state.step];
      if (wizardContent) wizardContent.innerHTML = '';

      switch(state.step){
          case 0: renderScanStep(); break;
          case 1: renderOtpStep(); break;
          case 2: renderSliderStep(); break;
          case 3: renderTypingStep(); break;
          case 4: renderQuizStep(); break;
      }
    }

    // Step 0: progress scan timer
    function renderScanStep(){
      if (!wizardContent) return;
      const wrap = document.createElement('div'); wrap.className='scan-wrap';
      wrap.innerHTML = `<div class="line">Initializing system scan...</div><div style="height:8px"></div><div class="scan-bar" aria-hidden="true"><i></i></div><div class="line info" style="margin-top:10px">Please wait while integrity check completes.</div>`;
      wizardContent.appendChild(wrap);
      const bar = wrap.querySelector('.scan-bar > i');
      let start = performance.now(); const duration = 4800; // 4.8s
      let raf = null;
      function tick(now){ const pct = Math.min(1,(now-start)/duration); if (bar) bar.style.width = (pct*100)+'%'; if (pct<1) raf = requestAnimationFrame(tick); else { state.passed[0]=true; if (nextBtn) nextBtn.disabled=false; activeCleanup=null; } }
      raf = requestAnimationFrame(tick);
      trackRaf(raf);
      activeCleanup = ()=>{ if (raf) cancelAnimationFrame(raf); };
    }

    // Step 1: fake OTP inbox
    function renderOtpStep(){
      if (!wizardContent) return;
      const container = document.createElement('div');
      container.innerHTML = `
          <div class="line">A one-time passcode has been delivered to your secure inbox. Expires in <span id="otp-count">45</span>s</div>
          <div class="inbox" id="fake-inbox" role="list" aria-label="Fake inbox"></div>
          <div style="height:8px"></div>
          <label class="line">Enter code: <input id="otp-input" type="text" inputmode="numeric" maxlength="6" style="padding:8px;margin-left:8px;border-radius:6px;background:#00150a;border:1px solid rgba(0,255,65,0.06);color:var(--accent)" /></label>
          <div style="display:flex;gap:8px;margin-top:8px"><button id="otp-submit" class="btn primary">Submit</button><button id="otp-resend" class="btn secondary">Resend</button><div id="otp-feedback" class="line" style="margin-left:8px"></div></div>
      `;
      wizardContent.appendChild(container);

      const inbox = $('#fake-inbox', container);
      const otpCount = $('#otp-count', container);
      const otpInput = $('#otp-input', container);
      const otpSubmit = $('#otp-submit', container);
      const otpResend = $('#otp-resend', container);
      const otpFeedback = $('#otp-feedback', container);

      function generate(){
        const arr = new Uint32Array(1); window.crypto.getRandomValues(arr); const code = String((arr[0] % 900000) + 100000);
        state.otp.code = code; state.otp.expires = Date.now() + 45000; state.otp.attempts = 3; state.otp.resendAvailable=false;
        const mail = document.createElement('div'); mail.className='mail-item'; mail.innerHTML = `<div style="font-size:12px;color:#9ff7ff">From: auth@matrix.local</div><div style="margin-top:6px">Your verification code: <span class="code" role="text">${code}</span></div>`;
        if (inbox) inbox.prepend(mail);
        if (state.otp.interval) clearInterval(state.otp.interval);
        state.otp.interval = setInterval(()=>{ const remain = Math.max(0, Math.ceil((state.otp.expires - Date.now())/1000)); if (otpCount) otpCount.textContent = String(remain); if (remain<=0){ clearInterval(state.otp.interval); if (otpFeedback) otpFeedback.textContent='Code expired. Use resend.'; if (otpResend) otpResend.disabled=false; state.otp.resendAvailable=true; } }, 250);
        if (otpResend) { otpResend.disabled = true; trackTimer(setTimeout(()=>{ otpResend.disabled=false; state.otp.resendAvailable=true; }, 5000)); }
      }

      generate(); if (otpInput) otpInput.focus();

      const onSubmit = ()=>{
        const val = (otpInput && otpInput.value||'').trim(); if (!val){ if (otpFeedback) otpFeedback.textContent='Enter the 6-digit code.'; return; }
        if (Date.now() > state.otp.expires){ if (otpFeedback) otpFeedback.textContent='Code expired. Click resend.'; return; }
        if (val === state.otp.code){ state.passed[1]=true; if (nextBtn) nextBtn.disabled=false; if (otpFeedback) otpFeedback.textContent='Code accepted.'; } else { state.otp.attempts--; if (state.otp.attempts>0){ if (otpFeedback) otpFeedback.textContent=`Incorrect. Attempts left: ${state.otp.attempts}`; } else { if (otpFeedback) otpFeedback.textContent='Too many attempts. Cooling down...'; if (otpSubmit) otpSubmit.disabled=true; if (otpResend) otpResend.disabled=true; trackTimer(setTimeout(()=>{ if (otpSubmit) otpSubmit.disabled=false; generate(); if (otpFeedback) otpFeedback.textContent='New code sent.'; }, 10000)); } }
      };

      const onResend = ()=>{ if (!state.otp.resendAvailable) return; generate(); if (otpFeedback) otpFeedback.textContent='Resent.'; if (otpInput) { otpInput.value=''; otpInput.focus(); } };

      if (otpSubmit) otpSubmit.addEventListener('click', onSubmit);
      if (otpResend) otpResend.addEventListener('click', onResend);

      activeCleanup = ()=>{ if (state.otp.interval) clearInterval(state.otp.interval); if (otpSubmit) otpSubmit.removeEventListener('click', onSubmit); if (otpResend) otpResend.removeEventListener('click', onResend); };
    }

    // Step 2: humanity slider
    function renderSliderStep(){
      if (!wizardContent) return;
      const wrap = document.createElement('div'); wrap.className='human-slider';
      wrap.innerHTML = `<div class="line">Prove humanity: slide to 100% and hold briefly.</div><input id="human-slider" type="range" min="0" max="100" value="0" /><div class="line" id="human-feedback"></div>`;
      wizardContent.appendChild(wrap);
      const slider = $('#human-slider', wrap); const feedback = $('#human-feedback', wrap);
      let holdTimer = null;
      const onInput = (e)=>{ if (!slider || !feedback) return; feedback.textContent = `Progress: ${slider.value}%`; if (parseInt(slider.value,10)===100){ holdTimer = trackTimer(setTimeout(()=>{ state.passed[2]=true; if (nextBtn) nextBtn.disabled=false; if (feedback) feedback.textContent='Humanity confirmed.'; }, 600)); } else { if (holdTimer){ clearTimeout(holdTimer); holdTimer=null; } } };
      if (slider) slider.addEventListener('input', onInput);
      if (feedback) feedback.textContent='Use arrow keys or drag. Press End to jump to 100.';
      activeCleanup = ()=>{ if (holdTimer) clearTimeout(holdTimer); if (slider) slider.removeEventListener('input', onInput); };
    }

    // Step 3: typing challenge
    function renderTypingStep(){
      if (!wizardContent) return;
      const wrap = document.createElement('div'); wrap.className='typing-challenge';
      const phrase = state.typing.phrase;
      wrap.innerHTML = `<div class="line">Type the following phrase exactly (case-sensitive) within <span id="typing-time">20</span>s:</div><div class="phrase" id="target-phrase">${phrase}</div><input id="typing-input" type="text" aria-label="Typing challenge input" style="padding:10px;border-radius:6px;background:#00150a;border:1px solid rgba(0,255,65,0.04);color:var(--accent)" /><div style="display:flex;gap:8px"><button id="typing-start" class="btn primary">Start</button><button id="typing-submit" class="btn secondary" disabled>Submit</button><div id="typing-feedback" class="line"></div></div>`;
      wizardContent.appendChild(wrap);
      const timeEl = $('#typing-time', wrap); const input = $('#typing-input', wrap); const startBtn = $('#typing-start', wrap); const submitBtn = $('#typing-submit', wrap); const feedback = $('#typing-feedback', wrap);
      let timer = null; let timeLeft = 20;
      function tick(){ timeLeft--; if (timeEl) timeEl.textContent = String(timeLeft); if (timeLeft<=0){ clearInterval(timer); if (feedback) feedback.textContent='Time expired.'; if (submitBtn) submitBtn.disabled=true; if (startBtn) startBtn.disabled=false; state.typing.attempts--; if (state.typing.attempts<=0){ if (feedback) feedback.textContent='Attempts exhausted. Wait 12s to retry.'; trackTimer(setTimeout(()=>{ state.typing.attempts=2; if (feedback) feedback.textContent='You may try again.'; },12000)); } } }

      const onStart = ()=>{ if (startBtn) startBtn.disabled=true; if (submitBtn) submitBtn.disabled=false; if (input) input.value=''; if (input) input.focus(); timeLeft=20; if (timeEl) timeEl.textContent=String(timeLeft); timer = trackTimer(setInterval(tick,1000)); };
      const onSubmit = ()=>{ clearInterval(timer); const val = (input && input.value) || ''; if (val === phrase){ state.passed[3]=true; if (nextBtn) nextBtn.disabled=false; if (feedback) feedback.textContent='Correct.'; } else { state.typing.attempts--; if (feedback) feedback.textContent=`Incorrect. Attempts left: ${state.typing.attempts}`; if (state.typing.attempts<=0){ if (feedback) feedback.textContent='No attempts left. Cooling down 12s.'; if (submitBtn) submitBtn.disabled=true; trackTimer(setTimeout(()=>{ state.typing.attempts=2; if (feedback) feedback.textContent='Retry available.'; if (startBtn) startBtn.disabled=false; },12000)); } else { if (startBtn) startBtn.disabled=false; } } };

      if (startBtn) startBtn.addEventListener('click', onStart);
      if (submitBtn) submitBtn.addEventListener('click', onSubmit);

      activeCleanup = ()=>{ if (timer) clearInterval(timer); if (startBtn) startBtn.removeEventListener('click', onStart); if (submitBtn) submitBtn.removeEventListener('click', onSubmit); };
    }

    // Step 4: absurd system quiz
    function renderQuizStep(){
      if (!wizardContent) return;
      const qData = [
          {q:'Which protocol is imaginary?', opts:['HTTP','SMTP','FOO-TCP'], a:2},
          {q:'Select the true statement:', opts:['The matrix breathes','Packets dream','Clouds taste like bytes'], a:1},
          {q:'Best way to load secrets?', opts:['/stash','/brew','/nowhere'], a:2}
      ];
      const wrap = document.createElement('div'); wrap.className='quiz';
      wrap.innerHTML = `<div class="line">Answer at least 2/3 to pass:</div><form id="quiz-form"></form><div style="margin-top:8px"><button id="quiz-submit" class="btn primary">Submit</button><div id="quiz-feedback" class="line"></div></div>`;
      wizardContent.appendChild(wrap);
      const form = $('#quiz-form', wrap);
      qData.forEach((qd,idx)=>{ const div = document.createElement('div'); div.className='quiz-q'; div.innerHTML = `<div style="font-weight:700">Q${idx+1}: ${qd.q}</div>` + qd.opts.map((o,i)=>`<label style="display:block;margin-top:6px"><input type="radio" name="q${idx}" value="${i}" /> ${o}</label>`).join(''); form.appendChild(div); });
      const submit = $('#quiz-submit', wrap); const feedback = $('#quiz-feedback', wrap);
      const onSubmit = (e)=>{ e.preventDefault(); const data = new FormData(form); let correct=0; for (let i=0;i<qData.length;i++){ const v = data.get('q'+i); if (v!==null && Number(v)===qData[i].a) correct++; }
          if (correct>=2){ state.passed[4]=true; if (nextBtn) nextBtn.disabled=false; if (feedback) feedback.textContent=`Passed (${correct}/3).`; } else { state.quiz.attempts--; if (state.quiz.attempts>0){ if (feedback) feedback.textContent=`Failed (${correct}/3). Attempts left: ${state.quiz.attempts}`; } else { if (feedback) feedback.textContent='Failed too many times. Cooling down 12s.'; if (submit) submit.disabled=true; trackTimer(setTimeout(()=>{ state.quiz.attempts=2; if (submit) submit.disabled=false; if (feedback) feedback.textContent='Retry available.'; },12000)); } } };
      if (submit) submit.addEventListener('click', onSubmit);
      activeCleanup = ()=>{ if (submit) submit.removeEventListener('click', onSubmit); };
    }

    // Final scan and payoff
    function runFinalScanAndPayoff(){
      if (!wizardContent) return;
      wizardContent.innerHTML = `<div class="line">Finalizing access... performing final scan.</div><div style="height:8px"></div><div class="scan-bar" aria-hidden="true"><i></i></div>`;
      const bar = wizardContent.querySelector('.scan-bar > i'); let start=performance.now(); const duration=2600; function tick(now){ const pct = Math.min(1,(now-start)/duration); if (bar) bar.style.width=(pct*100)+'%'; if (pct<1) trackRaf(requestAnimationFrame(tick)); else { if (wizard) wizard.classList.add('hidden'); if (payoffWrap) { payoffWrap.classList.remove('hidden'); payoffWrap.setAttribute('aria-hidden','false'); } try { if (bgAudio) bgAudio.pause(); } catch (e) {} try{ if (payoffVideo) payoffVideo.play().catch(()=>{}); }catch(e){} try{ const p = payoffVideo; if (p && p.requestFullscreen){ p.requestFullscreen().catch(()=>{}); } else if (p && p.webkitRequestFullscreen){ p.webkitRequestFullscreen(); } else if (p && p.msRequestFullscreen){ p.msRequestFullscreen(); } }catch(e){} } }
      trackRaf(requestAnimationFrame(tick));
    }

    // Glitch popups with mandatory timed alert behavior
    function spawnGlitch(){
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      state.alertActive = true;
      if (prevBtn) prevBtn.disabled = true;
      if (nextBtn) nextBtn.disabled = true;
      const g = document.createElement('div'); g.className='glitch';
      const texts = ['WARNING: Integrity check failed','GLITCH: 0xDEADBEEF','ALERT: packet loss detected','INTRUSION: simulated'];
      const text = texts[Math.floor(Math.random()*texts.length)];
      const msg = document.createElement('span'); msg.textContent = text + ' — Click to acknowledge (';
      const count = document.createElement('strong'); count.textContent = '6'; count.style.margin='0 4px';
      const closeLabel = document.createElement('span'); closeLabel.textContent = 's)';
      msg.appendChild(count); msg.appendChild(closeLabel);
      g.appendChild(msg);
      const x = Math.random()*(window.innerWidth-220);
      const y = 60 + Math.random()*(window.innerHeight-160);
      g.style.left = x+'px'; g.style.top = y+'px';
      let acknowledged = false;
      function acknowledge(){ acknowledged = true; state.alertActive = false; if (prevBtn) prevBtn.disabled = state.step===0; if (nextBtn) nextBtn.disabled = !state.passed[state.step]; try{ g.remove(); }catch(e){} }
      g.addEventListener('click', (e)=>{ e.stopPropagation(); acknowledge(); });
      if (glitchContainer) glitchContainer.appendChild(g);
      let t = 6; const interval = trackTimer(setInterval(()=>{ t--; if (count) count.textContent = String(t); if (acknowledged){ clearInterval(interval); return; } if (t<=0){ clearInterval(interval); state.alertActive = false; closeWizard(); } }, 1000));
      trackTimer(setTimeout(()=>{ try{ if (g.parentNode) g.remove(); }catch(e){} }, 9000));
    }

    function startGlitches(){ stopGlitches(); state.glitchTimer = setInterval(()=>{ spawnGlitch(); }, 9000 + Math.random()*4000); trackTimer(state.glitchTimer); }
    function stopGlitches(){ if (state.glitchTimer) clearInterval(state.glitchTimer); state.glitchTimer=null; if (glitchContainer) Array.from(glitchContainer.children).forEach(c=>c.remove()); }

    // Matrix animation (requestAnimationFrame, pauses on hidden)
    let matrixInterval = null;
    let _matrixResizeHandler = null;
    function startMatrix(){
      const canvas = document.getElementById('matrix'); if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const chars = '01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン';
      const charArray=chars.split('');
      const fontSize = 14;
      canvas.width = window.innerWidth; canvas.height = window.innerHeight;
      const columns = Math.floor(canvas.width / fontSize);
      const drops = [];
      for (let x = 0; x < columns; x++) { drops[x] = 1; }
      function drawMatrix(){
        ctx.fillStyle = 'rgba(10, 10, 10, 0.05)'; ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#00ff41'; ctx.font = fontSize + 'px monospace';
        for (let i = 0; i < drops.length; i++){
          const text = charArray[Math.floor(Math.random() * charArray.length)];
          ctx.fillText(text, i * fontSize, drops[i] * fontSize);
          if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) { drops[i] = 0; }
          drops[i]++;
        }
      }
      matrixInterval = setInterval(drawMatrix, 35); trackTimer(matrixInterval);
      const onResize = ()=>{ canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
      _matrixResizeHandler = onResize;
      window.addEventListener('resize', _matrixResizeHandler);
    }
    function stopMatrix(){ try{ if (matrixInterval) clearInterval(matrixInterval); }catch(e){} matrixInterval = null; }

    // initial
    const visibilityHandler = ()=>{ try{ if (document.hidden) stopGlitches(); else if (!wizard || !wizard.classList.contains('hidden')) startGlitches(); }catch(e){} };
    const globalKeydown = (e)=>{ if (e.key === 'Escape' && wizard && !wizard.classList.contains('hidden')){ e.preventDefault(); closeWizard(); } };

    try{ document.addEventListener('visibilitychange', visibilityHandler); document.addEventListener('keydown', globalKeydown); try { if (bgAudio) bgAudio.play().catch(()=>{}); } catch (e) {} }catch(e){}

    // Start visual noise + matrix
    startMatrix();

    // Cleanup on unmount
    return ()=>{
      try{
        // remove file link handlers
        fileLinkHandlers.forEach(({el,handler})=>{ try{ el.removeEventListener('click', handler); }catch(e){} });
        // remove UI handlers
        if (prevBtn) try{ prevBtn.removeEventListener('click', prevHandler); }catch(e){}
        if (nextBtn) try{ nextBtn.removeEventListener('click', nextHandler); }catch(e){}
        if (closeBtn) try{ closeBtn.removeEventListener('click', closeWizard); }catch(e){}
        // global handlers
        try{ document.removeEventListener('visibilitychange', visibilityHandler); document.removeEventListener('keydown', globalKeydown); document.removeEventListener('keydown', trapFocus); }catch(e){}
        // stop glitches / matrix / media
        try{ stopGlitches(); }catch(e){}
        try{ stopMatrix(); }catch(e){}
        try{ if (_matrixResizeHandler) { window.removeEventListener('resize', _matrixResizeHandler); _matrixResizeHandler = null; } }catch(e){}
        try{ if (bgAudio) { bgAudio.pause(); bgAudio.currentTime = 0; } }catch(e){}
        try{ if (payoffVideo) { payoffVideo.pause(); payoffVideo.currentTime = 0; } }catch(e){}
        // clear named intervals/rafs
        try{ clearTrackedTimers(); clearTrackedRafs(); }catch(e){}
        // clear state-specific
        try{ if (state.otp.interval) clearInterval(state.otp.interval); }catch(e){}
        try{ if (state.typing.timer) clearInterval(state.typing.timer); }catch(e){}
        // remove any remaining glitch nodes
        try{ if (glitchContainer) Array.from(glitchContainer.children).forEach(c=>c.remove()); }catch(e){}
      }catch(e){}
    };
  },[]);

  return null;
}

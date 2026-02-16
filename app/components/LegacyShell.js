export default function LegacyShell(){
  return (
    <>
      <canvas className="matrix-bg" id="matrix" aria-hidden="true"></canvas>

      <div className="container">
          <div className="header">
              <h1 className="sr-only">DAIEBASHIR_LEAKS.sec</h1>
              <pre className="ascii-art" id="ascii-header" aria-hidden="true">{`██████╗  █████╗ ██╗███████╗██████╗  █████╗ ███████╗██╗  ██╗██╗██████╗ 
██╔══██╗██╔══██╗██║██╔════╝██╔══██╗██╔══██╗██╔════╝██║  ██║██║██╔══██╗
██║  ██║███████║██║█████╗  ██████╔╝███████║███████╗███████║██║██████╔╝
██║  ██║██╔══██║██║██╔══╝  ██╔══██╗██╔══██║╚════██║██╔══██║██║██╔══██╗
██████╔╝██║  ██║██║███████╗██████╔╝██║  ██║███████║██║  ██║██║██║  ██║
╚═════╝ ╚═╝  ╚═╝╚═╝╚══════╝╚═════╝ ╚═╝  ╚═╝╚══════╝╚═╝  ╚═╝╚═╝╚═╝  ╚═╝
                                                                        
██╗     ███████╗ █████╗ ██╗  ██╗███████╗
██║     ██╔════╝██╔══██╗██║ ██╔╝██╔════╝
██║     █████╗  ███████║█████╔╝ ███████╗
██║     ██╔══╝  ██╔══██║██╔═██╗ ╚════██║
███████╗███████╗██║  ██║██║  ██╗███████║
╚══════╝╚══════╝╚═╝  ╚═╝╚═╝  ╚═╝╚══════╝`}</pre>
          </div>

          <div className="section" id="leaks-list">
              <div className="line">Possible sensitive archives discovered — click a file to request verification:</div>
              <div style={{display:'flex',flexDirection:'column',gap:8,marginTop:8}}>
                  <a href="#" className="file-link" data-fname="winscp.ini" role="button" aria-haspopup="dialog" aria-controls="wizard">winscp.ini <span className="file-size">[45KB]</span></a>
                  <a href="#" className="file-link" data-fname="22m_url_login_pass_satanic_cloud.txt" role="button" aria-haspopup="dialog" aria-controls="wizard">22m_url_login_pass_satanic_cloud.txt <span className="file-size">[1.5GB]</span></a>
                  <a href="#" className="file-link" data-fname="id_rsa" role="button" aria-haspopup="dialog" aria-controls="wizard">id_rsa <span className="file-size">[1.7KB]</span></a>
                  <a href="#" className="file-link" data-fname="tumbler_ridge_incident_logs.sql" role="button" aria-haspopup="dialog" aria-controls="wizard">tumbler_ridge_incident_logs.sql <span className="file-size">[320MB]</span></a>
                  <a href="#" className="file-link" data-fname="minnesota_fraud_emails.mbox" role="button" aria-haspopup="dialog" aria-controls="wizard">minnesota_fraud_emails.mbox <span className="file-size">[890MB]</span></a>
                  <a href="#" className="file-link" data-fname="tiktok_addictive_algo_source.tar.gz" role="button" aria-haspopup="dialog" aria-controls="wizard">tiktok_addictive_algo_source.tar.gz <span className="file-size">[2.3GB]</span></a>
                  <a href="#" className="file-link" data-fname="templeos_terry_davis_full_archive.7z" role="button" aria-haspopup="dialog" aria-controls="wizard">templeos_terry_davis_full_archive.7z <span className="file-size">[800GB]</span></a>
              </div>
              <div className="line info">Restricted — verification required to access selected archive.</div>
          </div>
      </div>

      {/* Modal wizard */}
      <div id="wizard" className="modal hidden" role="dialog" aria-modal="true" aria-hidden="true" aria-labelledby="wizard-title" aria-describedby="wizard-desc">
          <div className="modal-inner" role="document" tabIndex={-1}>
              <button className="close-btn" id="close-wizard" aria-label="Close verification">×</button>
              <div className="progress-steps"><span id="step-current">1</span>/<span id="step-total">5</span></div>
              <h2 id="wizard-title">SYSTEM VERIFICATION</h2>
              <div id="wizard-desc" className="line">Restricted access detected. Complete staged identity verification to continue. All checks are performed locally for security.</div>

              <div id="wizard-content" className="wizard-content" aria-live="polite">
                  {/* step content injected by runtime */}
              </div>

              <div className="wizard-actions">
                  <button id="prev-btn" className="btn secondary" disabled>Back</button>
                  <button id="next-btn" className="btn primary" disabled>Next</button>
              </div>
          </div>
      </div>

      {/* glitch container */}
      <div id="glitch-container" aria-hidden="true"></div>

      {/* background audio (primary: compressed, fallback: full) */}
      <audio id="bg-audio" autoPlay playsInline preload="auto">
        <source src="/clubbed to death.opus" type="audio/ogg; codecs=opus" />
          Your browser does not support embedded audio.
      </audio>

      {/* payoff video (hidden until final) */}
       <div id="payoff-wrap" className="payoff hidden" aria-hidden="true">
           <video id="payoff-video" controls playsInline preload="metadata">
              <source src="/promo_reel.mp4" type="video/mp4" />
              Your browser does not support embedded video.
           </video>
       </div>
    </>
  )
}

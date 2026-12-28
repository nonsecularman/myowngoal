(() => {
  function initWhisperGuide() {
    if (document.getElementById('wgOverlay')) return;

    // 1. Inject Scoped Styles (Dark Flow Canvas matching React-Flow Workflow UI)
    const style = document.createElement('style');
    style.id = 'wg-styles';
    style.textContent = `
      .wg-nav-btn {
        border: none;
        background: transparent;
        padding: 8px 16px;
        border-radius: 999px;
        font-family: inherit;
        font-size: 0.85rem;
        font-weight: 700;
        color: #475569;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        transition: all 0.2s;
      }
      .wg-nav-btn:hover {
        background: rgba(255, 255, 255, 0.9);
        color: #17202e;
      }
      .wg-mobile-pill {
        display: none;
        align-items: center;
        gap: 5px;
        border: 1px solid rgba(100, 116, 139, 0.22);
        background: rgba(255, 255, 255, 0.85);
        color: #17202e;
        padding: 6px 11px;
        border-radius: 999px;
        font-family: inherit;
        font-size: 0.78rem;
        font-weight: 800;
        cursor: pointer;
        box-shadow: 0 4px 12px rgba(30, 41, 59, 0.06);
      }
      @media (max-width: 760px) {
        .wg-mobile-pill { display: inline-flex; }
      }

      /* Fullscreen Modal Overlay */
      .wg-overlay {
        position: fixed;
        inset: 0;
        z-index: 6000;
        background: rgba(15, 23, 42, 0.72);
        backdrop-filter: blur(14px);
        -webkit-backdrop-filter: blur(14px);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
        opacity: 0;
        visibility: hidden;
        transition: opacity 0.25s ease, visibility 0.25s ease;
      }
      .wg-overlay.open {
        opacity: 1;
        visibility: visible;
      }

      /* Dark Workflow Container */
      .wg-modal {
        width: 100%;
        max-width: 960px;
        max-height: 92dvh;
        background: #101216;
        border: 1px solid #262b34;
        border-radius: 22px;
        box-shadow: 0 30px 80px rgba(0, 0, 0, 0.65);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        color: #f1f5f9;
        transform: translateY(14px) scale(0.98);
        transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .wg-overlay.open .wg-modal {
        transform: translateY(0) scale(1);
      }

      .wg-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 14px 20px;
        border-bottom: 1px solid #1f242d;
        background: #13161c;
        gap: 12px;
      }
      .wg-title-wrap {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .wg-dot-live {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background: #34d399;
        box-shadow: 0 0 10px #34d399;
      }
      .wg-header h2 {
        font-size: 1rem;
        font-weight: 800;
        color: #f8fafc;
        letter-spacing: -0.01em;
      }
      .wg-header small {
        display: block;
        font-size: 0.74rem;
        color: #8b95a5;
      }
      .wg-close {
        width: 34px;
        height: 34px;
        border-radius: 10px;
        border: 1px solid #2b313c;
        background: #1a1e26;
        color: #cbd5e1;
        font-size: 1rem;
        cursor: pointer;
        display: grid;
        place-items: center;
        transition: all 0.2s;
      }
      .wg-close:hover {
        background: #272d38;
        color: #fff;
      }

      /* Scrollable React-Flow Canvas */
      .wg-canvas-scroll {
        position: relative;
        overflow-x: auto;
        overflow-y: auto;
        background-color: #101216;
        background-image: radial-gradient(#242933 1px, transparent 1px);
        background-size: 22px 22px;
        -webkit-overflow-scrolling: touch;
      }
      .wg-stage {
        position: relative;
        width: 900px;
        height: 468px;
        margin: 0 auto;
      }
      .wg-svg {
        position: absolute;
        inset: 0;
        width: 900px;
        height: 468px;
        pointer-events: none;
      }
      .wg-dash-anim {
        stroke-dasharray: 7 6;
        animation: wgDashFlow 1.4s linear infinite;
      }
      @keyframes wgDashFlow {
        to { stroke-dashoffset: -26; }
      }

      /* Main Workflow Nodes */
      .wg-node {
        position: absolute;
        width: 250px;
        height: 96px;
        background: #171a21;
        border: 1px solid #2a303b;
        border-radius: 14px;
        padding: 13px 15px;
        cursor: pointer;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
        user-select: none;
      }
      .wg-node:hover {
        transform: translateY(-2px);
        border-color: #4b5563;
      }
      .wg-node.active {
        border-color: #34d399;
        box-shadow: 0 0 0 2px rgba(52, 211, 153, 0.22), 0 12px 28px rgba(0, 0, 0, 0.45);
      }
      .wg-node.amber.active {
        border-color: #f59e0b;
        box-shadow: 0 0 0 2px rgba(245, 158, 11, 0.22), 0 12px 28px rgba(0, 0, 0, 0.45);
      }
      .wg-node.indigo.active {
        border-color: #818cf8;
        box-shadow: 0 0 0 2px rgba(129, 140, 248, 0.22), 0 12px 28px rgba(0, 0, 0, 0.45);
      }

      .wg-node-top {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .wg-badge-ico {
        width: 28px;
        height: 28px;
        border-radius: 8px;
        display: grid;
        place-items: center;
        font-size: 0.82rem;
        font-weight: 800;
        flex-shrink: 0;
      }
      .wg-badge-ico.green {
        background: rgba(52, 211, 153, 0.14);
        color: #34d399;
        border: 1px solid rgba(52, 211, 153, 0.3);
      }
      .wg-badge-ico.amber {
        background: rgba(245, 158, 11, 0.15);
        color: #fbbf24;
        border: 1px solid rgba(245, 158, 11, 0.35);
      }
      .wg-badge-ico.muted {
        background: rgba(148, 163, 184, 0.12);
        color: #94a3b8;
        border: 1px solid rgba(148, 163, 184, 0.26);
      }

      .wg-node-titles {
        flex: 1;
        min-width: 0;
      }
      .wg-node-titles strong {
        display: block;
        font-size: 0.9rem;
        font-weight: 700;
        color: #f8fafc;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .wg-node-titles span {
        display: block;
        font-size: 0.72rem;
        color: #8b95a5;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .wg-pct {
        font-family: 'Space Grotesk', monospace;
        font-size: 0.74rem;
        font-weight: 700;
        color: #94a3b8;
      }

      .wg-bar-track {
        width: 100%;
        height: 4px;
        border-radius: 999px;
        background: #252b36;
        overflow: hidden;
      }
      .wg-bar-fill {
        height: 100%;
        border-radius: 999px;
      }
      .wg-bar-fill.green { background: #34d399; }
      .wg-bar-fill.amber { background: #f59e0b; }
      .wg-bar-fill.indigo { background: #818cf8; }

      /* Sub Feature Nodes */
      .wg-subnode {
        position: absolute;
        height: 42px;
        background: #14181f;
        border: 1px solid #26313a;
        border-radius: 10px;
        padding: 0 13px;
        display: flex;
        align-items: center;
        gap: 9px;
        font-size: 0.78rem;
        font-weight: 600;
        color: #dbe3ee;
        cursor: pointer;
        transition: all 0.2s;
        user-select: none;
      }
      .wg-subnode:hover {
        background: #1b2029;
        border-color: #475569;
      }
      .wg-subnode.green { border-color: rgba(52, 211, 153, 0.32); }
      .wg-subnode.amber { border-style: dashed; border-color: rgba(245, 158, 11, 0.45); }
      .wg-subnode.muted { border-style: dashed; border-color: #333a47; color: #94a3b8; }
      .wg-subnode.active {
        border-style: solid;
        border-color: #34d399;
        color: #fff;
        background: #1c242c;
      }

      .wg-chk {
        width: 18px;
        height: 18px;
        border-radius: 5px;
        display: grid;
        place-items: center;
        font-size: 0.7rem;
        font-weight: 800;
        flex-shrink: 0;
      }
      .wg-chk.green { background: #34d399; color: #0b1410; }
      .wg-chk.amber { border: 1.5px solid #f59e0b; color: #fbbf24; }
      .wg-chk.muted { border: 1.5px solid #475569; color: #94a3b8; }

      .wg-watermark {
        position: absolute;
        right: 16px;
        bottom: 10px;
        font-size: 0.72rem;
        font-weight: 700;
        color: #64748b;
        letter-spacing: 0.03em;
        pointer-events: none;
      }

      /* Mobile Swipe Hint */
      .wg-swipe-hint {
        display: none;
        text-align: center;
        font-size: 0.72rem;
        color: #94a3b8;
        padding: 6px;
        background: #14171e;
        border-bottom: 1px solid #1f242d;
      }
      @media (max-width: 900px) {
        .wg-swipe-hint { display: block; }
      }

      /* Interactive Bottom Inspector Bar */
      .wg-inspector {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 14px;
        flex-wrap: wrap;
        padding: 14px 20px;
        background: #141820;
        border-top: 1px solid #222731;
      }
      .wg-insp-text {
        flex: 1;
        min-width: 220px;
      }
      .wg-insp-text strong {
        display: block;
        font-size: 0.9rem;
        color: #f8fafc;
        margin-bottom: 3px;
      }
      .wg-insp-text p {
        font-size: 0.8rem;
        color: #94a3b8;
        line-height: 1.45;
      }
      .wg-insp-actions {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .wg-try-btn {
        border: none;
        background: linear-gradient(135deg, #10b981, #0d9488);
        color: #fff;
        font-family: inherit;
        font-size: 0.82rem;
        font-weight: 700;
        padding: 9px 16px;
        border-radius: 10px;
        cursor: pointer;
        transition: filter 0.2s;
      }
      .wg-try-btn:hover { filter: brightness(1.1); }
      .wg-tg-foot {
        font-size: 0.76rem;
        color: #38bdf8;
        text-decoration: none;
        font-weight: 700;
        padding: 7px 11px;
        border-radius: 9px;
        background: rgba(56, 189, 248, 0.1);
        border: 1px solid rgba(56, 189, 248, 0.25);
      }
    `;
    document.head.appendChild(style);

    // 2. Inject Guide Buttons into Existing Navbar (Desktop + Mobile)
    const desktopNav = document.querySelector('.desktop-nav');
    if (desktopNav) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'openGuideDesktopBtn';
      btn.className = 'wg-nav-btn';
      btn.innerHTML = '<span>🗺️</span> Guide';
      btn.addEventListener('click', openGuide);
      desktopNav.appendChild(btn);
    }

    const topRight = document.querySelector('.top-right');
    if (topRight) {
      const mBtn = document.createElement('button');
      mBtn.type = 'button';
      mBtn.id = 'openGuideMobileBtn';
      mBtn.className = 'wg-mobile-pill';
      mBtn.innerHTML = '🗺️ Guide';
      mBtn.addEventListener('click', openGuide);
      topRight.insertBefore(mBtn, topRight.firstChild);
    }

    // 3. Node Details Data for whisperselling.xyz
    const NODE_INFO = {
      profile: {
        title: '1. Profile & Live Dashboard (whisperselling.xyz)',
        desc: 'Apna Avatar, Display Name aur Mood set karke Dashboard unlock karo. Yahan live Online Users, Active Rooms, Saved Vaults aur Random Queue real-time dikhta hai.',
        cta: 'Edit Profile →',
        action: () => document.getElementById('topProfileBtn')?.click(),
      },
      subProfile: {
        title: 'Custom Profile & Live Network KPIs',
        desc: 'Profile aapke browser mein locally save rehti hai. Dashboard ke 3 featured cards par tap karte hi Water & Boat transition ke saath dedicated room open hota hai.',
        cta: 'Go to Dashboard →',
        action: () => document.getElementById('brandHomeBtn')?.click(),
      },
      couple: {
        title: '2. Couple & Forever Vault Room',
        desc: 'Private Max-2 Couple space: Instant Couple Room (zero-log) banao ya Permanent Couple Vault mein apni couple chats Secret PIN ke saath hamesha ke liye save rakho.',
        cta: 'Open Couple & Vault →',
        action: () => document.querySelector('.showcase-card[data-open-page="roomCouple"]')?.click(),
      },
      subCouple: {
        title: '1-Tap Invite Link & PIN-Locked History',
        desc: 'Couple Room ka invite link share karte hi partner direct join ho jata hai. Permanent Vault mein texts, photos & voice notes save rehte hain aur .txt backup download kar sakte ho.',
        cta: 'Open Couple & Vault →',
        action: () => document.querySelector('.showcase-card[data-open-page="roomCouple"]')?.click(),
      },
      timer: {
        title: '3. Timer & 1-Time No-SS Vanish Room',
        desc: 'Countdown Timer (5m–180m) set karo ya strict 1-Time Passcode Room banao. 00:00 hote hi ya exit/Burn dabate hi poora room aur saari chats permanently gayab ho jati hain.',
        cta: 'Open Timer & No-SS →',
        action: () => document.querySelector('.showcase-card[data-open-page="roomTimer"]')?.click(),
      },
      subTimer: {
        title: 'Auto-Vanish 00:00 + Anti-Screenshot Shield',
        desc: 'No-SS mode mein live diagonal watermark, right-click block, tab-switch blur curtain, aur screenshot try karne par partner ko instant Alert milta hai. +5m extend bhi available hai.',
        cta: 'Open Timer & No-SS →',
        action: () => document.querySelector('.showcase-card[data-open-page="roomTimer"]')?.click(),
      },
      random: {
        title: '4. Random Match, Media & HD WebRTC Calls',
        desc: 'Live matchmaking queue mein kisi bhi online stranger se 1 tap mein connect ho jao. Har room mein 1x View-Once photo, Voice Notes aur P2P Voice/Video Calls chalti hain.',
        cta: 'Open Random Match →',
        action: () => document.querySelector('.showcase-card[data-open-page="roomRandom"]')?.click(),
      },
      subRandom: {
        title: '1x View-Once Pics, Voice Notes & Video Call',
        desc: '1x photo kholne ke turant baad memory se vanish ho jati hai. Audio/Video calls direct P2P WebRTC encrypted hoti hain aur Random chat mein kabhi bhi Next dabakar skip kar sakte ho.',
        cta: 'Start Random Match →',
        action: () => document.querySelector('.showcase-card[data-open-page="roomRandom"]')?.click(),
      },
    };

    // 4. Build Workflow Modal HTML
    const overlay = document.createElement('div');
    overlay.id = 'wgOverlay';
    overlay.className = 'wg-overlay';
    overlay.innerHTML = `
      <div class="wg-modal" role="dialog" aria-modal="true" aria-label="Whisper Workflow Guide">
        <div class="wg-header">
          <div class="wg-title-wrap">
            <span class="wg-dot-live"></span>
            <div>
              <h2>Whisper Workflow Guide</h2>
              <small>whisperselling.xyz • Tap any node to inspect or jump straight in</small>
            </div>
          </div>
          <button type="button" class="wg-close" id="wgCloseBtn" title="Close Guide">✕</button>
        </div>

        <div class="wg-swipe-hint">↔ Swipe left/right to explore the full workflow map</div>

        <div class="wg-canvas-scroll">
          <div class="wg-stage">
            <!-- SVG Orthogonal Flow Connectors -->
            <svg class="wg-svg" viewBox="0 0 900 468" fill="none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <marker id="arr-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#34d399" />
                </marker>
                <marker id="arr-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#f59e0b" />
                </marker>
                <marker id="arr-muted" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#64748b" />
                </marker>
              </defs>

              <!-- Node 1 -> Node 2 (Green solid) -->
              <path d="M 290 84 L 404 84" stroke="#34d399" stroke-width="1.8" marker-end="url(#arr-green)" />

              <!-- Node 1 -> SubNode 1 (Green rounded elbow) -->
              <path d="M 215 132 L 215 148 Q 215 156 223 156 L 387 156 Q 395 156 395 164 L 395 170"
                    stroke="#34d399" stroke-width="1.8" stroke-linecap="round" marker-end="url(#arr-green)" />

              <!-- Node 2 -> SubNode 2 (Green rounded elbow) -->
              <path d="M 605 132 L 605 148 Q 605 156 613 156 L 754 156 Q 762 156 762 164 L 762 170"
                    stroke="#34d399" stroke-width="1.8" stroke-linecap="round" marker-end="url(#arr-green)" />

              <!-- Node 2 -> Node 3 (Amber animated dashed vertical) -->
              <path d="M 535 132 L 535 260" stroke="#f59e0b" stroke-width="2" class="wg-dash-anim" marker-end="url(#arr-amber)" />

              <!-- Node 3 -> SubNode 3 (Amber animated dashed elbow) -->
              <path d="M 590 362 L 590 374 Q 590 381 597 381 L 750 381 Q 757 381 757 388 L 757 392"
                    stroke="#f59e0b" stroke-width="1.8" class="wg-dash-anim" marker-end="url(#arr-amber)" />

              <!-- Node 3 -> Node 4 (Muted dashed horizontal left) -->
              <path d="M 410 314 L 296 314" stroke="#64748b" stroke-width="1.7" stroke-dasharray="4 5" marker-end="url(#arr-muted)" />

              <!-- Node 4 -> SubNode 4 (Muted dashed elbow) -->
              <path d="M 215 362 L 215 374 Q 215 381 222 381 L 390 381 Q 397 381 397 388 L 397 392"
                    stroke="#64748b" stroke-width="1.7" stroke-dasharray="4 5" marker-end="url(#arr-muted)" />
            </svg>

            <!-- MAIN NODE 1: Profile & Dashboard -->
            <div class="wg-node active" data-wg-node="profile" style="left:40px; top:36px;">
              <div class="wg-node-top">
                <div class="wg-badge-ico green">✓</div>
                <div class="wg-node-titles">
                  <strong>Profile & Lobby</strong>
                  <span>Avatar · Name · Live Online</span>
                </div>
                <span class="wg-pct">100%</span>
              </div>
              <div class="wg-bar-track"><div class="wg-bar-fill green" style="width:100%"></div></div>
            </div>

            <!-- MAIN NODE 2: Couple & Vault -->
            <div class="wg-node" data-wg-node="couple" style="left:410px; top:36px;">
              <div class="wg-node-top">
                <div class="wg-badge-ico green">✓</div>
                <div class="wg-node-titles">
                  <strong>Couple & Vault</strong>
                  <span>Instant CPL · Saved PRM</span>
                </div>
                <span class="wg-pct">100%</span>
              </div>
              <div class="wg-bar-track"><div class="wg-bar-fill green" style="width:100%"></div></div>
            </div>

            <!-- SUB NODE 1 -->
            <div class="wg-subnode green" data-wg-node="subProfile" style="left:285px; top:174px; width:220px;">
              <span class="wg-chk green">✓</span>
              <span>Custom Profile & Live KPIs</span>
            </div>

            <!-- SUB NODE 2 -->
            <div class="wg-subnode green" data-wg-node="subCouple" style="left:655px; top:174px; width:215px;">
              <span class="wg-chk green">✓</span>
              <span>Invite Link & PIN History</span>
            </div>

            <!-- MAIN NODE 3: Timer & No-SS -->
            <div class="wg-node amber" data-wg-node="timer" style="left:410px; top:266px;">
              <div class="wg-node-top">
                <div class="wg-badge-ico amber">3</div>
                <div class="wg-node-titles">
                  <strong>Timer & No-SS</strong>
                  <span>Countdown · 1-Time · Burn</span>
                </div>
                <span class="wg-pct">LIVE</span>
              </div>
              <div class="wg-bar-track"><div class="wg-bar-fill amber" style="width:55%"></div></div>
            </div>

            <!-- MAIN NODE 4: Random & WebRTC Calls -->
            <div class="wg-node indigo" data-wg-node="random" style="left:40px; top:266px;">
              <div class="wg-node-top">
                <div class="wg-badge-ico muted">4</div>
                <div class="wg-node-titles">
                  <strong>Random & Calls</strong>
                  <span>1x Pic · Voice · Video HD</span>
                </div>
                <span class="wg-pct">P2P</span>
              </div>
              <div class="wg-bar-track"><div class="wg-bar-fill indigo" style="width:80%"></div></div>
            </div>

            <!-- SUB NODE 4 -->
            <div class="wg-subnode muted" data-wg-node="subRandom" style="left:285px; top:396px; width:225px;">
              <span class="wg-chk muted">⚡</span>
              <span>View-Once, Voice & Video</span>
            </div>

            <!-- SUB NODE 3 -->
            <div class="wg-subnode amber" data-wg-node="subTimer" style="left:645px; top:396px; width:225px;">
              <span class="wg-chk amber">🛡️</span>
              <span>Auto-Vanish 00:00 + No-SS</span>
            </div>

            <div class="wg-watermark">Whisper Flow</div>
          </div>
        </div>

        <!-- Bottom Detail Inspector -->
        <div class="wg-inspector">
          <div class="wg-insp-text">
            <strong id="wgInspTitle"></strong>
            <p id="wgInspDesc"></p>
          </div>
          <div class="wg-insp-actions">
            <a href="https://t.me/Be5ng" target="_blank" rel="noopener noreferrer" class="wg-tg-foot">@Be5ng</a>
            <button type="button" class="wg-try-btn" id="wgTryBtn">Open →</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    const closeBtn = overlay.querySelector('#wgCloseBtn');
    const inspTitle = overlay.querySelector('#wgInspTitle');
    const inspDesc = overlay.querySelector('#wgInspDesc');
    const tryBtn = overlay.querySelector('#wgTryBtn');
    let selectedKey = 'profile';

    function selectNode(key) {
      const info = NODE_INFO[key];
      if (!info) return;
      selectedKey = key;
      overlay.querySelectorAll('[data-wg-node]').forEach((el) => {
        el.classList.toggle('active', el.dataset.wgNode === key);
      });
      inspTitle.textContent = info.title;
      inspDesc.textContent = info.desc;
      tryBtn.textContent = info.cta;
    }

    function openGuide() {
      selectNode(selectedKey);
      overlay.classList.add('open');
    }

    function closeGuide() {
      overlay.classList.remove('open');
    }

    overlay.querySelectorAll('[data-wg-node]').forEach((el) => {
      el.addEventListener('click', () => selectNode(el.dataset.wgNode));
    });

    tryBtn.addEventListener('click', () => {
      const info = NODE_INFO[selectedKey];
      closeGuide();
      if (info && typeof info.action === 'function') {
        setTimeout(() => info.action(), 180);
      }
    });

    closeBtn.addEventListener('click', closeGuide);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeGuide();
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && overlay.classList.contains('open')) closeGuide();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initWhisperGuide);
  } else {
    initWhisperGuide();
  }
})();

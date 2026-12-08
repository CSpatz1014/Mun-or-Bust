const STOPS = [
  ['HQ reception', '64, 67, 94', 'Collect the Level 3 badge at reception. Hold it at restricted entrances. The HQ lift at 71, 67, 76 serves B1 and B2.'],
  ['B3 bakery', '82, 19, 72', 'Take the stairs east from B2, or use a B3 Bakery sign at reception or in the lift. Find bread barrels on the north wall at Y −5 and Z 67, beginning at X 111.'],
  ['West motor pool', '0, 67, 151', 'Interact with a vehicle using an empty hand. Drive with W and the mouse, press Shift to exit, and use F5 to switch views. West Road leads to the village.'],
  ['Lunar training range', '−120, 67, 136', 'Turn south here and present your badge at the orange gate near Z 411. Pause near Z 435 and wait for the exit light to turn green.'],
  ['Shackleton Base', '−120, 67, 541', 'Approach the north hatch on foot. Use CALL, stand on the blue stripe, and wait about five seconds for the pressure rehearsal to finish.'],
  ['Orion rehearsal', 'Launch tower', 'Take the lift and crew access arm to the White Room. Sit in Orion and use its controls to run and reset the simulated ascent. The firing room tracks the same rehearsal.']
];

export function renderMinecraft(view, openGallery) {
  view.innerHTML = `
    <header>
      <p class="eyebrow">Minecraft Java Edition · Singleplayer</p>
      <h1>Artemis Integrity</h1>
      <p>Selene 1.4.2 · Minecraft 1.20.1 · Forge 47.4.28 · 64-bit Windows</p>
    </header>
    <section class="card" aria-label="Download and setup guide">
      <h2>Download and set up</h2>
      <div class="row">
        <a href="https://drive.google.com/drive/folders/1ueDHCzF3xyRvLGezjZP76LHfY-2AeNND?usp=drive_link" target="_blank" rel="noopener noreferrer">Open the shared release folder</a>
        <a href="https://drive.google.com/file/d/11zuczNahnXBKe5ogoOUrO7-K2y8rsKum/view" target="_blank" rel="noopener noreferrer">Setup and verification PDF</a>
      </div>
      <ol>
        <li>Sign in through the official Minecraft Launcher, launch Java Edition 1.20.1 once, then close the game and launcher. Back up any existing Artemis saves.</li>
        <li>The guide lists .NET Framework 4.8, internet access, and at least 4 GB of free disk space. It recommends 16 GB of system RAM and lists Java 17 as bundled.</li>
        <li>If using the ZIP distribution, extract it completely. The release bundles the world and provides the dedicated profile, Forge, and mods during setup.</li>
        <li>The project guide identifies the setup executable as unsigned. Verify it with the project owner, scan it with Windows Security, and compare its SHA-256 with the trusted project value before using it. Stop if the values differ or Windows Security blocks the file.</li>
        <li>To compare hashes in PowerShell, use <code>Get-FileHash .\\Artemis-Integrity-1.4.2-Setup.exe -Algorithm SHA256</code>. The release PDF and its companion checksum file both list <code class="release-hash">F24A2DBD595B1BB89D802B15F1681A3495140FFC26740BFFA151C186FDA62378</code>. A matching hash confirms the file matches that published checksum.</li>
        <li>After setup, enable the <strong>Modded</strong> filter in Launcher Installations if necessary. Play <strong>Artemis - Integrity</strong>, then open <strong>Integrity - Core</strong> in Singleplayer. The campus, village, and range use this save.</li>
      </ol>
    </section>
    <section class="card" aria-labelledby="minecraft-tour">
      <div class="row spread"><h2 id="minecraft-tour">Space center route map</h2>${openGallery ? '<button type="button" id="minecraft-gallery">Open screenshot gallery</button>' : ''}</div>
      <p>Tour order shown schematically. Press F3 in Minecraft to see X, Y, Z coordinates.</p>
      <ol class="spaceport-map">
        ${STOPS.map(([title, coords], i) => `<li><button type="button" data-tour-stop="${i}" aria-pressed="${i === 0}"><strong>${title}</strong><small>${coords}</small></button></li>`).join('')}
      </ol>
      <div id="tour-stop" aria-live="polite"></div>
    </section>
    <details class="card">
      <summary>Verify installation and gameplay</summary>
      <ul>
        <li>Open <code>%APPDATA%\\.minecraft\\ArtemisIntegrity</code> and look for <code>saves</code>, <code>mods</code>, <code>resourcepacks</code>, and <code>Runtime</code>.</li>
        <li>The launcher profile should point to <code>Runtime\\bin\\javaw.exe</code> and include <code>-Xms6G</code> and <code>-Xmx8G</code>. The guide lists 11 mod JARs on a fresh setup, including Integrity Crew, Lunar Operations 1.4.0, and Selene Airlocks 1.0.1.</li>
        <li>Confirm <code>Integrity.zip</code> is enabled and verify that Integrity - Core opens with the project artwork and no missing-registry or data-pack errors.</li>
        <li>Test the badge and lifts, B3 bakery, vehicle controls, airlocks, and Orion rehearsal. Save a change, quit, and reopen the same world to confirm it persists.</li>
      </ul>
    </details>
    <details class="card">
      <summary>Troubleshooting and backups</summary>
      <p>If the save is missing, enable Modded in the launcher and check the profile folder before changing files. Back up the complete <code>ArtemisIntegrity</code> folder, including <code>saves</code> and <code>Backups</code>. The PDF documents the same-version repair option.</p>
      <p>For missing textures, confirm the resource pack and project mods, then press F3 + T to reload assets. For airlocks, clear both thresholds and wait for the green indicator.</p>
      <p>For a slow first launch, allow the downloads to finish and check free space and available memory. Keep Windows protections enabled.</p>
    </details>
    <p class="muted">Unofficial fan project. No affiliation with Mojang, Microsoft, NASA, or ESA.</p>
  `;

  function selectStop(index) {
    const [title, , instructions] = STOPS[index];
    view.querySelectorAll('[data-tour-stop]').forEach(button => {
      button.setAttribute('aria-pressed', String(Number(button.dataset.tourStop) === index));
    });
    const heading = document.createElement('h3');
    heading.textContent = title;
    const copy = document.createElement('p');
    copy.textContent = instructions;
    view.querySelector('#tour-stop').replaceChildren(heading, copy);
  }

  view.querySelectorAll('[data-tour-stop]').forEach(button => {
    button.onclick = () => selectStop(Number(button.dataset.tourStop));
  });
  if (openGallery) view.querySelector('#minecraft-gallery').onclick = openGallery;
  selectStop(0);
}

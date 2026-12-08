export function renderMinecraft(view) {
  view.innerHTML = `
    <header>
      <p class="eyebrow">Mun or Bust</p>
      <h1>Minecraft Space Center</h1>
      <p>Install the team’s modded spaceport in Minecraft Java Edition 1.20.1 with Forge 47.4.28.</p>
    </header>

    <section class="card" aria-label="World download">
      <strong>World download</strong><br>
      <a href="https://drive.google.com/drive/folders/1ueDHCzF3xyRvLGezjZP76LHfY-2AeNND?usp=drive_link">Open the Minecraft world folder in Google Drive</a>
      <p>Download the world archive from the shared folder, then follow the setup below. The extracted world save contains <code>level.dat</code>.</p>
    </section>

    <section aria-labelledby="launcher">
      <h2 id="launcher">1. Set up the launcher</h2>
      <ol>
        <li>In the official Minecraft Launcher, launch Java Edition <strong>1.20.1</strong> once, then close the game.</li>
        <li>Get the <strong>47.4.28</strong> installer from the <a href="https://files.minecraftforge.net/net/minecraftforge/forge/index_1.20.1.html">Minecraft Forge download page</a>. Choose <strong>Install client</strong>.</li>
        <li>In the launcher, open <strong>Installations</strong> and create or edit a profile named <strong>SpaceCenter</strong>. Select <code>1.20.1-forge-47.4.28</code> and set <strong>Game Directory</strong> to a dedicated folder. On Windows, use <code>%APPDATA%\.minecraft\SpaceCenter</code>. Paste the path into File Explorer to locate it.</li>
        <li>Launch the Forge profile once to initialize it, then close Minecraft before copying any files.</li>
      </ol>
    </section>

    <section aria-labelledby="install">
      <h2 id="install">2. Install the modpack and world</h2>
      <ol>
        <li>Extract the team archive to a temporary folder. If it includes the full profile, copy the contents of its <code>mods</code>, <code>config</code>, and <code>resourcepacks</code> folders into the matching folders of your SpaceCenter game directory. If it contains only a world save, use the team’s matching Forge modpack first.</li>
        <li>Find the world folder that contains <code>level.dat</code>. Copy that entire folder into the profile’s <code>saves</code> folder. The result should look like <code>SpaceCenter\saves\Space Center\level.dat</code>. Keep a backup if you already have a save with the same name.</li>
        <li>Start the SpaceCenter profile. Under <strong>Options → Resource Packs</strong>, enable <code>HBs_Satellites_1.3.1_Asset_Fix</code> and move it to the top of the selected packs. If you have the fix as a separate ZIP, put the ZIP directly in <code>resourcepacks</code> and leave it zipped.</li>
        <li>Open <strong>Singleplayer</strong> and select the Space Center world.</li>
      </ol>
    </section>

    <section aria-labelledby="troubleshooting">
      <h2 id="troubleshooting">Troubleshooting</h2>
      <details class="card">
        <summary>The Space Center world is missing</summary>
        <p>Check the SpaceCenter profile’s Game Directory and make sure <code>level.dat</code> is directly inside the world folder under <code>saves</code>. An extra folder created during extraction can hide the world from the launcher.</p>
      </details>
      <details class="card">
        <summary>Forge reports a missing Chisels &amp; Bits dependency</summary>
        <p>HB’s Satellites 1.3.1 requires Chisels &amp; Bits 1.4.148 or newer. Use the Forge 1.20.1 build included with the team’s modpack and check that it is in the profile’s <code>mods</code> folder.</p>
      </details>
      <details class="card">
        <summary>Create shafts show an outline but are invisible</summary>
        <p>In your local world, run <code>/flywheel backend flywheel:off</code>. If the command requires permission, open the pause menu, select <strong>Open to LAN</strong>, enable cheats, and try again.</p>
      </details>
    </section>
  `;
}

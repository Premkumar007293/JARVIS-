const CommandLog = require('../models/CommandLog');
const { exec } = require('child_process');
const path = require('path');

// ── Helper: run any shell command ────────────────────────────────────────────
const runShell = (cmd, opts = {}) =>
  new Promise((resolve, reject) =>
    exec(cmd, { shell: 'cmd.exe', ...opts }, (err, stdout, stderr) => {
      if (err) reject(err);
      else resolve(stdout.trim());
    })
  );

// ── Helper: log to MongoDB ────────────────────────────────────────────────────
const logCommand = async (userId, commandText, intent, status) => {
  try {
    await CommandLog.create({ userId, commandText, intent, status });
  } catch (err) {
    console.error('[LOG ERROR]', err.message);
  }
};

// ── Friendly name → known exe / protocol alias ───────────────────────────────
// These are HINTS only. If the name is not here, we try dynamic resolution.
const OPEN_ALIAS = {
  'notepad':        'notepad.exe',
  'calculator':     'calc.exe',
  'calc':           'calc.exe',
  'paint':          'mspaint.exe',
  'task manager':   'taskmgr.exe',
  'taskmgr':        'taskmgr.exe',
  'command prompt': 'cmd.exe',
  'cmd':            'cmd.exe',
  'powershell':     'powershell.exe',
  'file explorer':  'explorer.exe',
  'explorer':       'explorer.exe',
  'chrome':         'chrome',
  'google chrome':  'chrome',
  'firefox':        'firefox',
  'edge':           'msedge',
  'microsoft edge': 'msedge',
  'word':           'winword',
  'excel':          'excel',
  'powerpoint':     'powerpnt',
  'outlook':        'outlook',
  'onenote':        'onenote',
  'teams':          'teams',
  'zoom':           'zoom',
  'spotify':        'spotify:',          // URI scheme
  'whatsapp':       'whatsapp:',         // URI scheme
  'telegram':       'telegram.exe',
  'discord':        'discord',
  'slack':          'slack',
  'vlc':            'vlc',
  'obs':            'obs64.exe',
  'obs studio':     'obs64.exe',
  'vs code':        'code',
  'vscode':         'code',
  'visual studio':  'devenv.exe',
  'photoshop':      'photoshop.exe',
  'premiere':       'premiere.exe',
  'illustrator':    'illustrator.exe',
  'blender':        'blender.exe',
  'steam':          'steam.exe',
  'epic games':     'epicgameslauncher.exe',
  'camera':         'microsoft.windows.camera:',
  'clock':          'ms-clock:',
  'settings':       'ms-settings:',
  'store':          'ms-windows-store:',
  'maps':           'bingmaps:',
  'mail':           'outlookmail:',
  'calendar':       'outlookcal:',
  'snipping tool':  'snippingtool.exe',
  'snip':           'snippingtool.exe',
  'wordpad':        'wordpad.exe',
  'paint 3d':       'paintStudio.view.exe',
  'sticky notes':   'stikynot.exe',
  'magnifier':      'magnify.exe',
  'narrator':       'narrator.exe',
  'winamp':         'winamp.exe',
  'itunes':         'itunes.exe',
  'skype':          'skype.exe',
  'wechat':         'wechat.exe',
  'brave':          'brave.exe',
  'opera':          'opera.exe',
  'tor':            'tor browser.exe',
  'notepad++':      'notepad++.exe',
  'sublime':        'sublime_text.exe',
  'atom':           'atom.exe',
  'pycharm':        'pycharm64.exe',
  'intellij':       'idea64.exe',
  'webstorm':       'webstorm64.exe',
  'android studio': 'studio64.exe',
  'postman':        'postman.exe',
  'dbeaver':        'dbeaver.exe',
  '7zip':           '7zfm.exe',
  'winrar':         'winrar.exe',
  'anydesk':        'anydesk.exe',
  'teamviewer':     'teamviewer.exe',
  'zoom':           'zoom.exe',
};

// ── Dynamic open: search Start Menu / AppPaths / PATH ────────────────────────
const dynamicOpen = async (rawName) => {
  const alias = OPEN_ALIAS[rawName.toLowerCase()];

  // 1. If alias is a URI scheme (ends with ':'), use 'start'
  if (alias && alias.endsWith(':')) {
    await runShell(`start "" "${alias}"`);
    return;
  }

  // 2. If alias exists, try it first
  if (alias) {
    try {
      await runShell(`start "" "${alias}"`);
      return;
    } catch {
      // Fall through to dynamic search
    }
  }

  // 3. Try raw name with 'start' (works for anything in PATH or registered)
  try {
    await runShell(`start "" "${rawName}"`);
    return;
  } catch {
    // Fall through
  }

  // 4. Search Start Menu shortcuts (.lnk files) for the closest match
  const psSearch = `
    $name = '${rawName.replace(/'/g, "''")}';
    $paths = @(
      "$env:APPDATA\\Microsoft\\Windows\\Start Menu\\Programs",
      "$env:ProgramData\\Microsoft\\Windows\\Start Menu\\Programs",
      "$env:USERPROFILE\\Desktop",
      "$env:PUBLIC\\Desktop"
    );
    $found = $null;
    foreach ($p in $paths) {
      if (Test-Path $p) {
        $found = Get-ChildItem -Path $p -Recurse -Filter "*.lnk" -ErrorAction SilentlyContinue |
          Where-Object { $_.BaseName -ilike "*$name*" } |
          Select-Object -First 1 -ExpandProperty FullName;
        if ($found) { break }
      }
    }
    if ($found) { Start-Process $found; Write-Output "OK:$found" } else { Write-Output "NOT_FOUND" }
  `.trim();

  const result = await runShell(`powershell -NoProfile -Command "${psSearch.replace(/\n/g, ' ')}"`);

  if (result.startsWith('OK:')) return;

  // 5. Search Windows App registry (AppPaths)
  const psReg = `
    $name = '${rawName.replace(/'/g, "''")}.exe';
    $regPath = "HKLM:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\App Paths\\$name";
    if (Test-Path $regPath) {
      $exe = (Get-ItemProperty $regPath)."(default)";
      Start-Process $exe;
      Write-Output "OK"
    } else { Write-Output "NOT_FOUND" }
  `.trim();

  const regResult = await runShell(`powershell -NoProfile -Command "${psReg.replace(/\n/g, ' ')}"`);
  if (regResult.trim() === 'OK') return;

  // 6. Search installed apps via Get-StartApps (Windows 10/11)
  const psStore = `
    $name = '${rawName.replace(/'/g, "''")}'
    $app = Get-StartApps | Where-Object { $_.Name -ilike "*$name*" } | Select-Object -First 1
    if ($app) { Start-Process "shell:AppsFolder\\$($app.AppID)"; Write-Output "OK:$($app.Name)" }
    else { Write-Output "NOT_FOUND" }
  `.trim();

  const storeResult = await runShell(`powershell -NoProfile -Command "${psStore.replace(/\n/g, ' ')}"`).catch(() => 'NOT_FOUND');
  if (storeResult.startsWith('OK:')) return;

  throw new Error(`Could not find application "${rawName}" on this system.`);
};

// ── Dynamic close: find process by name search ────────────────────────────────
const dynamicClose = async (rawName) => {
  const lname = rawName.toLowerCase();

  // Known process names for common apps
  const CLOSE_ALIAS = {
    'notepad':        ['notepad.exe'],
    'calculator':     ['CalculatorApp.exe', 'win32calc.exe', 'calc.exe'],
    'calc':           ['CalculatorApp.exe', 'win32calc.exe', 'calc.exe'],
    'paint':          ['mspaint.exe'],
    'task manager':   ['taskmgr.exe'],
    'command prompt': ['cmd.exe'],
    'powershell':     ['powershell.exe', 'pwsh.exe'],
    'file explorer':  ['explorer.exe'],
    'explorer':       ['explorer.exe'],
    'chrome':         ['chrome.exe'],
    'google chrome':  ['chrome.exe'],
    'firefox':        ['firefox.exe'],
    'edge':           ['msedge.exe'],
    'microsoft edge': ['msedge.exe'],
    'word':           ['WINWORD.EXE'],
    'excel':          ['EXCEL.EXE'],
    'powerpoint':     ['POWERPNT.EXE'],
    'outlook':        ['OUTLOOK.EXE'],
    'teams':          ['Teams.exe'],
    'zoom':           ['Zoom.exe'],
    'spotify':        ['Spotify.exe'],
    'whatsapp':       ['WhatsApp.exe'],
    'telegram':       ['Telegram.exe'],
    'discord':        ['Discord.exe'],
    'slack':          ['slack.exe'],
    'vlc':            ['vlc.exe'],
    'vs code':        ['Code.exe'],
    'vscode':         ['Code.exe'],
    'visual studio':  ['devenv.exe'],
    'obs':            ['obs64.exe', 'obs32.exe'],
    'obs studio':     ['obs64.exe', 'obs32.exe'],
    'steam':          ['steam.exe'],
    'notepad++':      ['notepad++.exe'],
    'sublime':        ['sublime_text.exe'],
    'postman':        ['postman.exe'],
    'snipping tool':  ['SnippingTool.exe', 'ScreenClippingHost.exe'],
    'snip':           ['SnippingTool.exe'],
    'wordpad':        ['wordpad.exe'],
    'brave':          ['brave.exe'],
    'opera':          ['opera.exe'],
    'skype':          ['Skype.exe'],
    'anydesk':        ['AnyDesk.exe'],
    'teamviewer':     ['TeamViewer.exe'],
  };

  const processList = CLOSE_ALIAS[lname];

  // 1. Try known process names first
  if (processList) {
    for (const proc of processList) {
      try {
        await runShell(`taskkill /IM "${proc}" /F`);
        return proc;
      } catch {
        // Try next in list
      }
    }
  }

  // 2. Try <rawName>.exe directly
  try {
    await runShell(`taskkill /IM "${rawName}.exe" /F`);
    return `${rawName}.exe`;
  } catch {
    // Fall through
  }

  // 3. Search running processes via PowerShell for a fuzzy match
  const psFuzzy = `
    $name = '${rawName.replace(/'/g, "''")}';
    $proc = Get-Process | Where-Object { $_.Name -ilike "*$name*" -or $_.MainWindowTitle -ilike "*$name*" } | Select-Object -First 1;
    if ($proc) { Stop-Process -Id $proc.Id -Force; Write-Output "OK:$($proc.Name)" }
    else { Write-Output "NOT_FOUND" }
  `.trim();

  const result = await runShell(`powershell -NoProfile -Command "${psFuzzy.replace(/\n/g, ' ')}"`);

  if (result.startsWith('OK:')) {
    return result.replace('OK:', '');
  }

  throw new Error(`"${rawName}" is not running, sir.`);
};

// ── LIST RUNNING APPS ─────────────────────────────────────────────────────────
const listRunningApps = async () => {
  const ps = `
    Get-Process | Where-Object { $_.MainWindowTitle -ne '' } |
    Select-Object Name, MainWindowTitle |
    ForEach-Object { "$($_.Name): $($_.MainWindowTitle)" } |
    Select-Object -First 20
  `.trim();
  return runShell(`powershell -NoProfile -Command "${ps.replace(/\n/g, ' ')}"`);
};

// ── MAIN CONTROLLER ───────────────────────────────────────────────────────────
const executeCommand = async (req, res) => {
  const { action } = req.body;
  if (!action) return res.status(400).json({ message: 'Action is required' });

  const userId = req.user ? req.user._id : '000000000000000000000000';
  const cmd = action.toLowerCase().trim();
  console.log('[JARVIS CMD]', cmd);

  try {

    // ── 1. OPEN ANY APP ────────────────────────────────────────────────────
    if (/^(open|launch|run|start)\s+/.test(cmd)) {
      const appName = cmd.replace(/^(open|launch|run|start)\s+/, '').trim();
      try {
        await dynamicOpen(appName);
        logCommand(userId, action, 'OPEN_APP', 'Success');
        return res.json({ message: `Opening ${appName}, sir.` });
      } catch (e) {
        logCommand(userId, action, 'OPEN_APP', 'Failed');
        return res.status(404).json({ message: e.message });
      }
    }

    // ── 2. CLOSE ANY APP ──────────────────────────────────────────────────
    if (/^(close|kill|stop|terminate|quit|exit)\s+/.test(cmd)) {
      const appName = cmd.replace(/^(close|kill|stop|terminate|quit|exit)\s+/, '').trim();
      try {
        const killed = await dynamicClose(appName);
        logCommand(userId, action, 'CLOSE_APP', 'Success');
        return res.json({ message: `Closed ${appName}, sir.` });
      } catch (e) {
        logCommand(userId, action, 'CLOSE_APP', 'Failed');
        return res.status(400).json({ message: e.message });
      }
    }

    // ── 3. LIST RUNNING APPS ───────────────────────────────────────────────
    if (cmd.includes('what is running') || cmd.includes('list apps') || cmd.includes('running apps') || cmd.includes('show processes')) {
      const list = await listRunningApps();
      const apps = list.split('\n').slice(0, 10).join(', ');
      logCommand(userId, action, 'LIST_APPS', 'Success');
      return res.json({ message: `Running apps: ${apps}`, actionType: 'speak' });
    }

    // ── 4. VOLUME CONTROL ──────────────────────────────────────────────────
    if (cmd.includes('volume up') || cmd.includes('increase volume') || cmd.includes('louder')) {
      const steps = parseInt(cmd.match(/\d+/)?.[0]) || 5;
      const ps = `for($i=0;$i -lt ${steps};$i++){(New-Object -com WScript.Shell).SendKeys([char]175)}`;
      await runShell(`powershell -c "${ps}"`).catch(() => {});
      return res.json({ message: `Volume increased, sir.` });
    }
    if (cmd.includes('volume down') || cmd.includes('decrease volume') || cmd.includes('quieter')) {
      const steps = parseInt(cmd.match(/\d+/)?.[0]) || 5;
      const ps = `for($i=0;$i -lt ${steps};$i++){(New-Object -com WScript.Shell).SendKeys([char]174)}`;
      await runShell(`powershell -c "${ps}"`).catch(() => {});
      return res.json({ message: `Volume decreased, sir.` });
    }
    if (cmd.includes('mute') || cmd.includes('unmute') || cmd.includes('silence')) {
      await runShell(`powershell -c "(New-Object -com WScript.Shell).SendKeys([char]173)"`).catch(() => {});
      return res.json({ message: 'Volume toggled, sir.' });
    }

    // ── 5. BRIGHTNESS ──────────────────────────────────────────────────────
    if (cmd.includes('brightness')) {
      const level = parseInt(cmd.match(/\d+/)?.[0]) || (cmd.includes('up') || cmd.includes('increase') ? 80 : 40);
      await runShell(`powershell -c "(Get-WmiObject -Namespace root/WMI -Class WmiMonitorBrightnessMethods).WmiSetBrightness(1,${level})"`).catch(() => {});
      return res.json({ message: `Brightness set to ${level}%, sir.` });
    }

    // ── 6. SYSTEM POWER COMMANDS ───────────────────────────────────────────
    if (cmd.includes('cancel shutdown') || cmd.includes('abort shutdown')) {
      await runShell('shutdown /a').catch(() => {});
      return res.json({ message: 'Shutdown cancelled, sir.' });
    }
    if (cmd.includes('shutdown') || cmd.includes('power off') || cmd.includes('turn off')) {
      await runShell('shutdown /s /t 15').catch(() => {});
      return res.json({ message: 'Shutting down in 15 seconds, sir. Say "cancel shutdown" to abort.' });
    }
    if (cmd.includes('restart') || cmd.includes('reboot')) {
      await runShell('shutdown /r /t 15').catch(() => {});
      return res.json({ message: 'Restarting in 15 seconds, sir.' });
    }
    if (cmd.includes('sleep') || cmd.includes('hibernate')) {
      await runShell('rundll32.exe powrprof.dll,SetSuspendState 0,1,0').catch(() => {});
      return res.json({ message: 'Putting system to sleep, sir.' });
    }
    if (cmd.includes('lock') && (cmd.includes('screen') || cmd.includes('system') || cmd.includes('computer') || cmd.includes('pc') || cmd.includes('workstation'))) {
      await runShell('rundll32.exe user32.dll,LockWorkStation').catch(() => {});
      return res.json({ message: 'System locked, sir.' });
    }

    // ── 7. SCREENSHOT ──────────────────────────────────────────────────────
    if (cmd.includes('screenshot') || cmd.includes('screen capture') || cmd.includes('take a screenshot')) {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const savePath = `%USERPROFILE%\\Pictures\\JARVIS_${timestamp}.png`;
      const ps = `Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.Screen]::PrimaryScreen | ForEach-Object { $bmp = New-Object System.Drawing.Bitmap($_.Bounds.Width, $_.Bounds.Height); $g = [System.Drawing.Graphics]::FromImage($bmp); $g.CopyFromScreen($_.Bounds.Location, [System.Drawing.Point]::Empty, $_.Bounds.Size); $bmp.Save([System.Environment]::ExpandEnvironmentVariables('${savePath}')); $g.Dispose(); $bmp.Dispose() }`;
      await runShell(`powershell -c "${ps}"`).catch(() => {});
      return res.json({ message: `Screenshot saved to Pictures folder, sir.` });
    }

    // ── 8. SEARCH / BROWSE ─────────────────────────────────────────────────
    if (/^(search|google|look up|find)\s+/.test(cmd)) {
      const query = cmd.replace(/^(search|google|look up|find)\s+/, '').trim();
      await runShell(`start "" "https://www.google.com/search?q=${encodeURIComponent(query)}"`).catch(() => {});
      return res.json({ message: `Searching Google for "${query}", sir.` });
    }
    if (/^(youtube|play)\s+/.test(cmd)) {
      const query = cmd.replace(/^(youtube|play)\s+/, '').trim();
      await runShell(`start "" "https://www.youtube.com/results?search_query=${encodeURIComponent(query)}"`).catch(() => {});
      return res.json({ message: `Searching YouTube for "${query}", sir.` });
    }
    if (/^(open website|go to|visit|browse to)\s+/.test(cmd)) {
      const site = cmd.replace(/^(open website|go to|visit|browse to)\s+/, '').trim();
      const url = site.startsWith('http') ? site : `https://${site}`;
      await runShell(`start "" "${url}"`).catch(() => {});
      return res.json({ message: `Opening ${site}, sir.` });
    }

    // ── 9. FILE OPERATIONS ─────────────────────────────────────────────────
    if (/^(delete|remove)\s+/.test(cmd)) {
      const filePath = cmd.replace(/^(delete|remove)\s+/, '').trim();
      const sanitized = filePath.replace(/'/g, "''");
      await runShell(`powershell -c "Remove-Item -Path '${sanitized}' -Force -Recurse"`);
      logCommand(userId, action, 'DELETE_FILE', 'Success');
      return res.json({ message: `Deleted ${filePath}, sir.` });
    }
    if (/^(create folder|make folder|mkdir)\s+/.test(cmd)) {
      const folderName = cmd.replace(/^(create folder|make folder|mkdir)\s+/, '').trim();
      await runShell(`mkdir "${folderName}"`).catch(() => {});
      return res.json({ message: `Created folder "${folderName}", sir.` });
    }

    // ── 10. TYPE / WRITE TEXT ──────────────────────────────────────────────
    if (/^(write|type)\s+/.test(cmd)) {
      const text = action.replace(/^(write|type)\s+/i, '').trim();
      const sanitized = text.replace(/'/g, "''");
      await runShell(`powershell -c "$wshell = New-Object -ComObject wscript.shell; $wshell.SendKeys('${sanitized}')"`);
      logCommand(userId, action, 'TYPE_TEXT', 'Success');
      return res.json({ message: `Typed text, sir.` });
    }

    // ── 11. CLIPBOARD ──────────────────────────────────────────────────────
    if (/^(copy to clipboard|clipboard)\s+/.test(cmd)) {
      const text = cmd.replace(/^(copy to clipboard|clipboard)\s+/, '').trim();
      await runShell(`powershell -c "Set-Clipboard -Value '${text.replace(/'/g, "''")}'"` ).catch(() => {});
      return res.json({ message: `Copied to clipboard, sir.` });
    }

    // ── 12. IDENTITY & TIME ────────────────────────────────────────────────
    if (cmd.includes('who am i') || cmd.includes('my name') || cmd.includes('my profile') || cmd.includes('identify')) {
      if (req.user) {
        const name = req.user.profileInfo?.fullName || req.user.username;
        const occ  = req.user.profileInfo?.occupation || 'user';
        logCommand(userId, action, 'WHO_AM_I', 'Success');
        return res.json({ message: `You are ${name}, a ${occ}.`, actionType: 'speak' });
      }
      return res.json({ message: 'You are a guest. Please log in.', actionType: 'speak' });
    }

    if (cmd.includes('what time') || cmd.includes('current time') || cmd.includes('time is it')) {
      const t = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
      return res.json({ message: `The time is ${t}, sir.`, actionType: 'speak' });
    }
    if (cmd.includes('what date') || cmd.includes("today's date") || cmd.includes('what day')) {
      const d = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
      return res.json({ message: `Today is ${d}, sir.`, actionType: 'speak' });
    }

    // ── UNKNOWN ────────────────────────────────────────────────────────────
    logCommand(userId, action, 'UNKNOWN', 'Failed');
    return res.status(400).json({
      message: `I didn't understand that command, sir. Try: "open <any app>", "close <app>", "search <query>", "screenshot", "volume up", "lock screen".`
    });

  } catch (err) {
    console.error('[JARVIS ERROR]', err.message);
    logCommand(userId, action, 'EXEC_ERROR', 'Failed');
    return res.status(500).json({ message: `Execution error: ${err.message}` });
  }
};

module.exports = { executeCommand };

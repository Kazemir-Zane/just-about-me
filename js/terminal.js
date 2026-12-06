export function initTerminal() {
    const termOutput = document.getElementById('term-output');
    const termForm = document.getElementById('term-form');
    const termInput = document.getElementById('term-input');
    const cmdHistory = [];
    let historyPtr = -1;

    const commands = {
        help: [
            '<span class="term-key">available commands:</span>',
            '  fastfetch    · system &amp; rice telemetry',
            '  ollama list  · local LLMs &amp; speech stack',
            '  work         · remote ops &amp; freelance services',
            '  projects     · active builds &amp; roadmap',
            '  whoami       · profile, focus &amp; desk vibes',
            '  meow         · pet the house cats',
            '  clear        · reset terminal buffer'
        ],
        fastfetch: [
            '<span class="term-key">user</span>      Pria Andara Mirza (Kazemir-Zane)',
            '<span class="term-key">os</span>        Arch Linux + Windows (Dual-Boot)',
            '<span class="term-key">wm</span>        Hyprland · Caelestia dotfiles',
            '<span class="term-key">shell</span>     fish + Claude Code / Gemini CLI / Antigravity',
            '<span class="term-key">tunnel</span>    Cloudflare Tunnel (local self-hosting)',
            '<span class="term-key">campus</span>    UNPAB · S1 Sistem Komputer (GPA 3.86)'
        ],
        'ollama list': [
            '<span class="term-muted">NAME                  SIZE      ROLE</span>',
            '<span class="term-key">qwen2.5-coder:32b</span>     19.8 GB   local coding &amp; architecture',
            '<span class="term-key">qwen3:8b</span>              5.2 GB    fast reasoning &amp; daily tasks',
            '<span class="term-key">llama3.1:8b</span>           4.9 GB    general local assistant',
            '<span class="term-muted">+ audio pipeline: Whisper (STT) · Piper (TTS)</span>'
        ],
        work: [
            '<span class="term-key">remote ops</span>  rainyfeel · senseigamesshop · digibross',
            '<span class="term-key">scope</span>       CS admin, server control panel &amp; Discord community',
            '<span class="term-key">commerce</span>    game/app accounts &amp; MLBB diamonds (Shopee, WA, Discord)',
            '<span class="term-key">freelance</span>   PC care, OS install, hardware tuning &amp; game modding'
        ],
        projects: [
            '<span class="term-key">01</span> mirza.is-a.dev — responsive bio + visit counter + bot alerts',
            '<span class="term-key">02</span> Roblox Studio MCP — Gemini CLI &amp; Antigravity bridge',
            '<span class="term-key">03</span> Flask Audio Controller — web-based local audio control',
            '<span class="term-key">04</span> Minecraft Servers — Paper + Geyser + LuckPerms stack'
        ],
        whoami: [
            '<span class="term-key">location</span>    Sumatera Utara, Indonesia',
            '<span class="term-key">born</span>        14 Feb 2007 (19 y/o)',
            '<span class="term-key">focus</span>       Systems, Local AI, Remote Ops &amp; 3D/Video',
            '<span class="term-key">desk</span>        Arch + Hyprland, liquid DnB &amp; two house cats'
        ],
        meow: [
            '<span class="term-cmd">(=^･ω･^=)</span>  *purrs in Hyprland* — the cat and kitten approve.'
        ],
        'sudo rm -rf /': [
            '<span style="color:#E11D2E">permission denied:</span> nice try, Arch stays intact today.'
        ]
    };

    function appendTerm(html) {
        if (!termOutput) return;
        const div = document.createElement('div');
        div.className = 'term-line';
        div.innerHTML = html;
        termOutput.appendChild(div);
        termOutput.scrollTop = termOutput.scrollHeight;
    }

    function runCommand(raw) {
        const cmd = raw.trim().toLowerCase();
        if (!cmd || !termOutput) return;
        cmdHistory.unshift(raw.trim());
        historyPtr = -1;

        if (cmd === 'clear') {
            termOutput.innerHTML = '';
            return;
        }

        appendTerm(`<span class="term-prompt">❯</span> <span class="term-cmd">${raw.replace(/</g, '&lt;')}</span>`);
        const key = cmd === 'neofetch' ? 'fastfetch' : cmd;
        const res = commands[key];
        if (res) {
            res.forEach(line => appendTerm(line));
        } else {
            appendTerm(`<span class="term-muted">fish: unknown command '${cmd.replace(/</g, '&lt;')}'. try 'help'.</span>`);
        }
    }

    runCommand('fastfetch');

    if (termForm && termInput) {
        termForm.addEventListener('submit', (e) => {
            e.preventDefault();
            runCommand(termInput.value);
            termInput.value = '';
        });

        termInput.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowUp' && cmdHistory.length) {
                e.preventDefault();
                historyPtr = Math.min(historyPtr + 1, cmdHistory.length - 1);
                termInput.value = cmdHistory[historyPtr];
            } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                historyPtr = Math.max(historyPtr - 1, -1);
                termInput.value = historyPtr === -1 ? '' : cmdHistory[historyPtr];
            }
        });
    }

    document.querySelectorAll('.term-chip').forEach(chip => {
        chip.addEventListener('click', () => runCommand(chip.dataset.cmd));
    });

    return { runCommand };
}

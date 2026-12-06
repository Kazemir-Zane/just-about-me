export function initTerminal() {
    const termOutput = document.getElementById('term-output');
    const termForm = document.getElementById('term-form');
    const termInput = document.getElementById('term-input');
    const cmdHistory = [];
    let historyPtr = -1;

    const commands = {
        help: [
            '<span class="term-key">available commands:</span>',
            '  fastfetch    · host &amp; environment telemetry',
            '  ollama list  · local LLM &amp; speech inference stack',
            '  work         · remote operations &amp; infrastructure',
            '  projects     · production builds &amp; systems',
            '  whoami       · profile &amp; engineering focus',
            '  clear        · reset terminal buffer'
        ],
        fastfetch: [
            '<span class="term-key">user</span>      Pria Andara Mirza (Kazemir-Zane)',
            '<span class="term-key">os</span>        Arch Linux (x86_64)',
            '<span class="term-key">wm</span>        Hyprland · Wayland · Caelestia',
            '<span class="term-key">shell</span>     Fish · Agentic CLI &amp; MCP Tooling',
            '<span class="term-key">edge</span>      Cloudflare Tunnel · Self-Hosted Services',
            '<span class="term-key">degree</span>    B.S. Computer Systems · UNPAB (GPA 3.86)'
        ],
        'ollama list': [
            '<span class="term-muted">NAME                  SIZE      ROLE</span>',
            '<span class="term-key">qwen2.5-coder:32b</span>     19.8 GB   code generation &amp; systems architecture',
            '<span class="term-key">qwen3:8b</span>              5.2 GB    low-latency reasoning &amp; automation',
            '<span class="term-key">llama3.1:8b</span>           4.9 GB    general local inference',
            '<span class="term-muted">+ speech pipeline: Whisper (STT) · Piper (TTS)</span>'
        ],
        work: [
            '<span class="term-key">operations</span>  rainyfeel · senseigamesshop · digibross',
            '<span class="term-key">scope</span>       control panel administration, SLA support &amp; Discord ops',
            '<span class="term-key">infra</span>       dedicated game servers (Paper · Geyser · LuckPerms)',
            '<span class="term-key">hardware</span>    workstation tuning, OS deployment &amp; client systems'
        ],
        projects: [
            '<span class="term-key">01</span> mirza.is-a.dev — modular editorial portfolio &amp; live presence telemetry',
            '<span class="term-key">02</span> Self-Hosted Audio &amp; System Controller — Flask API via Cloudflare Tunnel',
            '<span class="term-key">03</span> Automated Server &amp; Community Ops — multi-store control panel workflows',
            '<span class="term-key">04</span> Local AI Inference Stack — Ollama LLMs, Whisper STT, Piper TTS &amp; MCP'
        ],
        whoami: [
            '<span class="term-key">name</span>        Pria Andara Mirza',
            '<span class="term-key">base</span>        Sumatera Utara, Indonesia (UTC+7)',
            '<span class="term-key">focus</span>       Systems Engineering, Local AI, Linux &amp; Remote Ops',
            '<span class="term-key">stack</span>       Python · C++ · Flask · SQL · Arch Linux · Hyprland'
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
            appendTerm(`<span class="term-muted">fish: command not found '${cmd.replace(/</g, '&lt;')}'. run 'help' for available commands.</span>`);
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

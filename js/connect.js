export function initConnect(showToast) {
    const secretForm = document.getElementById('secret-form');
    const secretInput = document.getElementById('secret-input');
    const secretCounter = document.getElementById('secret-counter');
    const secretSubmitBtn = document.getElementById('secret-submit-btn');

    if (!secretForm || !secretInput || !secretCounter || !secretSubmitBtn) return;

    secretInput.addEventListener('input', () => {
        secretCounter.textContent = `${secretInput.value.length} / 500`;
    });

    secretForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const message = secretInput.value.trim();
        if (!message) {
            secretInput.focus();
            return;
        }

        secretSubmitBtn.disabled = true;
        secretSubmitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i><span>SENDING...</span>';

        try {
            const res = await fetch('https://NAdriayan.pythonanywhere.com/api/kirim-pesan', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ pesan: message })
            });
            if (!res.ok) throw new Error(res.status);
            showToast('🕊️ ANONYMOUS NOTE DELIVERED!');
            secretInput.value = '';
            secretCounter.textContent = '0 / 500';
        } catch (_) {
            showToast('😥 FAILED TO DELIVER — TRY AGAIN');
        } finally {
            secretSubmitBtn.disabled = false;
            secretSubmitBtn.innerHTML = '<span>SEND NOTE</span><i class="fas fa-arrow-up-right-from-square"></i>';
        }
    });
}

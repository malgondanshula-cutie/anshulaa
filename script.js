document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const qrText = document.getElementById('qr-text');
    const colorDark = document.getElementById('color-dark');
    const colorLight = document.getElementById('color-light');
    const darkHex = document.getElementById('dark-hex');
    const lightHex = document.getElementById('light-hex');
    const generateBtn = document.getElementById('generate-btn');
    const downloadBtn = document.getElementById('download-btn');
    const shareBtn = document.getElementById('share-btn');
    const qrcodeContainer = document.getElementById('qrcode');
    const qrWrapper = document.getElementById('qr-wrapper');
    
    // QR Code Instance
    let qrCode = null;

    // Update hex display when color changes
    colorDark.addEventListener('input', (e) => {
        darkHex.textContent = e.target.value.toUpperCase();
        if (qrCode && qrText.value.trim() !== '') {
            generateQRCode();
        }
    });

    colorLight.addEventListener('input', (e) => {
        lightHex.textContent = e.target.value.toUpperCase();
        if (qrCode && qrText.value.trim() !== '') {
            generateQRCode();
        }
    });

    // Generate QR Code on enter key
    qrText.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            generateQRCode();
        }
    });

    // Generate Button click
    generateBtn.addEventListener('click', generateQRCode);

    function generateQRCode() {
        const text = qrText.value.trim();
        
        if (!text) {
            // Add a subtle shake animation to input if empty
            const inputWrapper = document.querySelector('.input-wrapper');
            inputWrapper.animate([
                { transform: 'translateX(0)' },
                { transform: 'translateX(-10px)' },
                { transform: 'translateX(10px)' },
                { transform: 'translateX(-10px)' },
                { transform: 'translateX(10px)' },
                { transform: 'translateX(0)' }
            ], {
                duration: 400,
                easing: 'ease-in-out'
            });
            qrText.focus();
            return;
        }

        // Change button state
        const originalBtnHtml = generateBtn.innerHTML;
        generateBtn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i><span>Generating...</span>';
        generateBtn.disabled = true;

        setTimeout(() => {
            // Clear previous QR code
            qrcodeContainer.innerHTML = '';
            
            // Create new QR code
            qrCode = new QRCode(qrcodeContainer, {
                text: text,
                width: 256,
                height: 256,
                colorDark: colorDark.value,
                colorLight: colorLight.value,
                correctLevel: QRCode.CorrectLevel.H
            });

            // Update UI state
            qrWrapper.classList.add('has-code');
            downloadBtn.disabled = false;
            
            // Enable Web Share API if available
            if (navigator.share) {
                shareBtn.disabled = false;
            }

            // Restore button
            generateBtn.innerHTML = originalBtnHtml;
            generateBtn.disabled = false;
        }, 300); // Small delay to show the loading state briefly
    }

    // Download functionality
    downloadBtn.addEventListener('click', () => {
        const canvas = qrcodeContainer.querySelector('canvas');
        if (!canvas) return;

        const url = canvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.download = 'qr-code.png';
        link.href = url;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    });

    // Share functionality
    shareBtn.addEventListener('click', async () => {
        const canvas = qrcodeContainer.querySelector('canvas');
        if (!canvas) return;

        try {
            canvas.toBlob(async (blob) => {
                const file = new File([blob], 'qr-code.png', { type: 'image/png' });
                
                if (navigator.canShare && navigator.canShare({ files: [file] })) {
                    await navigator.share({
                        title: 'My QR Code',
                        text: 'Check out this QR Code!',
                        files: [file]
                    });
                } else {
                    alert('Sharing images is not supported on this device/browser.');
                }
            });
        } catch (error) {
            console.error('Error sharing:', error);
        }
    });
});

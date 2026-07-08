const htmlCode = document.getElementById('html-code');
const cssCode = document.getElementById('css-code');
const jsCode = document.getElementById('js-code');
const previewFrame = document.getElementById('preview-frame');

const tabBtns = document.querySelectorAll('.tab-btn');
const editorBoxes = document.querySelectorAll('.editor-box');

const btnRun = document.getElementById('btn-run');
const btnCopy = document.getElementById('btn-copy');
const btnDownload = document.getElementById('btn-download');
const btnClear = document.getElementById('btn-clear');
const btnFullscreen = document.getElementById('btn-fullscreen');
const themeToggle = document.getElementById('theme-toggle');

const charCount = document.getElementById('char-count');
const wordCount = document.getElementById('word-count');
const saveStatus = document.getElementById('save-status');

function loadSavedCode() {
    htmlCode.value = localStorage.getItem('lce-html') || '';
    cssCode.value = localStorage.getItem('lce-css') || '';
    jsCode.value = localStorage.getItem('lce-js') || '';
    
    const isDark = localStorage.getItem('lce-theme') === 'dark';
    if (isDark) {
        document.body.classList.add('dark-mode');
        themeToggle.textContent = '☀️';
    }
}

function saveToLocalStorage() {
    localStorage.setItem('lce-html', htmlCode.value);
    localStorage.setItem('lce-css', cssCode.value);
    localStorage.setItem('lce-js', jsCode.value);
    
    saveStatus.textContent = 'Saving...';
    setTimeout(() => {
        saveStatus.textContent = 'Auto-saved';
    }, 500);
}

function runCode() {
    const html = htmlCode.value;
    const css = `<style>${cssCode.value}</style>`;
    const js = `<script>${jsCode.value}<\/script>`;
    
    const previewDocument = previewFrame.contentDocument || previewFrame.contentWindow.document;
    
    previewDocument.open();
    previewDocument.write(html + css + js);
    previewDocument.close();
    
    updateStats();
}

function updateStats() {
    const text = htmlCode.value + ' ' + cssCode.value + ' ' + jsCode.value;
    charCount.textContent = `Characters: ${text.length}`;
    
    const words = text.trim().split(/\s+/).filter(word => word.length > 0).length;
    wordCount.textContent = `Words: ${words}`;
}

[htmlCode, cssCode, jsCode].forEach(editor => {
    editor.addEventListener('input', () => {
        saveToLocalStorage();
        runCode();
    });
});

tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        tabBtns.forEach(t => t.classList.remove('active'));
        editorBoxes.forEach(box => box.classList.remove('active-editor'));
        
        btn.classList.add('active');

        const targetId = btn.getAttribute('data-target');
        document.getElementById(targetId).classList.add('active-editor');
    });
});

btnRun.addEventListener('click', runCode);

btnClear.addEventListener('click', () => {
    if (confirm('Are you sure you want to clear all editors?')) {
        htmlCode.value = '';
        cssCode.value = '';
        jsCode.value = '';
        saveToLocalStorage();
        runCode();
    }
});

btnCopy.addEventListener('click', () => {
    const fullCode = `<!-- HTML -->\n${htmlCode.value}\n\n/* CSS */\n${cssCode.value}\n\n// JavaScript\n${jsCode.value}`;
    navigator.clipboard.writeText(fullCode).then(() => {
        const originalText = btnCopy.innerHTML;
        btnCopy.innerHTML = '✅ Copied!';
        setTimeout(() => {
            btnCopy.innerHTML = originalText;
        }, 2000);
    });
});


btnDownload.addEventListener('click', downloadFiles);

function downloadFiles() {
    function downloadFile(filename, content, type) {
        const blob = new Blob([content], { type });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Live Code Project</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>
${htmlCode.value}
    <script src="script.js"><\/script>
</body>
</html>`;

    downloadFile('index.html', htmlContent, 'text/html');
    downloadFile('style.css', cssCode.value, 'text/css');
    downloadFile('script.js', jsCode.value, 'text/javascript');
}

themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    themeToggle.textContent = isDark ? '☀️' : '🌙';
    localStorage.setItem('lce-theme', isDark ? 'dark' : 'light');
});

btnFullscreen.addEventListener('click', () => {
    const previewContainer = document.getElementById('preview-wrapper');
    previewContainer.classList.toggle('fullscreen');
    if (previewContainer.classList.contains('fullscreen')) {
        btnFullscreen.textContent = '✕';
        btnFullscreen.title = 'Exit Full Screen';
    } else {
        btnFullscreen.textContent = '⛶';
        btnFullscreen.title = 'Full Screen';
    }
});

window.onload = () => {
    loadSavedCode();
    runCode();
};

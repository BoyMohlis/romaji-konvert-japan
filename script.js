document.addEventListener('DOMContentLoaded', function() {
    // ========== ELEMEN DOM ==========
    const romajiInput = document.getElementById('romaji-input');
    const translateBtn = document.getElementById('translate-btn');
    const autoTranslate = document.getElementById('auto-translate');
    const showKanji = document.getElementById('show-kanji');
    const loading = document.getElementById('loading');
    const results = document.getElementById('results');
    
    // Text-to-speech elements
    const pronounceBtn = document.getElementById('pronounce-btn');
    const voiceSelect = document.getElementById('voice-select');
    const speedSelect = document.getElementById('speed-select');
    
    // Elemen hasil
    const hiraganaText = document.getElementById('hiragana-text');
    const katakanaText = document.getElementById('katakana-text');
    const kanjiText = document.getElementById('kanji-text');
    const kanjiReading = document.getElementById('kanji-reading');
    const meaningText = document.getElementById('meaning-text');
    
    const historyList = document.getElementById('history-list');
    
    // ========== VARIABEL TEXT-TO-SPEECH ==========
    let speech = null;
    let voices = [];
    let isSpeaking = false;
    let currentText = '';
    
    // ========== INISIALISASI TEXT-TO-SPEECH ==========
    function initTextToSpeech() {
        // Cek browser support
        if (!('speechSynthesis' in window)) {
            if (pronounceBtn) {
                pronounceBtn.disabled = true;
                pronounceBtn.innerHTML = '<i class="fas fa-volume-mute"></i> Browser Tidak Support';
            }
            return;
        }
        
        speech = window.speechSynthesis;
        
        // Ambil daftar suara yang tersedia
        function loadVoices() {
            voices = speech.getVoices();
            
            if (voiceSelect) {
                voiceSelect.innerHTML = '<option value="">Suara Default</option>';
                
                // Filter suara bahasa Jepang
                const japaneseVoices = voices.filter(voice => 
                    voice.lang.startsWith('ja') || 
                    voice.name.toLowerCase().includes('japanese')
                );
                
                // Juga tampilkan suara lainnya
                const otherVoices = voices.filter(voice => 
                    !voice.lang.startsWith('ja') && 
                    !voice.name.toLowerCase().includes('japanese')
                );
                
                // Tambahkan suara Jepang
                japaneseVoices.forEach((voice, i) => {
                    const option = document.createElement('option');
                    option.value = i;
                    option.textContent = `🇯🇵 ${voice.name} (${voice.lang})`;
                    voiceSelect.appendChild(option);
                });
                
                // Tambahkan suara lainnya
                otherVoices.forEach((voice, i) => {
                    const option = document.createElement('option');
                    option.value = i + japaneseVoices.length;
                    option.textContent = `${voice.name} (${voice.lang})`;
                    voiceSelect.appendChild(option);
                });
            }
        }
        
        // Load voices ketika tersedia
        if (speech.onvoiceschanged !== undefined) {
            speech.onvoiceschanged = loadVoices;
        }
        
        loadVoices(); // Load initial voices
    }
    
    // ========== FUNGSI TEXT-TO-SPEECH ==========
    function speakJapanese(text) {
        if (!speech || !text) return;
        
        // Stop speech yang sedang berjalan
        if (isSpeaking) {
            speech.cancel();
            isSpeaking = false;
            if (pronounceBtn) {
                pronounceBtn.classList.remove('playing');
                pronounceBtn.innerHTML = '<i class="fas fa-volume-up"></i> Dengarkan Pelafalan';
            }
            hideVisualizer();
            return;
        }
        
        currentText = text;
        
        // Buat utterance
        const utterance = new SpeechSynthesisUtterance(text);
        
        // Set bahasa Jepang
        utterance.lang = 'ja-JP';
        
        // Ambil kecepatan dari select
        const speed = speedSelect ? parseFloat(speedSelect.value) : 1;
        utterance.rate = speed;
        
        // Pilih voice jika dipilih
        if (voiceSelect && voiceSelect.value !== '') {
            const voiceIndex = parseInt(voiceSelect.value);
            if (voices[voiceIndex]) {
                utterance.voice = voices[voiceIndex];
            }
        }
        
        // Event handlers
        utterance.onstart = function() {
            isSpeaking = true;
            if (pronounceBtn) {
                pronounceBtn.classList.add('playing');
                pronounceBtn.innerHTML = '<i class="fas fa-stop"></i> Berhenti';
            }
            showVisualizer();
        };
        
        utterance.onend = function() {
            isSpeaking = false;
            if (pronounceBtn) {
                pronounceBtn.classList.remove('playing');
                pronounceBtn.innerHTML = '<i class="fas fa-volume-up"></i> Dengarkan Pelafalan';
            }
            hideVisualizer();
        };
        
        utterance.onerror = function(event) {
            console.error('Speech error:', event);
            isSpeaking = false;
            if (pronounceBtn) {
                pronounceBtn.classList.remove('playing');
                pronounceBtn.innerHTML = '<i class="fas fa-volume-up"></i> Dengarkan Pelafalan';
            }
            hideVisualizer();
            alert('Gagal memutar suara. Pastikan browser mendukung text-to-speech.');
        };
        
        // Mulai bicara
        speech.speak(utterance);
    }
    
    // Fungsi untuk visualizer
    function showVisualizer() {
        let visualizer = document.querySelector('.audio-visualizer');
        if (!visualizer) {
            visualizer = document.createElement('div');
            visualizer.className = 'audio-visualizer';
            visualizer.innerHTML = '<div></div><div></div><div></div><div></div><div></div>';
            if (pronounceBtn) {
                pronounceBtn.after(visualizer);
            }
        }
        visualizer.classList.add('active');
    }
    
    function hideVisualizer() {
        const visualizer = document.querySelector('.audio-visualizer');
        if (visualizer) {
            visualizer.classList.remove('active');
        }
    }
    
    // ========== KONVERSI ROMAJI-KANA ==========
    function romajiToKana(romaji) {
        // Mapping sederhana untuk demo
        const kanaMap = {
            'a': ['あ', 'ア'], 'i': ['い', 'イ'], 'u': ['う', 'ウ'], 'e': ['え', 'エ'], 'o': ['お', 'オ'],
            'ka': ['か', 'カ'], 'ki': ['き', 'キ'], 'ku': ['く', 'ク'], 'ke': ['け', 'ケ'], 'ko': ['こ', 'コ'],
            'sa': ['さ', 'サ'], 'shi': ['し', 'シ'], 'su': ['す', 'ス'], 'se': ['せ', 'セ'], 'so': ['そ', 'ソ'],
            'ta': ['た', 'タ'], 'chi': ['ち', 'チ'], 'tsu': ['つ', 'ツ'], 'te': ['て', 'テ'], 'to': ['と', 'ト'],
            'na': ['な', 'ナ'], 'ni': ['に', 'ニ'], 'nu': ['ぬ', 'ヌ'], 'ne': ['ね', 'ネ'], 'no': ['の', 'ノ'],
            'ha': ['は', 'ハ'], 'hi': ['ひ', 'ヒ'], 'fu': ['ふ', 'フ'], 'he': ['へ', 'ヘ'], 'ho': ['ほ', 'ホ'],
            'ma': ['ま', 'マ'], 'mi': ['み', 'ミ'], 'mu': ['む', 'ム'], 'me': ['め', 'メ'], 'mo': ['も', 'モ'],
            'ya': ['や', 'ヤ'], 'yu': ['ゆ', 'ユ'], 'yo': ['よ', 'ヨ'],
            'ra': ['ら', 'ラ'], 'ri': ['り', 'リ'], 'ru': ['る', 'ル'], 're': ['れ', 'レ'], 'ro': ['ろ', 'ロ'],
            'wa': ['わ', 'ワ'], 'wo': ['を', 'ヲ'], 'n': ['ん', 'ン'],
            'ga': ['が', 'ガ'], 'gi': ['ぎ', 'ギ'], 'gu': ['ぐ', 'グ'], 'ge': ['げ', 'ゲ'], 'go': ['ご', 'ゴ'],
            'za': ['ざ', 'ザ'], 'ji': ['じ', 'ジ'], 'zu': ['ず', 'ズ'], 'ze': ['ぜ', 'ゼ'], 'zo': ['ぞ', 'ゾ'],
            'da': ['だ', 'ダ'], 'de': ['で', 'デ'], 'do': ['ど', 'ド'],
            'ba': ['ば', 'バ'], 'bi': ['び', 'ビ'], 'bu': ['ぶ', 'ブ'], 'be': ['べ', 'ベ'], 'bo': ['ぼ', 'ボ'],
            'pa': ['ぱ', 'パ'], 'pi': ['ぴ', 'ピ'], 'pu': ['ぷ', 'プ'], 'pe': ['ぺ', 'ペ'], 'po': ['ぽ', 'ポ'],
            
            // Kata umum langsung
            'konnichiwa': ['こんにちは', 'コンニチハ'],
            'arigatou': ['ありがとう', 'アリガトウ'],
            'sumimasen': ['すみません', 'スミマセン'],
            'ohayou': ['おはよう', 'オハヨウ'],
            'konbanwa': ['こんばんは', 'コンバンハ'],
            'sayonara': ['さようなら', 'サヨウナラ'],
            'hai': ['はい', 'ハイ'],
            'iie': ['いいえ', 'イイエ'],
            'onegai': ['おねがい', 'オネガイ'],
            'gomen': ['ごめん', 'ゴメン']
        };
        
        const input = romaji.toLowerCase().trim();
        let hiragana = '';
        let katakana = '';
        
        // Cek kata lengkap dulu
        if (kanaMap[input]) {
            return {
                hiragana: kanaMap[input][0],
                katakana: kanaMap[input][1],
                reading: kanaMap[input][0] // untuk text-to-speech
            };
        }
        
        // Konversi per suku kata
        let i = 0;
        while (i < input.length) {
            let found = false;
            
            // Cek 3 karakter
            if (i + 3 <= input.length) {
                const three = input.substr(i, 3);
                if (kanaMap[three]) {
                    hiragana += kanaMap[three][0];
                    katakana += kanaMap[three][1];
                    i += 3;
                    found = true;
                }
            }
            
            // Cek 2 karakter
            if (!found && i + 2 <= input.length) {
                const two = input.substr(i, 2);
                if (kanaMap[two]) {
                    hiragana += kanaMap[two][0];
                    katakana += kanaMap[two][1];
                    i += 2;
                    found = true;
                }
            }
            
            // Cek 1 karakter
            if (!found && i + 1 <= input.length) {
                const one = input.substr(i, 1);
                if (kanaMap[one]) {
                    hiragana += kanaMap[one][0];
                    katakana += kanaMap[one][1];
                    i += 1;
                    found = true;
                }
            }
            
            // Jika tidak ditemukan
            if (!found) {
                hiragana += input[i];
                katakana += input[i];
                i += 1;
            }
        }
        
        return {
            hiragana: hiragana,
            katakana: katakana,
            reading: hiragana
        };
    }
    
    // ========== FUNGSI TERJEMAHAN ==========
    async function getKanjiAndMeaning(word) {
        // Kamus lokal
        const dictionary = {
            'konnichiwa': { 
                kanji: '今日は', 
                reading: 'こんにちは', 
                english: 'hello, good afternoon' 
            },
            'arigatou': { 
                kanji: '有難う', 
                reading: 'ありがとう', 
                english: 'thank you' 
            },
            'arigatou gozaimasu': { 
                kanji: '有難うございます', 
                reading: 'ありがとうございます', 
                english: 'thank you (polite)' 
            },
            'sumimasen': { 
                kanji: '済みません', 
                reading: 'すみません', 
                english: 'excuse me, sorry' 
            },
            'gomen nasai': { 
                kanji: '御免なさい', 
                reading: 'ごめんなさい', 
                english: 'I am sorry' 
            },
            'ohayou': { 
                kanji: 'お早う', 
                reading: 'おはよう', 
                english: 'good morning' 
            },
            'konbanwa': { 
                kanji: '今晩は', 
                reading: 'こんばんは', 
                english: 'good evening' 
            },
            'sayonara': { 
                kanji: 'さようなら', 
                reading: 'さようなら', 
                english: 'goodbye' 
            },
            'ai': { 
                kanji: '愛', 
                reading: 'あい', 
                english: 'love' 
            },
            'nihongo': { 
                kanji: '日本語', 
                reading: 'にほんご', 
                english: 'Japanese language' 
            },
            'gakusei': { 
                kanji: '学生', 
                reading: 'がくせい', 
                english: 'student' 
            },
            'sensei': { 
                kanji: '先生', 
                reading: 'せんせい', 
                english: 'teacher' 
            },
            'tomodachi': { 
                kanji: '友達', 
                reading: 'ともだち', 
                english: 'friend' 
            },
            'namae': { 
                kanji: '名前', 
                reading: 'なまえ', 
                english: 'name' 
            },
            'sakura': { 
                kanji: '桜', 
                reading: 'さくら', 
                english: 'cherry blossom' 
            },
            'inu': { 
                kanji: '犬', 
                reading: 'いぬ', 
                english: 'dog' 
            },
            'neko': { 
                kanji: '猫', 
                reading: 'ねこ', 
                english: 'cat' 
            },
            'hon': { 
                kanji: '本', 
                reading: 'ほん', 
                english: 'book' 
            }
        };
        
        const lowerWord = word.toLowerCase().trim();
        
        if (dictionary[lowerWord]) {
            return dictionary[lowerWord];
        }
        
        // Coba API jika tidak ada di kamus lokal
        try {
            const response = await fetch(
                `https://corsproxy.io/?https://jisho.org/api/v1/search/words?keyword=${encodeURIComponent(word)}`
            );
            const data = await response.json();
            
            if (data.data && data.data.length > 0) {
                const first = data.data[0];
                return {
                    kanji: first.japanese[0]?.word || '',
                    reading: first.japanese[0]?.reading || '',
                    english: first.senses[0]?.english_definitions?.join(', ') || ''
                };
            }
        } catch (error) {
            console.log('API error:', error);
        }
        
        return null;
    }
    
    function translateToIndonesian(english) {
        const translations = {
            'hello': 'halo',
            'good afternoon': 'selamat siang',
            'thank you': 'terima kasih',
            'excuse me': 'permisi',
            'sorry': 'maaf',
            'good morning': 'selamat pagi',
            'good evening': 'selamat malam',
            'goodbye': 'selamat tinggal',
            'love': 'cinta',
            'Japanese language': 'bahasa Jepang',
            'student': 'siswa, murid',
            'teacher': 'guru',
            'friend': 'teman',
            'name': 'nama',
            'cherry blossom': 'bunga sakura',
            'dog': 'anjing',
            'cat': 'kucing',
            'book': 'buku'
        };
        
        const lower = english.toLowerCase();
        for (const [key, value] of Object.entries(translations)) {
            if (lower.includes(key.toLowerCase())) {
                return value;
            }
        }
        
        return english; // Kembalikan aslinya jika tidak ditemukan
    }
    
    // ========== FUNGSI UTAMA ==========
    async function translateText(text) {
        if (!text || text.trim() === '') {
            resetResults();
            return;
        }
        
        loading.style.display = 'block';
        results.style.opacity = '0.5';
        
        try {
            // 1. Konversi ke Kana
            const kana = romajiToKana(text);
            hiraganaText.textContent = kana.hiragana || '-';
            katakanaText.textContent = kana.katakana || '-';
            
            // 2. Cari Kanji & arti
            const kanjiData = await getKanjiAndMeaning(text);
            
            if (kanjiData && kanjiData.kanji && showKanji.checked) {
                kanjiText.textContent = kanjiData.kanji;
                kanjiReading.textContent = `Cara baca: ${kanjiData.reading}`;
                
                // Untuk text-to-speech, gunakan reading (hiragana)
                currentText = kanjiData.reading || kana.hiragana;
                
                // Terjemahkan
                const indoMeaning = translateToIndonesian(kanjiData.english);
                meaningText.textContent = indoMeaning;
            } else {
                kanjiText.textContent = '-';
                kanjiReading.textContent = '-';
                currentText = kana.hiragana; // Untuk text-to-speech
                
                const indoMeaning = translateToIndonesian(text);
                meaningText.textContent = indoMeaning;
            }
            
            // Simpan ke riwayat
            saveToHistory({
                romaji: text,
                hiragana: kana.hiragana,
                katakana: kana.katakana,
                kanji: kanjiData?.kanji || '-',
                meaning: meaningText.textContent
            });
            
        } catch (error) {
            console.error('Error:', error);
            meaningText.textContent = 'Terjadi kesalahan';
        } finally {
            loading.style.display = 'none';
            results.style.opacity = '1';
        }
    }
    
    // ========== FUNGSI BANTUAN ==========
    function resetResults() {
        hiraganaText.textContent = '-';
        katakanaText.textContent = '-';
        kanjiText.textContent = '-';
        kanjiReading.textContent = '-';
        meaningText.textContent = '-';
        currentText = '';
    }
    
    function saveToHistory(item) {
        let history = JSON.parse(localStorage.getItem('jpHistory') || '[]');
        history.push({
            ...item,
            time: new Date().toLocaleTimeString()
        });
        
        if (history.length > 20) history = history.slice(-20);
        localStorage.setItem('jpHistory', JSON.stringify(history));
        renderHistory();
    }
    
    function renderHistory() {
        if (!historyList) return;
        
        const history = JSON.parse(localStorage.getItem('jpHistory') || '[]');
        
        if (history.length === 0) {
            historyList.innerHTML = '<div class="empty-history">Belum ada riwayat</div>';
            return;
        }
        
        historyList.innerHTML = '';
        history.slice().reverse().forEach(item => {
            const div = document.createElement('div');
            div.className = 'history-item';
            div.innerHTML = `
                <div>
                    <strong>${item.romaji}</strong>
                    <div class="history-kana">${item.hiragana}</div>
                </div>
                <div class="history-meaning">${item.meaning}</div>
            `;
            
            div.addEventListener('click', () => {
                romajiInput.value = item.romaji;
                translateText(item.romaji);
            });
            
            historyList.appendChild(div);
        });
    }
    
    // ========== EVENT LISTENERS ==========
    translateBtn.addEventListener('click', () => {
        translateText(romajiInput.value.trim());
    });
    
    romajiInput.addEventListener('keyup', (e) => {
        if (e.key === 'Enter') {
            translateText(romajiInput.value.trim());
        } else if (autoTranslate.checked) {
            clearTimeout(window.autoTimer);
            window.autoTimer = setTimeout(() => {
                translateText(romajiInput.value.trim());
            }, 800);
        }
    });
    
    // Tombol text-to-speech
    if (pronounceBtn) {
        pronounceBtn.addEventListener('click', () => {
            if (currentText) {
                speakJapanese(currentText);
            } else {
                alert('Belum ada teks untuk didengarkan. Ketik sesuatu terlebih dahulu.');
            }
        });
    }
    
    // Contoh kata
    document.querySelectorAll('.example').forEach(el => {
        el.addEventListener('click', () => {
            romajiInput.value = el.dataset.text;
            translateText(el.dataset.text);
        });
    });
    
    // Tombol copy
    document.querySelectorAll('.copy-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const target = this.dataset.target;
            const text = document.getElementById(target).textContent;
            
            navigator.clipboard.writeText(text).then(() => {
                const original = this.innerHTML;
                this.innerHTML = '<i class="fas fa-check"></i>';
                this.style.background = '#2ecc71';
                
                setTimeout(() => {
                    this.innerHTML = original;
                    this.style.background = '';
                }, 2000);
            });
        });
    });
    
    // ========== INISIALISASI ==========
    initTextToSpeech();
    renderHistory();
    
    // Contoh awal
    setTimeout(() => {
        if (!romajiInput.value.trim()) {
            romajiInput.value = 'konnichiwa';
            translateText('konnichiwa');
        }
    }, 500);
    
    // Tambah tombol play di setiap result card
    function addPlayButtons() {
        document.querySelectorAll('.result-card').forEach(card => {
            const header = card.querySelector('.result-header');
            if (header && !card.querySelector('.play-btn')) {
                const playBtn = document.createElement('button');
                playBtn.className = 'play-btn';
                playBtn.innerHTML = '<i class="fas fa-volume-up"></i>';
                playBtn.title = 'Dengarkan pelafalan';
                
                playBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const text = card.querySelector('.result-text').textContent;
                    if (text && text !== '-') {
                        speakJapanese(text);
                    }
                });
                
                header.appendChild(playBtn);
            }
        });
    }
    
    // Update play buttons setiap kali hasil berubah
    const observer = new MutationObserver(addPlayButtons);
    if (results) {
        observer.observe(results, { childList: true, subtree: true });
    }
});
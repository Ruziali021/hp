/* =========================================================
   NOZIMA BIRTHDAY — FINAL SCRIPT (v2)
   Yangilanish: "KIRMAYMAN" tugmasi endi butun ekran
   bo'ylab qochadi va sichqoncha yaqinlashganda ham
   oldindan sezib chetlanadi.
========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    const reduceMotion =
        window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

    /* =====================================================
       SAHIFALAR
    ===================================================== */

    const pages = [
        ...document.querySelectorAll(".page")
    ];

    let currentPage = "page1";


    function showPage(pageId) {

        const target =
            document.getElementById(pageId);

        if (!target) {
            console.error("Page topilmadi:", pageId);
            return;
        }

        pages.forEach(page => page.classList.remove("active"));

        target.classList.add("active");

        currentPage = pageId;

        if (musicPlayer) {

            musicPlayer.classList.toggle(
                "visible",
                pageId !== "page1"
            );

        }

        if (pageId === "page4") {
            startReasons();
        } else {
            stopReasons();
        }

        /* Page1'ga qaytilganda qochqoq tugma
           o'z joyiga tinch qaytadi */
        if (pageId === "page1") {
            resetEscapeButton();
        } else {
            disarmEscapeChase();
        }

        window.scrollTo({
            top: 0,
            behavior: reduceMotion ? "auto" : "smooth"
        });

    }


    /* =====================================================
       MUSIC
    ===================================================== */

    const music = document.getElementById("music");
    const musicPlayer = document.getElementById("musicPlayer");
    const playButton = document.getElementById("playButton");
    const muteButton = document.getElementById("muteButton");
    const progressBar = document.getElementById("progressBar");
    const volumeBar = document.getElementById("volumeBar");
    const currentTimeEl = document.getElementById("currentTime");
    const durationEl = document.getElementById("duration");
    const prevButton = document.getElementById("prevButton");
    const nextMusicButton = document.getElementById("nextMusicButton");


    function formatTime(seconds) {

        if (!Number.isFinite(seconds)) return "00:00";

        const min = Math.floor(seconds / 60);
        const sec = Math.floor(seconds % 60);

        return (
            String(min).padStart(2, "0") + ":" +
            String(sec).padStart(2, "0")
        );

    }


    function startMusic() {

        if (!music) return;

        music.volume = volumeBar ? Number(volumeBar.value) : .65;

        const promise = music.play();

        if (promise) {

            promise
                .then(() => {
                    if (playButton) playButton.textContent = "❚❚";
                })
                .catch(() => {
                    console.log("Brauzer autoplayni blokladi.");
                });

        }

    }


    if (playButton && music) {

        playButton.addEventListener("click", () => {

            if (music.paused) {
                startMusic();
            } else {
                music.pause();
                playButton.textContent = "▶";
            }

        });

    }


    if (muteButton && music) {

        muteButton.addEventListener("click", () => {

            music.muted = !music.muted;

            muteButton.textContent = music.muted ? "🔇" : "🔊";

        });

    }


    if (volumeBar && music) {

        volumeBar.addEventListener("input", () => {

            music.volume = Number(volumeBar.value);
            music.muted = false;

            if (muteButton) muteButton.textContent = "🔊";

        });

    }


    if (progressBar && music) {

        progressBar.addEventListener("input", () => {

            if (!music.duration) return;

            music.currentTime =
                (Number(progressBar.value) / 100) * music.duration;

        });

    }


    if (music) {

        music.addEventListener("loadedmetadata", () => {
            if (durationEl) {
                durationEl.textContent = formatTime(music.duration);
            }
        });

        music.addEventListener("timeupdate", () => {

            if (currentTimeEl) {
                currentTimeEl.textContent = formatTime(music.currentTime);
            }

            if (progressBar && music.duration) {
                progressBar.value =
                    (music.currentTime / music.duration) * 100;
            }

        });

        music.addEventListener("play", () => {
            if (playButton) playButton.textContent = "❚❚";
        });

        music.addEventListener("pause", () => {
            if (playButton) playButton.textContent = "▶";
        });

    }


    if (prevButton && music) {
        prevButton.addEventListener("click", () => {
            music.currentTime = 0;
            startMusic();
        });
    }

    if (nextMusicButton && music) {
        nextMusicButton.addEventListener("click", () => {
            music.currentTime = 0;
            startMusic();
        });
    }


    /* =====================================================
       KIRAMAN
    ===================================================== */

    const enterButton = document.getElementById("enterButton");

    if (enterButton) {

        enterButton.addEventListener("click", () => {
            startMusic();
            showPage("page2");
        });

    }


    /* =====================================================
       KIRMAYMAN — BUTUN EKRAN BO'YLAB QOCHADIGAN TUGMA
       - Ustiga sichqoncha yaqinlashsa avvaldan sezib qochadi
       - Bosilsa yoki teginilsa ham chetga sakraydi
       - Telefonda va planshetda ham ishlaydi (pointer events)
    ===================================================== */

    const escapeArea = document.getElementById("escapeArea");
    const escapeButton = document.getElementById("escapeButton");

    const CHASE_RADIUS = 170;   // shu masofada sichqoncha sezila boshlaydi
    const EDGE_PADDING = 18;    // ekran chetidan qoladigan bo'sh joy

    let escapeActive = false;   // tugma "erkin" (fixed) holatga o'tganmi
    let chaseHandlerBound = false;
    let escapeMoveCount = 0;

    const teaseLines = [
        "Ushlab bo‘lmaydi 😏",
        "Yana urinib ko‘r 😄",
        "Sekinroq bo‘l 🏃",
        "Yo‘q-yo‘q, bu yoqqa emas 😅",
        "Deyarli tutding! ...deyarli 🙈"
    ];


    function armEscapeButton() {

        if (
            !escapeArea ||
            !escapeButton ||
            escapeActive
        ) {
            return;
        }

        /* Boshlang'ich holatini xotirada saqlaymiz,
           keyin qaytarish uchun kerak bo'ladi */

        const rect = escapeButton.getBoundingClientRect();

        escapeButton.style.width = `${rect.width}px`;
        escapeButton.style.height = `${rect.height}px`;

        escapeButton.classList.add("is-fleeing");

        escapeButton.style.position = "fixed";
        escapeButton.style.left = `${rect.left}px`;
        escapeButton.style.top = `${rect.top}px`;
        escapeButton.style.margin = "0";
        escapeButton.style.zIndex = "9999";

        escapeActive = true;

    }


    function resetEscapeButton() {

        if (!escapeButton) return;

        escapeActive = false;
        escapeMoveCount = 0;

        escapeButton.classList.remove("is-fleeing");

        escapeButton.style.position = "";
        escapeButton.style.left = "";
        escapeButton.style.top = "";
        escapeButton.style.width = "";
        escapeButton.style.height = "";
        escapeButton.style.margin = "";
        escapeButton.style.zIndex = "";
        escapeButton.style.transform = "";

        escapeButton.textContent = "KIRMAYMAN 😏";

    }


    function disarmEscapeChase() {
        /* faqat kuzatishni to'xtatamiz, joyini
           keyingi page1'ga qaytishda tozalaymiz */
    }


    function randomEscapePosition(fromX, fromY) {

        const buttonWidth = escapeButton.offsetWidth || 170;
        const buttonHeight = escapeButton.offsetHeight || 55;

        const maxX =
            Math.max(
                EDGE_PADDING,
                window.innerWidth - buttonWidth - EDGE_PADDING
            );

        const maxY =
            Math.max(
                EDGE_PADDING,
                window.innerHeight - buttonHeight - EDGE_PADDING
            );

        let x = EDGE_PADDING + Math.random() * (maxX - EDGE_PADDING);
        let y = EDGE_PADDING + Math.random() * (maxY - EDGE_PADDING);

        /* Agar sichqoncha koordinatasi berilgan bo'lsa,
           kursordan uzoqroq nuqta tanlashga harakat qilamiz */

        if (
            typeof fromX === "number" &&
            typeof fromY === "number"
        ) {

            let best = { x, y, dist: -1 };

            for (let i = 0; i < 6; i++) {

                const candidateX =
                    EDGE_PADDING +
                    Math.random() * (maxX - EDGE_PADDING);

                const candidateY =
                    EDGE_PADDING +
                    Math.random() * (maxY - EDGE_PADDING);

                const dist =
                    Math.hypot(
                        candidateX - fromX,
                        candidateY - fromY
                    );

                if (dist > best.dist) {
                    best = { x: candidateX, y: candidateY, dist };
                }

            }

            x = best.x;
            y = best.y;

        }

        return { x, y };

    }


    function fleeTo(x, y) {

        escapeButton.style.left = `${x}px`;
        escapeButton.style.top = `${y}px`;

        escapeMoveCount++;

        if (escapeMoveCount > 1) {

            const line =
                teaseLines[
                (escapeMoveCount - 2) % teaseLines.length
                    ];

            escapeButton.textContent = line;

        }

        escapeButton.classList.remove("hop");
        void escapeButton.offsetWidth;
        escapeButton.classList.add("hop");

    }


    function fleeFromPoint(pointerX, pointerY) {

        armEscapeButton();

        const { x, y } = randomEscapePosition(pointerX, pointerY);

        fleeTo(x, y);

    }


    if (escapeButton && escapeArea) {

        /* Kompyuterda: kursor yaqinlashsa oldindan qochadi */

        if (!reduceMotion) {

            document.addEventListener("pointermove", event => {

                if (currentPage !== "page1") return;

                if (event.pointerType !== "mouse") return;

                const rect =
                    escapeButton.getBoundingClientRect();

                const centerX = rect.left + rect.width / 2;
                const centerY = rect.top + rect.height / 2;

                const dist =
                    Math.hypot(
                        event.clientX - centerX,
                        event.clientY - centerY
                    );

                if (dist < CHASE_RADIUS) {

                    fleeFromPoint(
                        event.clientX,
                        event.clientY
                    );

                }

            });

        }

        /* Teginish / bosish — telefon va desktop uchun */

        escapeButton.addEventListener("pointerdown", event => {

            event.preventDefault();

            fleeFromPoint(event.clientX, event.clientY);

        });

        escapeButton.addEventListener("click", event => {

            event.preventDefault();

            fleeFromPoint(null, null);

        });

    }


    /* Ekran o'lchami o'zgarsa (masalan mobil aylantirilsa),
       tugma ekrandan tashqarida qolib ketmasin */

    window.addEventListener("resize", () => {

        if (!escapeActive || !escapeButton) return;

        const rect = escapeButton.getBoundingClientRect();

        const maxX = window.innerWidth - rect.width - EDGE_PADDING;
        const maxY = window.innerHeight - rect.height - EDGE_PADDING;

        const clampedX = Math.min(Math.max(EDGE_PADDING, rect.left), Math.max(EDGE_PADDING, maxX));
        const clampedY = Math.min(Math.max(EDGE_PADDING, rect.top), Math.max(EDGE_PADDING, maxY));

        escapeButton.style.left = `${clampedX}px`;
        escapeButton.style.top = `${clampedY}px`;

    });


    /* =====================================================
       KEYINGI SAHIFA TUGMALARI
    ===================================================== */

    document.querySelectorAll(".next-page-button").forEach(button => {

        button.addEventListener("click", event => {

            event.preventDefault();

            const next = button.dataset.next;

            if (next) showPage(next);

        });

    });


    /* =====================================================
       GLOBAL MODAL — RASM + VIDEO
    ===================================================== */

    const imageModal = document.getElementById("imageModal");
    const modalImage = document.getElementById("modalImage");
    const closeImage = document.getElementById("closeImage");

    let modalVideo = document.getElementById("modalVideo");

    if (imageModal && !modalVideo) {

        modalVideo = document.createElement("video");

        modalVideo.id = "modalVideo";
        modalVideo.controls = true;
        modalVideo.playsInline = true;
        modalVideo.preload = "metadata";
        modalVideo.style.display = "none";

        imageModal.appendChild(modalVideo);

    }


    function openImage(src) {

        if (!imageModal || !modalImage || !src) return;

        if (modalVideo) {
            modalVideo.pause();
            modalVideo.removeAttribute("src");
            modalVideo.load();
            modalVideo.style.display = "none";
        }

        modalImage.src = src;
        modalImage.style.display = "block";

        imageModal.classList.add("open");
        document.body.classList.add("modal-open");

    }


    function openVideo(src) {

        if (!imageModal || !modalVideo || !src) return;

        if (modalImage) {
            modalImage.src = "";
            modalImage.style.display = "none";
        }

        modalVideo.pause();
        modalVideo.src = src;
        modalVideo.controls = true;
        modalVideo.playsInline = true;
        modalVideo.style.display = "block";

        imageModal.classList.add("open");
        document.body.classList.add("modal-open");

        modalVideo.load();
        modalVideo.play().catch(() => {});

    }


    function closeModal() {

        if (!imageModal) return;

        imageModal.classList.remove("open");
        document.body.classList.remove("modal-open");

        if (modalImage) {
            modalImage.src = "";
            modalImage.style.display = "none";
        }

        if (modalVideo) {
            modalVideo.pause();
            modalVideo.currentTime = 0;
            modalVideo.removeAttribute("src");
            modalVideo.load();
            modalVideo.style.display = "none";
        }

    }


    if (closeImage) {

        closeImage.addEventListener("click", event => {
            event.preventDefault();
            event.stopPropagation();
            closeModal();
        });

    }


    if (imageModal) {

        imageModal.addEventListener("click", event => {
            if (event.target === imageModal) closeModal();
        });

    }


    document.addEventListener("keydown", event => {
        if (event.key === "Escape") closeModal();
    });


    /* =====================================================
       2-SAHIFA — RASMLAR
    ===================================================== */

    document.querySelectorAll(".memory-card").forEach(card => {

        card.addEventListener("click", event => {

            event.preventDefault();

            const image = card.querySelector("img");

            if (!image) return;

            openImage(image.currentSrc || image.src);

        });

    });


    /* =====================================================
       5-SAHIFA — GALEREYA (RASM + VIDEO)
    ===================================================== */

    document.querySelectorAll(".gallery-item").forEach(item => {

        item.addEventListener("click", event => {

            event.preventDefault();
            event.stopPropagation();

            const video = item.querySelector("video");

            if (video) {

                let src = video.currentSrc || video.src;

                if (!src) {
                    const source = video.querySelector("source");
                    if (source) src = source.src;
                }

                if (src) openVideo(src);

                return;

            }

            const image = item.querySelector("img");

            if (image) openImage(image.currentSrc || image.src);

        });

    });


    /* =====================================================
       3-SAHIFA — YURAK / XAT
    ===================================================== */

    const heartButton = document.getElementById("heartButton");
    const envelope = document.getElementById("envelope");
    const heartHint = document.getElementById("heartHint");
    const heartExplosion = document.getElementById("heartExplosion");
    const dramaticLetter = document.getElementById("dramaticLetter");
    const letterTyping = document.getElementById("letterTyping");
    const typingCursor = document.getElementById("typingCursor");

    const letterText = `
Azizim Jonim Nozima...

Seni tug‘ilgan kuning bilan
chin qalbimdan tabriklayman. ❤️

Yangi yoshing baxt,
quvonch va go‘zal lahzalarga
to‘la bo‘lsin.

Har bir orzuing amalga oshsin.

Har bir kuning tabassum bilan
boshlansin.

Ko‘zlaringdagi nur
hech qachon so‘nmasin.

Hayoting doimo mehr,
baxt va quvonchga to‘lsin.

Sen doimo kulib yur.

Tug‘ilgan kuning muborak,
azizim Nozima. ❤️
`;


    let typingTimer = null;
    let typingIndex = 0;


    function typeLetter() {

        clearTimeout(typingTimer);

        if (!letterTyping) return;

        letterTyping.textContent = "";
        typingIndex = 0;

        if (typingCursor) typingCursor.style.display = "inline-block";

        function type() {

            if (typingIndex >= letterText.length) {
                if (typingCursor) typingCursor.style.display = "none";
                return;
            }

            const char = letterText[typingIndex];

            letterTyping.textContent += char;
            typingIndex++;

            let speed = 28;

            if (char === "," || char === ":") speed = 90;
            if (char === "." || char === "!") speed = 150;
            if (char === "\n") speed = 180;

            typingTimer = setTimeout(type, reduceMotion ? 4 : speed);

        }

        type();

    }


    if (heartButton) {

        heartButton.addEventListener("click", () => {

            if (envelope) envelope.classList.add("open");
            if (heartHint) heartHint.classList.add("hide");

            if (heartExplosion) {
                heartExplosion.classList.remove("explode");
                void heartExplosion.offsetWidth;
                heartExplosion.classList.add("explode");
            }

            setTimeout(() => {

                if (dramaticLetter) dramaticLetter.classList.add("show");

                typeLetter();

            }, reduceMotion ? 50 : 850);

        });

    }


    /* =====================================================
       4-SAHIFA — 20 TA SABAB
    ===================================================== */

    const reasons = [
        "Chunki sening tabassuming oddiy kunimni ham chiroyli qiladi.",
        "Chunki sening ko‘zlaringda o‘zgacha bir nur bor.",
        "Chunki sen bilan gaplashish menga doim yoqadi.",
        "Chunki sen yonimda bo‘lsang, hamma narsa boshqacha tuyuladi.",
        "Chunki sening kulging menga juda yoqadi.",
        "Chunki sening qalbing juda chiroyli.",
        "Chunki sening samimiyliging meni o‘ziga tortadi.",
        "Chunki sen meni tushunishga harakat qilasan.",
        "Chunki sen bilan oddiy suhbat ham qadrli.",
        "Chunki sening ovozingni eshitish yoqimli.",
        "Chunki sening baxting meni ham xursand qiladi.",
        "Chunki sen bilan o‘tgan lahzalar unutilmaydi.",
        "Chunki sen meni yaxshi inson bo‘lishga undaysan.",
        "Chunki sening g‘amxo‘rliging men uchun qadrli.",
        "Chunki sen o‘zing bilmagan holda ham kunimni chiroyli qilasan.",
        "Chunki sening yoningda o‘zimni erkin his qilaman.",
        "Chunki sening qalbingda juda ko‘p mehr bor.",
        "Chunki sen hayotimdagi o‘zgacha insonlardan birisan.",
        "Chunki sening tabassumingni ko‘rishning o‘zi baxt.",
        "Va eng muhimi... seni sevishim uchun bitta sabab yetarli emas. ❤️"
    ];

    const reasonNumber = document.getElementById("reasonNumber");
    const reasonText = document.getElementById("reasonText");
    const reasonProgress = document.getElementById("reasonProgress");
    const reasonCounter = document.getElementById("reasonCounter");

    let reasonIndex = 0;
    let reasonTimer = null;
    let reasonAnimationTimer = null;


    function showReason(index) {

        if (!reasonNumber || !reasonText) return;

        clearTimeout(reasonAnimationTimer);

        reasonNumber.style.opacity = "0";
        reasonText.style.opacity = "0";

        reasonAnimationTimer = setTimeout(() => {

            if (index < 0 || index >= reasons.length) index = 0;

            reasonNumber.textContent = String(index + 1).padStart(2, "0");
            reasonText.textContent = reasons[index];

            if (reasonCounter) {
                reasonCounter.textContent = `${index + 1} / ${reasons.length}`;
            }

            if (reasonProgress) {
                reasonProgress.style.width =
                    `${((index + 1) / reasons.length) * 100}%`;
            }

            reasonNumber.style.opacity = "1";
            reasonText.style.opacity = "1";

        }, reduceMotion ? 0 : 220);

    }


    function startReasons() {

        stopReasons();

        reasonIndex = 0;

        showReason(reasonIndex);

        reasonTimer = setInterval(() => {

            if (currentPage !== "page4") return;

            reasonIndex++;

            if (reasonIndex >= reasons.length) reasonIndex = 0;

            showReason(reasonIndex);

        }, 4000);

    }


    function stopReasons() {

        if (reasonTimer) {
            clearInterval(reasonTimer);
            reasonTimer = null;
        }

        if (reasonAnimationTimer) {
            clearTimeout(reasonAnimationTimer);
            reasonAnimationTimer = null;
        }

    }


    /* =====================================================
       6-SAHIFA YURAK
    ===================================================== */

    const finalHeart = document.getElementById("finalHeart");

    if (finalHeart) {

        finalHeart.addEventListener("click", () => {

            finalHeart.classList.remove("heart-hit");
            void finalHeart.offsetWidth;
            finalHeart.classList.add("heart-hit");

        });

    }


    /* =====================================================
       BOSHIDAN
    ===================================================== */

    const restartButton = document.getElementById("restartButton");

    if (restartButton) {

        restartButton.addEventListener("click", () => {

            stopReasons();
            closeModal();

            clearTimeout(typingTimer);

            if (dramaticLetter) dramaticLetter.classList.remove("show");
            if (envelope) envelope.classList.remove("open");
            if (heartHint) heartHint.classList.remove("hide");
            if (letterTyping) letterTyping.textContent = "";

            if (music) {
                music.pause();
                music.currentTime = 0;
            }

            if (playButton) playButton.textContent = "▶";

            showPage("page1");

        });

    }


    /* =====================================================
       BOSHLANG'ICH HOLAT
    ===================================================== */

    if (music) {
        music.volume = volumeBar ? Number(volumeBar.value) : .65;
    }

    showPage("page1");

});
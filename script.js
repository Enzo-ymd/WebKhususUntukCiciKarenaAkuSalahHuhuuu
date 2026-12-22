(() => {
  const STORAGE_KEY = "cici_voucher_choices_v1";

  /* -------------------------------------------------
     1. Scroll reveal
     ------------------------------------------------- */
  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealItems.forEach((el) => observer.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add("is-visible"));
  }

  /* -------------------------------------------------
     2. Music Player (Perahu Kertas)
     ------------------------------------------------- */
  const audio = document.getElementById("bgAudio");
  const playPauseBtn = document.getElementById("playPauseBtn");
  const playBtnText = document.getElementById("playBtnText");
  const playIcon = document.getElementById("playIcon");
  const progressBar = document.getElementById("progressBar");
  const playerTime = document.getElementById("playerTime");
  const disc = document.getElementById("disc");
  const audioStatus = document.getElementById("audioStatus");

  const formatTime = (sec) => {
    if (!Number.isFinite(sec) || sec < 0) return "0:00";
    const mins = Math.floor(sec / 60);
    const secs = Math.floor(sec % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const setPlayingUI = (playing) => {
    playPauseBtn.setAttribute("aria-pressed", String(playing));
    playBtnText.textContent = playing ? "Jeda" : "Putar";
    playIcon.innerHTML = playing ? "&#10074;&#10074;" : "&#9654;";
    disc.classList.toggle("is-playing", playing);
  };

  if (audio && playPauseBtn) {
    audio.volume = 0.15; // nilai 0.0 (mute) sampai 1.0 (maksimal)
    audio.addEventListener("loadedmetadata", () => {
      playerTime.textContent = `0:00 / ${formatTime(audio.duration)}`;
    });

    audio.addEventListener("timeupdate", () => {
      if (!audio.duration) return;
      const pct = (audio.currentTime / audio.duration) * 100;
      progressBar.value = String(pct);
      playerTime.textContent = `${formatTime(audio.currentTime)} / ${formatTime(audio.duration)}`;
    });

    audio.addEventListener("pause", () => setPlayingUI(false));
    audio.addEventListener("play", () => setPlayingUI(true));

    audio.addEventListener("error", () => {
      setPlayingUI(false);
      audioStatus.textContent = "Lagunya lagi nggak bisa diputar sekarang.";
    });

    playPauseBtn.addEventListener("click", async () => {
      audioStatus.textContent = "";
      if (audio.paused) {
        try {
          await audio.play();
        } catch {
          setPlayingUI(false);
          audioStatus.textContent = "Lagunya belum kebaca di HP ini.";
        }
      } else {
        audio.pause();
      }
    });

    progressBar.addEventListener("input", () => {
      if (!audio.duration) return;
      audio.currentTime = (Number(progressBar.value) / 100) * audio.duration;
    });
  }

  /* -------------------------------------------------
     3. Interactive Envelope & Letter
     ------------------------------------------------- */
  const envelopeBtn = document.getElementById("envelopeBtn");
  const envelopeHint = document.getElementById("envelopeHint");
  const letterPaper = document.getElementById("letterPaper");
  const closeLetterBtn = document.getElementById("closeLetterBtn");

  const setLetterOpen = (open) => {
    envelopeBtn.classList.toggle("is-open", open);
    envelopeBtn.setAttribute("aria-expanded", String(open));
    letterPaper.classList.toggle("is-open", open);
    letterPaper.setAttribute("aria-hidden", String(!open));
    envelopeHint.textContent = open ? "Terbuka" : "Ketuk amplopnya buat buka";

    if (open) {
      setTimeout(() => {
        letterPaper.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 280);
    }
  };

  if (envelopeBtn && letterPaper) {
    envelopeBtn.addEventListener("click", () => {
      const isOpen = envelopeBtn.classList.contains("is-open");
      setLetterOpen(!isOpen);
    });
  }

  if (closeLetterBtn) {
    closeLetterBtn.addEventListener("click", () => {
      setLetterOpen(false);
      envelopeBtn.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  /* -------------------------------------------------
     4. Single Photo Card — Cycling Captions
     ------------------------------------------------- */


  const photoCardBtn = document.getElementById("photoCardBtn");
  const photoCaption = document.getElementById("photoCaption");
  const dots = document.querySelectorAll(".polaroid__dots .dot");
  let captionIdx = 0;

  if (photoCardBtn && photoCaption) {
    photoCardBtn.addEventListener("click", () => {
      captionIdx = (captionIdx + 1) % captions.length;
      photoCaption.classList.add("is-fading");

      setTimeout(() => {
        photoCaption.textContent = captions[captionIdx];
        dots.forEach((dot, i) => dot.classList.toggle("is-active", i === captionIdx));
        photoCaption.classList.remove("is-fading");
      }, 170);
    });
  }

  /* -------------------------------------------------
     5. Voucher Tebus Salah (localStorage + Clipboard)
     ------------------------------------------------- */
  const voucherCards = Array.from(document.querySelectorAll(".voucher"));
  const savedCountEl = document.getElementById("savedCount");
  const copyBtn = document.getElementById("copyVouchersBtn");
  const copyToast = document.getElementById("copyToast");

  const loadSaved = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  let savedIds = loadSaved();

  const persistSaved = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedIds));
    } catch {
      // Ignore storage quota / private mode errors
    }
  };

  const renderVouchers = () => {
    voucherCards.forEach((card) => {
      const id = card.dataset.voucherId;
      const btn = card.querySelector(".btn-ticket");
      const active = savedIds.includes(id);

      card.classList.toggle("is-saved", active);
      btn.setAttribute("aria-pressed", String(active));
      btn.textContent = active ? "Tersimpan" : "Simpan yang ini";
    });

    if (savedCountEl) {
      if (savedIds.length > 0) {
        savedCountEl.hidden = false;
        savedCountEl.textContent = String(savedIds.length);
      } else {
        savedCountEl.hidden = true;
      }
    }
  };

  voucherCards.forEach((card) => {
    const id = card.dataset.voucherId;
    const btn = card.querySelector(".btn-ticket");
    btn.addEventListener("click", () => {
      if (savedIds.includes(id)) {
        savedIds = savedIds.filter((item) => item !== id);
      } else {
        savedIds.push(id);
      }
      persistSaved();
      renderVouchers();
      if (copyToast) {
        copyToast.textContent = "";
        copyToast.classList.remove("is-muted");
      }
    });
  });

  const copyTextFallback = (text) => {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  };

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const selectedTitles = voucherCards
        .filter((card) => savedIds.includes(card.dataset.voucherId))
        .map((card) => `- ${card.dataset.voucherTitle}`);

      if (selectedTitles.length === 0) {
        copyToast.textContent = "Pilih dulu salah satu vouchernya ya, kalau udah mau.";
        copyToast.classList.add("is-muted");
        return;
      }

      const textToCopy = `Dzakyy, aku mau nagih yang ini yach:\n${selectedTitles.join("\n")}`;

      let copied = false;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        try {
          await navigator.clipboard.writeText(textToCopy);
          copied = true;
        } catch {
          copied = copyTextFallback(textToCopy);
        }
      } else {
        copied = copyTextFallback(textToCopy);
      }

      if (copied) {
        copyToast.textContent = "Okeey udah kesalin. Tinggal kirim kapan aja kalo kamu mauu.";
        copyToast.classList.remove("is-muted");
      } else {
        copyToast.textContent = "Belum kesalin otomatis, coba salin manual ya.";
        copyToast.classList.add("is-muted");
      }
    });
  }

  renderVouchers();

  /* -------------------------------------------------
     6. Secondary Closing Button ("Masih mau diem dulu")
     ------------------------------------------------- */
  const needSpaceBtn = document.getElementById("needSpaceBtn");
  const spaceReply = document.getElementById("spaceReply");

  if (needSpaceBtn && spaceReply) {
    needSpaceBtn.addEventListener("click", () => {
      const willShow = spaceReply.hidden;
      spaceReply.hidden = !willShow;
      needSpaceBtn.setAttribute("aria-expanded", String(willShow));
      if (willShow) {
        spaceReply.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    });
  }
})();

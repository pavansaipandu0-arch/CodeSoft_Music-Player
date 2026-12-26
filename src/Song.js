(() => {
    "use strict";

    const songs = Array.isArray(window.MUSIC_SONGS) ? window.MUSIC_SONGS : [];
    const songId = new URLSearchParams(location.search).get("id");
    let currentIndex = songs.findIndex(item => item.id === songId);

    const elements = {
        audio: document.getElementById("audio"),
        cover: document.getElementById("songCover"),
        title: document.getElementById("songTitle"),
        artist: document.getElementById("songArtist"),
        album: document.getElementById("songAlbum"),
        prevBtn: document.getElementById("prevBtn"),
        nextBtn: document.getElementById("nextBtn"),
        repeatBtn: document.getElementById("repeatBtn"),
        autoPlayBtn: document.getElementById("autoPlayBtn"),
        shuffleBtn: document.getElementById("shuffleBtn"),
        playBtn: document.getElementById("playBtn"),
        progressBar: document.getElementById("progressBar"),
        currentTime: document.getElementById("currentTime"),
        duration: document.getElementById("duration"),
        status: document.getElementById("playerStatus")
    };

    function readStorage(key, fallback) {
        try {
            const value = localStorage.getItem(key);
            return value === null ? fallback : value;
        } catch {
            return fallback;
        }
    }

    function writeStorage(key, value) {
        try {
            localStorage.setItem(key, value);
        } catch {
            // Ignore storage errors in private browsing modes.
        }
    }

    let isRepeat = readStorage("songRepeat", "true") !== "false";
    let isAutoPlay = readStorage("autoPlay", "true") !== "false";
    let isShuffle = readStorage("songShuffle", "false") === "true";

    function formatTime(time) {
        if (!Number.isFinite(time)) return "0:00";
        const minutes = Math.floor(time / 60);
        const seconds = Math.floor(time % 60);
        return `${minutes}:${String(seconds).padStart(2, "0")}`;
    }

    function updatePlayButton() {
        const playing = !elements.audio.paused;
        elements.playBtn.innerHTML = `<i class="fa-solid fa-${playing ? "pause" : "play"}"></i>`;
        elements.playBtn.setAttribute("aria-label", playing ? "Pause" : "Play");
    }

    function updateModeButtons() {
        elements.audio.loop = isRepeat;

        elements.repeatBtn.classList.toggle("active", isRepeat);
        elements.repeatBtn.setAttribute("aria-pressed", String(isRepeat));
        elements.repeatBtn.setAttribute(
            "aria-label",
            isRepeat ? "Repeat same song is ON" : "Repeat same song is OFF"
        );

        elements.autoPlayBtn.classList.toggle("active", isAutoPlay);
        elements.autoPlayBtn.setAttribute("aria-pressed", String(isAutoPlay));
        elements.autoPlayBtn.setAttribute(
            "aria-label",
            isAutoPlay ? "Auto-play next song is ON" : "Auto-play next song is OFF"
        );

        elements.shuffleBtn.classList.toggle("active", isShuffle);
        elements.shuffleBtn.setAttribute("aria-pressed", String(isShuffle));
        elements.shuffleBtn.setAttribute(
            "aria-label",
            isShuffle ? "Shuffle is ON" : "Shuffle is OFF"
        );
    }

    function updateStatusForMode() {
        if (isRepeat) {
            elements.status.textContent = "Repeat ON: This same song will repeat every time.";
        } else if (isAutoPlay) {
            elements.status.textContent = isShuffle
                ? "Auto-play ON: Next random song will play automatically."
                : "Auto-play ON: Next song will play automatically.";
        } else {
            elements.status.textContent = "Single play: Playback stops when this song ends.";
        }
    }

    function updateProgress() {
        if (Number.isFinite(elements.audio.duration) && elements.audio.duration > 0) {
            elements.progressBar.value = String((elements.audio.currentTime / elements.audio.duration) * 100);
            elements.duration.textContent = formatTime(elements.audio.duration);
        } else {
            elements.progressBar.value = "0";
            elements.duration.textContent = "0:00";
        }
        elements.currentTime.textContent = formatTime(elements.audio.currentTime);
    }

    function startPlayback() {
        elements.audio.play().then(() => {
            updatePlayButton();
            updateStatusForMode();
        }).catch(() => {
            elements.status.textContent = "Tap play to start the song.";
            updatePlayButton();
        });
    }

    function recordRecent(song) {
        if (!song?.id) return;
        try {
            const raw = localStorage.getItem("recentSongs");
            const parsed = raw ? JSON.parse(raw) : [];
            const list = Array.isArray(parsed) ? parsed : [];
            const updated = [song.id, ...list.filter(id => id !== song.id)].slice(0, 8);
            localStorage.setItem("recentSongs", JSON.stringify(updated));
        } catch {
            // Ignore storage errors.
        }
    }

    function loadSong(index, autoStart = true) {
        const song = songs[index];
        if (!song) return;

        currentIndex = index;
        document.title = `${song.title} - VIBE PLAYER`;
        elements.cover.src = song.cover;
        elements.cover.alt = `${song.title} album artwork`;
        elements.title.textContent = song.title;
        elements.artist.textContent = song.artist;
        elements.album.textContent = song.album;
        elements.audio.src = song.src;
        elements.audio.loop = isRepeat;
        elements.audio.load();
        elements.progressBar.value = "0";
        elements.currentTime.textContent = "0:00";
        elements.duration.textContent = "0:00";

        history.replaceState(null, "", `Song.html?id=${encodeURIComponent(song.id)}`);
        recordRecent(song);
        updateModeButtons();
        updateStatusForMode();

        if (autoStart) startPlayback();
    }

    function playNextSong() {
        if (!songs.length) return;
        let nextIndex;
        if (isShuffle && songs.length > 1) {
            do {
                nextIndex = Math.floor(Math.random() * songs.length);
            } while (nextIndex === currentIndex);
        } else {
            nextIndex = (currentIndex + 1) % songs.length;
        }
        loadSong(nextIndex, true);
    }

    function playPrevSong() {
        if (!songs.length) return;
        if (elements.audio.currentTime > 3) {
            elements.audio.currentTime = 0;
            return;
        }
        const prevIndex = currentIndex <= 0 ? songs.length - 1 : currentIndex - 1;
        loadSong(prevIndex, true);
    }

    if (currentIndex === -1) {
        elements.title.textContent = "Song not found";
        elements.status.textContent = "This song is not available.";
        elements.playBtn.disabled = true;
        elements.prevBtn.disabled = true;
        elements.nextBtn.disabled = true;
        elements.repeatBtn.disabled = true;
        elements.autoPlayBtn.disabled = true;
        elements.shuffleBtn.disabled = true;
        return;
    }

    elements.playBtn.addEventListener("click", () => {
        if (elements.audio.paused) startPlayback();
        else elements.audio.pause();
    });

    elements.prevBtn.addEventListener("click", playPrevSong);
    elements.nextBtn.addEventListener("click", playNextSong);

    elements.repeatBtn.addEventListener("click", () => {
        isRepeat = !isRepeat;
        writeStorage("songRepeat", String(isRepeat));
        updateModeButtons();
        updateStatusForMode();
    });

    elements.autoPlayBtn.addEventListener("click", () => {
        isAutoPlay = !isAutoPlay;
        writeStorage("autoPlay", String(isAutoPlay));
        updateModeButtons();
        updateStatusForMode();
    });

    elements.shuffleBtn.addEventListener("click", () => {
        isShuffle = !isShuffle;
        writeStorage("songShuffle", String(isShuffle));
        updateModeButtons();
        updateStatusForMode();
    });

    elements.progressBar.addEventListener("input", () => {
        if (Number.isFinite(elements.audio.duration) && elements.audio.duration > 0) {
            elements.audio.currentTime = (Number(elements.progressBar.value) / 100) * elements.audio.duration;
        }
    });

    elements.audio.addEventListener("loadedmetadata", updateProgress);
    elements.audio.addEventListener("timeupdate", updateProgress);
    elements.audio.addEventListener("play", updatePlayButton);
    elements.audio.addEventListener("pause", updatePlayButton);
    elements.audio.addEventListener("ended", () => {
        if (isRepeat) {
            elements.audio.currentTime = 0;
            startPlayback();
        } else if (isAutoPlay) {
            playNextSong();
        } else {
            elements.status.textContent = "Song finished.";
            updatePlayButton();
        }
    });
    elements.audio.addEventListener("error", () => {
        elements.status.textContent = "Unable to load this song.";
    });

    document.addEventListener("keydown", event => {
        if (event.code === "Space") {
            event.preventDefault();
            if (elements.audio.paused) startPlayback();
            else elements.audio.pause();
        } else if (event.code === "ArrowRight") {
            playNextSong();
        } else if (event.code === "ArrowLeft") {
            playPrevSong();
        }
    });

    loadSong(currentIndex, true);
})();

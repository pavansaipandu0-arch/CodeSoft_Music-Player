(() => {
    "use strict";

    if (!Array.isArray(window.MUSIC_SONGS)) {
        throw new Error("Music data is unavailable.");
    }

    const songs = window.MUSIC_SONGS;
    const albumMap = new Map();
    const artistMap = new Map();
    const excludedSingerNames = new Set([
        "Allu Arjun",
        "Hansika Motwani",
        "Ileana D Cruz",
        "Ileyana",
        "Jajal Agarwal",
        "Kajal Agarwal",
        "Mahesh Babu",
        "Meera Jasmine",
        "Naga Chaitanya",
        "Pawan Kalyan",
        "Raasi",
        "Ram Charan Tej",
        "Sarah Jane Dias",
        "Sruthi Hassan",
        "Vijay Devarakonda",
        "DRGM",
        "SenSongsMp3.Com",
        "Various Artists"
    ]);

    const singerAliases = new Map([
        ["K.K", "KK"],
        ["N. C. Karunya", "N.C. Karunya"],
        ["Rahul Silpigunj", "Rahul Sipligunj"]
    ]);

    const bilingualSingers = new Set([
        "Sid Sriram",
        "Anirudh Ravichander",
        "Shreya Ghoshal",
        "Karthik",
        "Chinmayi",
        "SPB Charan",
        "Haricharan",
        "Hariharan",
        "Benny Dayal",
        "Naresh Iyer",
        "Vijay Prakash",
        "Ranjith",
        "Rita",
        "Dhee",
        "Dhanush",
        "Andrea",
        "Suchitra",
        "Tippu",
        "Javed Ali",
        "Nakash Aziz",
        "Shilpa Rao",
        "Sonu Nigam",
        "Neeti Mohan",
        "Anurag Kulkarni",
        "Devi Sri Prasad",
        "Priya Hemesh",
        "Sadhana Sargam",
        "Baba Sehgal",
        "Kunal Ganjawala",
        "Ranina Reddy",
        "M. M. Manasi",
        "Magizhini Manimaaran",
        "Rahul Nambiar",
        "Nakul Abhyankar",
        "Anumita Nadesan",
        "Sublahshini",
        "Jithin Raj",
        "Gopi Sundar"
    ]);

    const curatedSpotifySingers = [
        { name: "A. R. Rahman", language: "Telugu & Tamil" },
        { name: "S. P. Balasubrahmanyam", language: "Telugu & Tamil" },
        { name: "K. S. Chithra", language: "Telugu & Tamil" },
        { name: "Yuvan Shankar Raja", language: "Tamil" },
        { name: "Pradeep Kumar", language: "Tamil" },
        { name: "G. V. Prakash Kumar", language: "Tamil" },
        { name: "Santhosh Narayanan", language: "Tamil" },
        { name: "Jonita Gandhi", language: "Telugu & Tamil" },
        { name: "Saindhavi", language: "Tamil" },
        { name: "Shweta Mohan", language: "Telugu & Tamil" },
        { name: "Sathyaprakash", language: "Tamil" },
        { name: "Harish Raghavendra", language: "Telugu & Tamil" },
        { name: "Arivu", language: "Tamil" },
        { name: "Aditi Shankar", language: "Tamil" }
    ];

    function normalizeSingerName(raw) {
        const trimmed = raw.trim();
        return singerAliases.get(trimmed) || trimmed;
    }

    function getSingerInitials(name) {
        const parts = name.replace(/[^a-zA-Z0-9\s]/g, " ").trim().split(/\s+/).filter(Boolean);
        if (!parts.length) return "S";
        if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
        return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }

    function buildSpotifySingerUrl(name, language) {
        const query = `${name} ${language.replace("&", "")} singer songs`;
        return `https://open.spotify.com/search/${encodeURIComponent(query.replace(/\s+/g, " ").trim())}`;
    }

    songs.forEach((song, index) => {
        if (!albumMap.has(song.album)) {
            albumMap.set(song.album, {
                title: song.album,
                artist: song.artist,
                cover: song.cover,
                index
            });
        }

        song.artist.split(",").forEach(value => {
            const name = normalizeSingerName(value);
            if (name && !excludedSingerNames.has(name) && !artistMap.has(name)) {
                const language = bilingualSingers.has(name) ? "Telugu & Tamil" : "Telugu";
                artistMap.set(name, {
                    name,
                    language,
                    initials: getSingerInitials(name),
                    spotifyUrl: buildSpotifySingerUrl(name, language)
                });
            }
        });
    });

    curatedSpotifySingers.forEach(singer => {
        if (!artistMap.has(singer.name)) {
            artistMap.set(singer.name, {
                name: singer.name,
                language: singer.language,
                initials: getSingerInitials(singer.name),
                spotifyUrl: buildSpotifySingerUrl(singer.name, singer.language)
            });
        }
    });

    const albums = [...albumMap.values()];
    const playlists = [
        {
            title: "All Songs",
            description: `${songs.length} full-length tracks`,
            cover: songs[0]?.cover || "",
            index: 0
        }
    ];
    const artists = [...artistMap.values()];
    const categories = [...new Set(songs.map(song => song.category))].sort();

    const state = {
        currentIndex: -1,
        isShuffle: false,
        isRepeat: false,
        isAutoPlay: true,
        artistFilter: "all",
        favorites: new Set(),
        recent: [],
        profile: {
            name: "Music Lover",
            email: "musiclover@example.com",
            photo: ""
        }
    };

    const elements = {
        audio: document.getElementById("audio"),
        playBtn: document.getElementById("playBtn"),
        prevBtn: document.getElementById("prevBtn"),
        nextBtn: document.getElementById("nextBtn"),
        shuffleBtn: document.getElementById("shuffleBtn"),
        repeatBtn: document.getElementById("repeatBtn"),
        autoPlayBtn: document.getElementById("autoPlayBtn"),
        likeBtn: document.getElementById("likeBtn"),
        progressBar: document.getElementById("progressBar"),
        currentTime: document.getElementById("currentTime"),
        duration: document.getElementById("duration"),
        volumeBar: document.getElementById("volumeBar"),
        volumeIcon: document.getElementById("volumeIcon"),
        currentTitle: document.getElementById("currentTitle"),
        currentArtist: document.getElementById("currentArtist"),
        currentCover: document.getElementById("currentCover"),
        currentSongButton: document.getElementById("currentSongButton"),
        fullScreenPlayer: document.getElementById("fullScreenPlayer"),
        closeFullScreen: document.getElementById("closeFullScreen"),
        fullScreenCover: document.getElementById("fullScreenCover"),
        fullScreenTitle: document.getElementById("fullScreenTitle"),
        fullScreenArtist: document.getElementById("fullScreenArtist"),
        fullScreenAlbum: document.getElementById("fullScreenAlbum"),
        fullPlayBtn: document.getElementById("fullPlayBtn"),
        fullPrevBtn: document.getElementById("fullPrevBtn"),
        fullNextBtn: document.getElementById("fullNextBtn"),
        fullProgressBar: document.getElementById("fullProgressBar"),
        fullCurrentTime: document.getElementById("fullCurrentTime"),
        fullDuration: document.getElementById("fullDuration"),
        menuToggle: document.getElementById("menuToggle"),
        sidebar: document.getElementById("sidebar"),
        sidebarOverlay: document.getElementById("sidebarOverlay"),
        searchInput: document.getElementById("searchInput"),
        searchResults: document.getElementById("searchResults"),
        searchWrap: document.querySelector(".search-wrap"),
        trendingGrid: document.getElementById("trendingGrid"),
        albumGrid: document.getElementById("albumGrid"),
        recentGrid: document.getElementById("recentGrid"),
        playlistGrid: document.getElementById("playlistGrid"),
        discoverTrendingGrid: document.getElementById("discoverTrendingGrid"),
        artistGrid: document.getElementById("artistGrid"),
        artistsPageGrid: document.getElementById("artistsPageGrid"),
        newReleaseGrid: document.getElementById("newReleaseGrid"),
        categoryGrid: document.getElementById("categoryGrid"),
        libraryGrid: document.getElementById("libraryGrid"),
        favoritesGrid: document.getElementById("favoritesGrid"),
        profileRecentGrid: document.getElementById("profileRecentGrid"),
        profileName: document.getElementById("profileName"),
        profileEmail: document.getElementById("profileEmail"),
        headerName: document.getElementById("headerName"),
        sidebarName: document.getElementById("sidebarName"),
        greeting: document.getElementById("greeting"),
        profileForm: document.getElementById("profileForm"),
        profileNameInput: document.getElementById("profileNameInput"),
        profileEmailInput: document.getElementById("profileEmailInput"),
        editProfileBtn: document.getElementById("editProfileBtn"),
        cancelProfileBtn: document.getElementById("cancelProfileBtn"),
        profilePhotoBtn: document.getElementById("profilePhotoBtn"),
        profilePhotoInput: document.getElementById("profilePhotoInput"),
        profilePhotoStatus: document.getElementById("profilePhotoStatus"),
        profileAvatar: document.getElementById("profileAvatar"),
        sidebarAvatar: document.getElementById("sidebarAvatar"),
        likedCount: document.getElementById("likedCount"),
        recentCount: document.getElementById("recentCount"),
        libraryCount: document.getElementById("libraryCount")
    };

    function readStorage(key) {
        try {
            return localStorage.getItem(key);
        } catch (error) {
            console.warn(`Unable to read ${key} from localStorage.`, error);
            return null;
        }
    }

    function writeStorage(key, value) {
        try {
            localStorage.setItem(key, value);
            return true;
        } catch (error) {
            console.warn(`Unable to save ${key} to localStorage.`, error);
            return false;
        }
    }

    function parseStoredArray(key) {
        const stored = readStorage(key);
        if (!stored) return [];

        try {
            const parsed = JSON.parse(stored);
            return Array.isArray(parsed) ? parsed : [];
        } catch (error) {
            console.warn(`Ignoring invalid ${key} data.`, error);
            return [];
        }
    }

    function escapeHTML(value) {
        return String(value)
            .replaceAll("&", "&amp;")
            .replaceAll("<", "&lt;")
            .replaceAll(">", "&gt;")
            .replaceAll('"', "&quot;")
            .replaceAll("'", "&#039;");
    }

    function getSongIndex(songId) {
        return songs.findIndex(song => song.id === songId);
    }

    function loadSavedData() {
        const savedFavorites = parseStoredArray("favorites");
        state.favorites = new Set(savedFavorites.map(value => {
            if (typeof value === "number") return songs[value]?.id;
            return value;
        }).filter(id => getSongIndex(id) !== -1));

        const savedRecent = parseStoredArray("recentSongs");
        state.recent = savedRecent.map(value => {
            if (typeof value === "number") return songs[value]?.id;
            return value;
        }).filter(id => getSongIndex(id) !== -1).slice(0, 8);

        state.profile.name = readStorage("profileName") || "Music Lover";
        state.profile.email = readStorage("profileEmail") || "musiclover@example.com";
        state.profile.photo = readStorage("profilePhoto") || "";
        state.isAutoPlay = readStorage("autoPlay") !== "false";
    }

    function saveFavorites() {
        writeStorage("favorites", JSON.stringify([...state.favorites]));
    }

    function saveRecent() {
        writeStorage("recentSongs", JSON.stringify(state.recent));
    }

    function recordRecent(index) {
        const songId = songs[index]?.id;
        if (!songId) return;

        state.recent = [songId, ...state.recent.filter(id => id !== songId)].slice(0, 8);
        saveRecent();
        renderRecent();
        renderProfileStats();
    }

    function createSongCard(index) {
        const song = songs[index];
        const liked = state.favorites.has(song.id);

        return `
            <article class="song-card" data-open-index="${index}" tabindex="0" aria-label="Play ${escapeHTML(song.title)} and open now playing">
                <div class="card-art">
                    <img src="${escapeHTML(song.cover)}" alt="${escapeHTML(song.title)} album artwork" loading="lazy">
                    <button class="card-play" type="button" data-play-index="${index}" aria-label="Play ${escapeHTML(song.title)}">
                        <i class="fa-solid fa-play"></i>
                    </button>
                </div>
                <div class="card-actions">
                    <div class="card-copy">
                        <strong>${escapeHTML(song.title)}</strong>
                        <span>${escapeHTML(song.artist)} · ${escapeHTML(song.album)}</span>
                    </div>
                    <button class="card-like ${liked ? "liked" : ""}" type="button" data-like-index="${index}" aria-label="${liked ? "Unlike" : "Like"} ${escapeHTML(song.title)}">
                        <i class="${liked ? "fa-solid" : "fa-regular"} fa-heart"></i>
                    </button>
                </div>
            </article>
        `;
    }

    function renderSongGrid(container, indices) {
        container.innerHTML = indices.map(createSongCard).join("");
    }

    function renderRecent() {
        const indices = state.recent.map(getSongIndex).filter(index => index !== -1);
        const markup = indices.map(index => {
            const song = songs[index];
            return `
                <article class="recent-card" data-open-index="${index}" tabindex="0" aria-label="Play ${escapeHTML(song.title)} and open now playing">
                    <div class="recent-cover">
                        <img src="${escapeHTML(song.cover)}" alt="${escapeHTML(song.title)} album artwork" loading="lazy">
                    </div>
                    <div class="card-copy">
                        <strong>${escapeHTML(song.title)}</strong>
                        <span>${escapeHTML(song.artist)} · ${escapeHTML(song.album)}</span>
                    </div>
                    <button class="card-play" type="button" data-play-index="${index}" aria-label="Play ${escapeHTML(song.title)}">
                        <i class="fa-solid fa-play"></i>
                    </button>
                </article>
            `;
        }).join("");

        const empty = '<div class="empty-state">Your recently played songs will appear here.</div>';
        elements.recentGrid.innerHTML = markup || empty;
        elements.profileRecentGrid.innerHTML = markup || empty;
    }

    function renderFavorites() {
        const indices = [...state.favorites].map(getSongIndex).filter(index => index !== -1);
        if (indices.length) {
            renderSongGrid(elements.favoritesGrid, indices);
        } else {
            elements.favoritesGrid.innerHTML = '<div class="empty-state">No liked songs yet. Tap the heart on any track to add it here.</div>';
        }
        elements.likedCount.textContent = String(indices.length);
    }

    function renderAlbums() {
        elements.albumGrid.innerHTML = albums.map(album => `
            <article class="album-card">
                <div class="album-cover">
                    <img src="${escapeHTML(album.cover)}" alt="${escapeHTML(album.title)} album artwork" loading="lazy">
                </div>
                <h3>${escapeHTML(album.title)}</h3>
                <p>${escapeHTML(album.artist)}</p>
                <button class="card-play" type="button" data-play-index="${album.index}" aria-label="Play ${escapeHTML(album.title)}">
                    <i class="fa-solid fa-play"></i>
                </button>
            </article>
        `).join("");
    }

    function renderPlaylists() {
        elements.playlistGrid.innerHTML = playlists.map(playlist => `
            <article class="playlist-card">
                <div class="playlist-cover">
                    <img src="${escapeHTML(playlist.cover)}" alt="${escapeHTML(playlist.title)} playlist cover" loading="lazy">
                </div>
                <h3>${escapeHTML(playlist.title)}</h3>
                <p>${escapeHTML(playlist.description)}</p>
                <button class="card-play" type="button" data-play-index="${playlist.index}" aria-label="Play ${escapeHTML(playlist.title)}">
                    <i class="fa-solid fa-play"></i>
                </button>
            </article>
        `).join("");
    }

    function buildArtistCards(list) {
        return list.map(artist => `
            <a class="artist-card" href="${escapeHTML(artist.spotifyUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Open ${escapeHTML(artist.name)} on Spotify">
                <div class="artist-avatar" aria-hidden="true">${escapeHTML(artist.initials)}</div>
                <h3>${escapeHTML(artist.name)}</h3>
                <p>${escapeHTML(artist.language)} Singer</p>
                <span class="artist-spotify"><i class="fa-brands fa-spotify"></i> Spotify</span>
            </a>
        `).join("");
    }

    function renderArtists() {
        const filtered = state.artistFilter === "all"
            ? artists
            : artists.filter(artist => artist.language.includes(state.artistFilter));
        elements.artistGrid.innerHTML = buildArtistCards(artists.slice(0, 10));
        elements.artistsPageGrid.innerHTML = buildArtistCards(filtered);
    }

    function renderCategories() {
        elements.categoryGrid.innerHTML = categories.map(category => `
            <button class="category-card" type="button" data-category="${escapeHTML(category)}">
                <strong>${escapeHTML(category)}</strong>
            </button>
        `).join("");
    }

    function renderProfileStats() {
        elements.likedCount.textContent = String(state.favorites.size);
        elements.recentCount.textContent = String(state.recent.length);
        elements.libraryCount.textContent = String(songs.length);
    }

    function renderProfile() {
        elements.profileName.textContent = state.profile.name;
        elements.profileEmail.textContent = state.profile.email;
        elements.headerName.textContent = state.profile.name;
        elements.sidebarName.textContent = state.profile.name;
        const photo = state.profile.photo || "assets/music/Default-Avatar.svg";
        elements.profileAvatar.src = photo;
        elements.sidebarAvatar.src = photo;
    }

    function renderAll() {
        const allIndices = songs.map((_, index) => index);
        renderSongGrid(elements.trendingGrid, allIndices.slice(0, 4));
        renderSongGrid(elements.discoverTrendingGrid, allIndices.slice(0, 4));
        renderSongGrid(elements.newReleaseGrid, allIndices.slice(4));
        renderSongGrid(elements.libraryGrid, allIndices);
        renderRecent();
        renderFavorites();
        renderAlbums();
        renderPlaylists();
        renderArtists();
        renderCategories();
        renderProfile();
        renderProfileStats();
    }

    function updatePlayButton() {
        const playing = !elements.audio.paused;
        elements.playBtn.innerHTML = `<i class="fa-solid fa-${playing ? "pause" : "play"}"></i>`;
        elements.playBtn.setAttribute("aria-label", playing ? "Pause" : "Play");
        elements.fullPlayBtn.innerHTML = `<i class="fa-solid fa-${playing ? "pause" : "play"}"></i>`;
        elements.fullPlayBtn.setAttribute("aria-label", playing ? "Pause" : "Play");
    }

    function updateLikeButton() {
        const song = songs[state.currentIndex];
        const liked = song ? state.favorites.has(song.id) : false;
        elements.likeBtn.disabled = !song;
        elements.likeBtn.innerHTML = `<i class="${liked ? "fa-solid" : "fa-regular"} fa-heart"></i>`;
        elements.likeBtn.setAttribute("aria-label", song ? `${liked ? "Unlike" : "Like"} ${song.title}` : "Like current song");
    }

    function updateAutoPlayButton() {
        elements.autoPlayBtn.classList.toggle("control-active", state.isAutoPlay);
        elements.autoPlayBtn.setAttribute("aria-pressed", String(state.isAutoPlay));
        elements.autoPlayBtn.setAttribute("aria-label", state.isAutoPlay ? "Disable Auto Play" : "Enable Auto Play");
    }

    function updateCurrentSong() {
        const song = songs[state.currentIndex];
        if (!song) return;

        elements.currentTitle.textContent = song.title;
        elements.currentArtist.textContent = `${song.artist} · ${song.album}`;
        elements.currentCover.src = song.cover;
        elements.currentCover.alt = `${song.title} album artwork`;
        elements.currentSongButton.disabled = false;
        updateFullScreenSong(song);
        updateLikeButton();
    }

    function updateFullScreenSong(song) {
        elements.fullScreenCover.src = song.cover;
        elements.fullScreenCover.alt = `${song.title} album artwork`;
        elements.fullScreenTitle.textContent = song.title;
        elements.fullScreenArtist.textContent = song.artist;
        elements.fullScreenAlbum.textContent = song.album;
    }

    function handlePlayError(error) {
        if (error?.name === "AbortError") return;
        elements.currentArtist.textContent = "Unable to play this track";
        updatePlayButton();
    }

    function playSong(index) {
        if (!Number.isInteger(index) || !songs[index]) return;

        state.currentIndex = index;
        const song = songs[index];
        elements.audio.src = song.src;
        elements.audio.load();
        updateCurrentSong();
        recordRecent(index);
        elements.playBtn.disabled = false;

        elements.audio.play().catch(error => handlePlayError(error));
    }

    function togglePlay() {
        if (state.currentIndex === -1) {
            playSong(0);
            return;
        }

        if (elements.audio.paused) {
            elements.audio.play().catch(error => {
                handlePlayError(error);
            });
        } else {
            elements.audio.pause();
        }
    }

    function nextSong() {
        if (!songs.length) return;

        let nextIndex;
        if (state.isShuffle && songs.length > 1) {
            do {
                nextIndex = Math.floor(Math.random() * songs.length);
            } while (nextIndex === state.currentIndex);
        } else {
            nextIndex = state.currentIndex === -1 ? 0 : (state.currentIndex + 1) % songs.length;
        }
        playSong(nextIndex);
    }

    function previousSong() {
        if (elements.audio.currentTime > 3) {
            elements.audio.currentTime = 0;
            return;
        }

        const previousIndex = state.currentIndex <= 0
            ? songs.length - 1
            : state.currentIndex - 1;
        playSong(previousIndex);
    }

    function toggleFavorite(index) {
        const song = songs[index];
        if (!song) return;

        if (state.favorites.has(song.id)) {
            state.favorites.delete(song.id);
        } else {
            state.favorites.add(song.id);
        }

        saveFavorites();
        renderAll();
        updateLikeButton();
    }

    function formatTime(time) {
        if (!Number.isFinite(time)) return "0:00";
        const minutes = Math.floor(time / 60);
        const seconds = Math.floor(time % 60);
        return `${minutes}:${String(seconds).padStart(2, "0")}`;
    }

    function updateProgress() {
        if (Number.isFinite(elements.audio.duration) && elements.audio.duration > 0) {
            elements.progressBar.value = String((elements.audio.currentTime / elements.audio.duration) * 100);
            elements.fullProgressBar.value = elements.progressBar.value;
            elements.duration.textContent = formatTime(elements.audio.duration);
            elements.fullDuration.textContent = elements.duration.textContent;
        }
        elements.currentTime.textContent = formatTime(elements.audio.currentTime);
        elements.fullCurrentTime.textContent = elements.currentTime.textContent;
    }

    function updateVolumeIcon() {
        const muted = elements.audio.muted || elements.audio.volume === 0;
        elements.volumeIcon.innerHTML = `<i class="fa-solid fa-volume-${muted ? "xmark" : "high"}"></i>`;
        elements.volumeIcon.setAttribute("aria-label", muted ? "Unmute" : "Mute");
    }

    function renderSearchResults() {
        const query = elements.searchInput.value.trim().toLowerCase();
        if (!query) {
            elements.searchResults.hidden = true;
            return;
        }

        const matches = songs.map((song, index) => ({ song, index })).filter(({ song }) =>
            [song.title, song.artist, song.album, song.category]
                .some(value => value.toLowerCase().includes(query))
        );

        if (!matches.length) {
            elements.searchResults.innerHTML = '<div class="empty-state">No songs found. Try another title, artist, or album.</div>';
        } else {
            elements.searchResults.innerHTML = matches.slice(0, 6).map(({ song, index }) => `
                <button class="search-result" type="button" data-play-index="${index}">
                    <img src="${escapeHTML(song.cover)}" alt="">
                    <span>
                        <strong>${escapeHTML(song.title)}</strong>
                        <small>${escapeHTML(song.artist)} · ${escapeHTML(song.album)}</small>
                    </span>
                </button>
            `).join("");
        }
        elements.searchResults.hidden = false;
    }

    function hideSearchResults() {
        elements.searchResults.hidden = true;
    }

    function openSidebar() {
        elements.sidebar.classList.add("open");
        elements.sidebarOverlay.classList.add("visible");
        elements.sidebarOverlay.setAttribute("aria-hidden", "false");
        elements.menuToggle.setAttribute("aria-expanded", "true");
        elements.menuToggle.setAttribute("aria-label", "Close navigation");
        document.body.classList.add("sidebar-open");
    }

    function closeSidebar() {
        elements.sidebar.classList.remove("open");
        elements.sidebarOverlay.classList.remove("visible");
        elements.sidebarOverlay.setAttribute("aria-hidden", "true");
        elements.menuToggle.setAttribute("aria-expanded", "false");
        elements.menuToggle.setAttribute("aria-label", "Open navigation");
        document.body.classList.remove("sidebar-open");
    }

    function showPage(page) {
        const validPage = ["home", "discover", "artists", "library", "favorites", "profile"].includes(page) ? page : "home";
        document.querySelectorAll("[data-page-section]").forEach(section => {
            section.hidden = section.dataset.pageSection !== validPage;
        });

        document.querySelectorAll(".nav-link").forEach(link => {
            link.classList.toggle("active", link.dataset.page === validPage);
        });

        document.title = validPage === "home" ? "VIBE PLAYER" : `VIBE PLAYER · ${validPage[0].toUpperCase()}${validPage.slice(1)}`;
        history.replaceState(null, "", `#${validPage}`);
        closeSidebar();
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function openFullScreenPlayer() {
        if (state.currentIndex === -1) return;
        elements.fullScreenPlayer.hidden = false;
        elements.fullScreenPlayer.scrollTop = 0;
        document.body.classList.add("full-screen-open");
        requestAnimationFrame(() => elements.fullScreenPlayer.classList.add("open"));
        elements.closeFullScreen.focus({ preventScroll: true });
        elements.fullScreenPlayer.scrollTop = 0;
    }

    function openSongPage(index) {
        const song = songs[index];
        if (!song) return;

        const url = `Song.html?id=${encodeURIComponent(song.id)}`;
        const songWindow = window.open(url, "_blank");
        if (songWindow) {
            songWindow.opener = null;
        } else {
            location.href = url;
        }
    }

    function closeFullScreenPlayer() {
        elements.fullScreenPlayer.classList.remove("open");
        document.body.classList.remove("full-screen-open");
        window.setTimeout(() => {
            elements.fullScreenPlayer.hidden = true;
        }, 220);
    }

    function setGreeting() {
        const hour = new Date().getHours();
        elements.greeting.textContent = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
    }

    function handleDocumentClick(event) {
        const pageTarget = event.target.closest("[data-page]");
        if (pageTarget) {
            event.preventDefault();
            showPage(pageTarget.dataset.page);
            return;
        }

        const playTarget = event.target.closest("[data-play-index]");
        if (playTarget) {
            hideSearchResults();
            openSongPage(Number(playTarget.dataset.playIndex));
            return;
        }

        const likeTarget = event.target.closest("[data-like-index]");
        if (likeTarget) {
            toggleFavorite(Number(likeTarget.dataset.likeIndex));
            return;
        }

        const openTarget = event.target.closest("[data-open-index]");
        if (openTarget) {
            openSongPage(Number(openTarget.dataset.openIndex));
            return;
        }

        const artistFilterTarget = event.target.closest("[data-artist-filter]");
        if (artistFilterTarget) {
            state.artistFilter = artistFilterTarget.dataset.artistFilter;
            document.querySelectorAll("[data-artist-filter]").forEach(btn => {
                btn.classList.toggle("active", btn === artistFilterTarget);
            });
            renderArtists();
            return;
        }

        const categoryTarget = event.target.closest("[data-category]");
        if (categoryTarget) {
            elements.searchInput.value = categoryTarget.dataset.category;
            renderSearchResults();
            elements.searchInput.focus();
        }
    }

    elements.playBtn.addEventListener("click", togglePlay);
    elements.fullPlayBtn.addEventListener("click", togglePlay);
    elements.nextBtn.addEventListener("click", nextSong);
    elements.fullNextBtn.addEventListener("click", nextSong);
    elements.prevBtn.addEventListener("click", previousSong);
    elements.fullPrevBtn.addEventListener("click", previousSong);
    elements.currentSongButton.addEventListener("click", () => openSongPage(state.currentIndex));
    elements.closeFullScreen.addEventListener("click", closeFullScreenPlayer);

    elements.shuffleBtn.addEventListener("click", () => {
        state.isShuffle = !state.isShuffle;
        elements.shuffleBtn.classList.toggle("control-active", state.isShuffle);
        elements.shuffleBtn.setAttribute("aria-pressed", String(state.isShuffle));
    });

    elements.repeatBtn.addEventListener("click", () => {
        state.isRepeat = !state.isRepeat;
        elements.repeatBtn.classList.toggle("control-active", state.isRepeat);
        elements.repeatBtn.setAttribute("aria-pressed", String(state.isRepeat));
    });

    elements.autoPlayBtn.addEventListener("click", () => {
        state.isAutoPlay = !state.isAutoPlay;
        writeStorage("autoPlay", String(state.isAutoPlay));
        updateAutoPlayButton();
    });

    elements.likeBtn.addEventListener("click", () => {
        if (state.currentIndex !== -1) toggleFavorite(state.currentIndex);
    });

    elements.progressBar.addEventListener("input", () => {
        if (Number.isFinite(elements.audio.duration) && elements.audio.duration > 0) {
            elements.audio.currentTime = (Number(elements.progressBar.value) / 100) * elements.audio.duration;
        }
    });

    elements.fullProgressBar.addEventListener("input", () => {
        if (Number.isFinite(elements.audio.duration) && elements.audio.duration > 0) {
            elements.audio.currentTime = (Number(elements.fullProgressBar.value) / 100) * elements.audio.duration;
        }
    });

    elements.volumeBar.addEventListener("input", () => {
        elements.audio.volume = Number(elements.volumeBar.value);
        elements.audio.muted = false;
        updateVolumeIcon();
    });

    elements.volumeIcon.addEventListener("click", () => {
        elements.audio.muted = !elements.audio.muted;
        updateVolumeIcon();
    });

    elements.audio.addEventListener("loadedmetadata", updateProgress);
    elements.audio.addEventListener("timeupdate", updateProgress);
    elements.audio.addEventListener("play", updatePlayButton);
    elements.audio.addEventListener("pause", updatePlayButton);
    elements.audio.addEventListener("ended", () => {
        if (state.isRepeat) {
            elements.audio.currentTime = 0;
            elements.audio.play().catch(error => handlePlayError(error));
        } else if (state.isAutoPlay) {
            nextSong();
        }
    });
    elements.audio.addEventListener("error", () => {
        elements.currentArtist.textContent = "Unable to load this track";
    });

    elements.searchInput.addEventListener("input", renderSearchResults);
    elements.searchInput.addEventListener("focus", renderSearchResults);
    elements.searchWrap.addEventListener("focusout", event => {
        if (!elements.searchWrap.contains(event.relatedTarget)) hideSearchResults();
    });

    document.addEventListener("click", handleDocumentClick);
    document.addEventListener("pointerdown", event => {
        if (!elements.searchWrap.contains(event.target)) hideSearchResults();
    });

    elements.menuToggle.addEventListener("click", () => {
        if (elements.sidebar.classList.contains("open")) closeSidebar();
        else openSidebar();
    });
    elements.sidebarOverlay.addEventListener("click", closeSidebar);

    document.addEventListener("keydown", event => {
        if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
            event.preventDefault();
            elements.searchInput.focus();
        }
        if (event.key === "Escape") {
            if (!elements.fullScreenPlayer.hidden) closeFullScreenPlayer();
            closeSidebar();
            hideSearchResults();
            elements.searchInput.blur();
        }

        const openTarget = event.target.closest("[data-open-index]");
        if (openTarget && (event.key === "Enter" || event.key === " ")) {
            event.preventDefault();
            openSongPage(Number(openTarget.dataset.openIndex));
        }
    });

    document.getElementById("exploreBtn").addEventListener("click", () => showPage("discover"));

    elements.editProfileBtn.addEventListener("click", () => {
        elements.profileNameInput.value = state.profile.name;
        elements.profileEmailInput.value = state.profile.email;
        elements.profileForm.hidden = false;
        elements.profileNameInput.focus();
    });

    elements.cancelProfileBtn.addEventListener("click", () => {
        elements.profileForm.hidden = true;
    });

    function setProfilePhotoStatus(message) {
        elements.profilePhotoStatus.textContent = message;
    }

    function handleProfilePhoto(file) {
        if (!file) return;
        if (!file.type.startsWith("image/")) {
            setProfilePhotoStatus("Please choose an image file.");
            return;
        }
        if (file.size > 8 * 1024 * 1024) {
            setProfilePhotoStatus("Please choose an image smaller than 8 MB.");
            return;
        }

        setProfilePhotoStatus("Preparing profile photo...");
        const reader = new FileReader();
        reader.onerror = () => setProfilePhotoStatus("Unable to read this image.");
        reader.onload = () => {
            const image = new Image();
            image.onerror = () => setProfilePhotoStatus("Unable to load this image.");
            image.onload = () => {
                const size = 256;
                const canvas = document.createElement("canvas");
                canvas.width = size;
                canvas.height = size;
                const context = canvas.getContext("2d");
                const scale = Math.max(size / image.width, size / image.height);
                const width = image.width * scale;
                const height = image.height * scale;
                context.drawImage(image, (size - width) / 2, (size - height) / 2, width, height);
                const photo = canvas.toDataURL("image/jpeg", 0.86);

                if (!writeStorage("profilePhoto", photo)) {
                    setProfilePhotoStatus("The photo is too large to save in this browser.");
                    return;
                }

                state.profile.photo = photo;
                renderProfile();
                setProfilePhotoStatus("Profile photo updated.");
            };
            image.src = String(reader.result);
        };
        reader.readAsDataURL(file);
    }

    elements.profilePhotoBtn.addEventListener("click", () => {
        elements.profilePhotoInput.click();
    });

    elements.profilePhotoInput.addEventListener("change", () => {
        handleProfilePhoto(elements.profilePhotoInput.files[0]);
        elements.profilePhotoInput.value = "";
    });

    elements.profileForm.addEventListener("submit", event => {
        event.preventDefault();
        const name = elements.profileNameInput.value.trim();
        const email = elements.profileEmailInput.value.trim();
        if (!name || !email) return;

        state.profile = { name, email, photo: state.profile.photo };
        writeStorage("profileName", name);
        writeStorage("profileEmail", email);
        renderProfile();
        elements.profileForm.hidden = true;
    });

    window.addEventListener("hashchange", () => showPage(location.hash.slice(1)));

    loadSavedData();
    elements.audio.volume = Number(elements.volumeBar.value);
    updateVolumeIcon();
    setGreeting();
    renderAll();
    updateAutoPlayButton();
    showPage(location.hash.slice(1) || "home");
})();

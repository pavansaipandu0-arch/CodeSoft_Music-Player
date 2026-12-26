$ErrorActionPreference = "Continue"

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$musicFolder = Join-Path $root "src\assets\music"
$coverFolder = Join-Path $musicFolder "covers"
$outputPath = Join-Path $root "src\MusicData.js"
$ffprobe = "C:\Users\NewAdmin\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-9.1-full_build\bin\ffprobe.exe"

function Clean-Title([string] $value) {
    $text = $value
    $text = $text -replace '(?i)^\s*\[iSongs\.info\]\s*', ''
    $text = $text -replace '^\s*\d+\s*[-.]\s*', ''
    $text = $text -replace '(?i)\s*(?:[-:]\s*)?\(?(?:www\.)?SenSongsMp3\.(?:co|com)\)?\s*$', ''
    $text = $text -replace '(?i)\s*(?:[-:]\s*)?\(?(?:NaaSongsHD|KoshalWorld\.Com|DjSrinu\.Net)\)?\s*$', ''
    $text = $text -replace '(?i)\s*(?:[-:]\s*)?My3Songs\.(?:In|Com)\s*$', ''
    $text = $text -replace '(?i)\s*(?:[-:]\s*)?\(Raag\.Fm\)\s*$', ''
    $text = $text -replace '(?i)\s*(?:[-:]\s*)?\(SenSongsMp3\.Com\)\s*$', ''
    $text = $text -replace '[_]+', ' '
    $text = $text -replace '\s+', ' '
    $text = $text.Trim(" `t`r`n-:")
    return $text
}

function Get-FallbackTitle([string] $fileName) {
    $name = [IO.Path]::GetFileNameWithoutExtension($fileName)
    if ($name -match '^DILBAR') { return "Dilbar" }
    if ($name -match '^Majid-Al-Mohandis-Al-Bedaa') { return "Majid Al Mohandis - Al Bedaa" }
    if ($name -match '^ReelAudio-(\d+)') { return "Reel Audio $($Matches[1])" }
    if ($name -match '^__reethu') { return "Reethu" }
    if ($name -eq 'diyaaa') { return "Diyaa" }
    if ($name -eq 'kadali_randi_ringtone') { return "Kadali Randi Ringtone" }
    if ($name -eq 'sai ram') { return "Sai Ram" }

    $name = $name -replace '[_-]+', ' '
    $name = $name -replace '\s+', ' '
    return (Get-Culture).TextInfo.ToTitleCase($name.Trim().ToLowerInvariant())
}

function Get-FallbackMetadata([string] $fileName) {
    $name = [IO.Path]::GetFileNameWithoutExtension($fileName)
    if ($name -match '^DILBAR') {
        return @{ Artist = "Neha Kakkar, Ikka, Dhvani Bhanushali"; Album = "Satyameva Jayate"; Category = "Telugu" }
    }
    if ($name -match '^Majid-Al-Mohandis-Al-Bedaa') {
        return @{ Artist = "Majid Al Mohandis"; Album = "Al Bedaa"; Category = "International" }
    }
    if ($name -match '^ReelAudio') {
        return @{ Artist = "Unknown Artist"; Album = "Reel Audio"; Category = "Ringtone" }
    }
    if ($name -match '^__reethu|^diyaaa$|^kadali_randi_ringtone$|^sai ram$') {
        return @{ Artist = "Ringtone Maker"; Album = "Ringtone Collection"; Category = "Ringtone" }
    }
    return @{ Artist = "Unknown Artist"; Album = "Unknown Album"; Category = "Music" }
}

function Get-Slug([string] $value) {
    $slug = $value.ToLowerInvariant() -replace '[^a-z0-9]+', '-'
    return $slug.Trim('-')
}

function Normalize-SearchText([string] $value) {
    return (($value.ToLowerInvariant() -replace '[^a-z0-9]+', ' ').Trim())
}

function Get-TrackMetadata([string] $title, [string] $artist, [string] $album) {
    $url = "https://itunes.apple.com/search?term=$([uri]::EscapeDataString($title))&entity=song&limit=25"
    try {
        $response = Invoke-RestMethod -Uri $url -TimeoutSec 20
        $normalizedTitle = Normalize-SearchText $title
        $artistPattern = ($artist -split ',' |
            ForEach-Object { Normalize-SearchText $_ } |
            Where-Object { $_ }) -join '|'
        $albumQuery = $album -replace '(?i)\s*[-(]\s*\d{4}\s*\)?\s*$', ''
        $albumQuery = $albumQuery -replace '(?i)\s*\(Original Motion Picture Soundtrack\)\s*$', ''
        $normalizedAlbum = Normalize-SearchText $albumQuery
        $result = $response.results |
            Where-Object {
                if (-not $_.trackName) { return $false }
                if ((Normalize-SearchText ([string] $_.trackName)) -ne $normalizedTitle) { return $false }
                if (-not $_.artistName) { return $false }
                if ((Normalize-SearchText ([string] $_.artistName)) -notmatch $artistPattern) { return $false }
                if (-not $_.collectionName) { return $false }
                if ((Normalize-SearchText ([string] $_.collectionName)) -notmatch ([regex]::Escape($normalizedAlbum))) { return $false }
                return $true
            } |
            Select-Object -First 1

        if ($result -and $result.collectionName -and $result.artworkUrl100) {
            return @{
                Album = [string] $result.collectionName
                ArtworkUrl = [string] $result.artworkUrl100
            }
        }
    }
    catch {
        Write-Warning "Could not resolve real album for $title`: $($_.Exception.Message)"
    }
    return $null
}

function Get-AlbumCover([string] $album, [string] $artworkUrl) {
    $slug = Get-Slug $album
    $coverPath = Join-Path $coverFolder "$slug.jpg"
    $defaultCover = "assets/music/Panchadhara-Bomma-cover.svg"

    if ($album -match '(?i)Ringtone Collection') {
        return "assets/music/Ringtone-Collection-cover.svg"
    }
    if ($album -match '(?i)Reel Audio') {
        return "assets/music/Reel-Audio-cover.svg"
    }
    if ($album -match '(?i)Unknown Album') {
        return $defaultCover
    }

    try {
        if ($artworkUrl) {
            $largeArtworkUrl = $artworkUrl -replace '/100x100bb\.jpg$', '/600x600bb.jpg'
            Invoke-WebRequest -Uri $largeArtworkUrl -OutFile $coverPath -TimeoutSec 30
            if ((Get-Item $coverPath).Length -gt 0) {
                return "assets/music/covers/$slug.jpg"
            }
        }

        $query = $album -replace '(?i)\s*[-(]\s*\d{4}\s*\)?\s*$', ''
        $query = $query -replace '(?i)\s*\(Original Motion Picture Soundtrack\)\s*$', ''
        $url = "https://itunes.apple.com/search?term=$([uri]::EscapeDataString($query))&entity=album&limit=10"
        $response = Invoke-RestMethod -Uri $url -TimeoutSec 20
        $normalizedAlbum = Normalize-SearchText $query
        $result = $response.results |
            Where-Object {
                $_.collectionName -and
                (Normalize-SearchText ([string] $_.collectionName)) -match ([regex]::Escape($normalizedAlbum))
            } |
            Select-Object -First 1

        if ($result.artworkUrl100) {
            $artworkUrl = $result.artworkUrl100 -replace '/100x100bb\.jpg$', '/600x600bb.jpg'
            Invoke-WebRequest -Uri $artworkUrl -OutFile $coverPath -TimeoutSec 30
            if ((Get-Item $coverPath).Length -gt 0) {
                return "assets/music/covers/$slug.jpg"
            }
        }

    }
    catch {
        Write-Warning "Could not find artwork for $album"
    }

    if (Test-Path $coverPath) {
        Remove-Item $coverPath -Force
    }
    return $defaultCover
}

$files = Get-ChildItem $musicFolder -File |
    Where-Object { $_.Extension -in @(".mp3", ".m4a") } |
    Sort-Object Name

[IO.Directory]::CreateDirectory($coverFolder) | Out-Null
$albumCovers = @{}

$songs = @()
$index = 0
$trackMetadataCache = @{}
$seenSongs = @{}
foreach ($file in $files) {
    $json = & $ffprobe -v error -show_entries format_tags=title,artist,album -of json $file.FullName 2>$null
    if ($LASTEXITCODE -ne 0) {
        throw "Unable to read metadata from $($file.Name)"
    }

    $probe = $json | ConvertFrom-Json
    $tags = $probe.format.tags
    $fallback = Get-FallbackMetadata $file.Name
    $title = if ($tags.title) { Clean-Title ([string] $tags.title) } else { Get-FallbackTitle $file.Name }
    if (-not $title) { $title = Get-FallbackTitle $file.Name }

    $artist = if ($tags.artist) { [string] $tags.artist } else { $fallback.Artist }
    if ($artist -match '(?i)www\.SenSongsMp3\.co') { $artist = "Various Artists" }
    $album = if ($tags.album) { [string] $tags.album } else { $fallback.Album }
    $category = $fallback.Category
    if ($file.Name -match '(?i)Aurora|Over_the_Horizon') { $category = "International" }
    elseif ($file.Name -match '(?i)^bapatla\.mp3$|^diyaaa\.mp3$|^kadali_randi_ringtone\.mp3$|^sai ram\.mp3$|^__reethu') { $category = "Ringtone" }
    elseif ($tags.album -and $tags.album -notmatch '(?i)Ringtone') { $category = "Telugu" }

    if ($category -ne "Telugu") { continue }
    if ($title -match '(?i)Dilbar|Chirunavve Visirave|lyrics video|WhatsApp status') { continue }
    if ($album -match '(?i)Malayalam|MDA editor') { continue }

    if (-not $trackMetadataCache.ContainsKey($title)) {
        $trackMetadataCache[$title] = Get-TrackMetadata $title $artist $album
    }
    $trackMetadata = $trackMetadataCache[$title]
    if ($trackMetadata) {
        $album = $trackMetadata.Album
        $artworkUrl = $trackMetadata.ArtworkUrl
    }
    else {
        $artworkUrl = ""
    }

    $songKey = Normalize-SearchText "$title|$album"
    if ($seenSongs.ContainsKey($songKey)) { continue }
    $seenSongs[$songKey] = $true

    if (-not $albumCovers.ContainsKey($album)) {
        $albumCovers[$album] = Get-AlbumCover $album $artworkUrl
    }
    if ($albumCovers[$album] -eq "assets/music/Panchadhara-Bomma-cover.svg") {
        continue
    }

    $slug = Get-Slug $title
    if (-not $slug) { $slug = "song" }

    $songs += [PSCustomObject]@{
        id = "$slug-$index"
        title = $title
        artist = $artist.Trim()
        album = $album.Trim()
        category = $category
        cover = $albumCovers[$album]
        src = "assets/music/$($file.Name)"
    }
    $index++
}

$jsonData = $songs | ConvertTo-Json -Depth 4 -Compress
$script = "window.MUSIC_SONGS = $jsonData;`n"
[IO.File]::WriteAllText($outputPath, $script, [Text.UTF8Encoding]::new($false))
Write-Host "Generated $($songs.Count) songs in $outputPath"

# BeatHunter

> [Wersja polska / Polish version](#-beathunter---wersja-polska)

A web music guessing game built in Python. Listen to a fragment of a song and guess the title, artist, or both!

## Features

- **4 Guess Modes**
  - **ABCD** — Choose the correct answer from 4 options
  - **Type Title** — You see the artist, type the song title
  - **Artist + Title** — Type both for double points
  - **Name That Tune** — Progressive mode: listen to 0.5s, 1s, 3s, 8s, 15s fragments with decreasing point rewards

- **3 Play Modes**
  - **Solo** — Play alone
  - **Multiplayer** — 2-8 local players taking turns, each with unique songs
  - **Marathon** — 3 lives, play until you run out

- **Music Playback** via YouTube IFrame API — add YouTube video IDs to songs through the admin panel
- **Fuzzy Matching** — typos and minor mistakes are tolerated when typing answers (powered by `thefuzz`)
- **Admin Panel** — Full CRUD for categories and songs, YouTube preview, JSON import/export
- **Dark / Light Theme** — Toggle between themes on the home screen
- **Polish / English** — Switch UI language on the home screen
- **Special Category Support** — Categories like "Video Games" can be configured so the primary guess target is the game name (artist field) instead of the song title

## Tech Stack

| Layer    | Technology                          |
|----------|-------------------------------------|
| Backend  | Python, Flask                       |
| Frontend | Vanilla JS (ES modules), Tailwind CSS (CDN) |
| Playback | YouTube IFrame Player API           |
| Matching | thefuzz (fuzzy string matching)     |
| Data     | JSON files                          |

## Getting Started

### Prerequisites

- Python 3.9+
- pip

### Installation

```bash
# Clone the repository
git clone https://github.com/Rolaski/BeatHunter.git
cd BeatHunter

# Install dependencies
pip install -r requirements.txt

# Run the app
python app.py
```

The app opens automatically at `http://localhost:5050`.

### Adding Songs

1. Go to the **Admin Panel** (button on the home screen)
2. Create a category or select an existing one
3. Add songs with title, artist, and a YouTube link or video ID
4. Set the start time and fragment duration for each song

You can also import/export categories as JSON files.

## Project Structure

```
BeatHunter/
├── app.py                    # Entry point — starts Flask server
├── requirements.txt
├── backend/
│   ├── __init__.py           # Flask app factory
│   ├── models.py             # Category & Song dataclasses
│   ├── api/
│   │   ├── game_routes.py    # Game API (questions, validation)
│   │   └── admin_routes.py   # Admin CRUD API
│   ├── game/
│   │   ├── registry.py       # Game mode registry
│   │   └── modes/            # ABCD, TypeTitle, TypeBoth, Progressive
│   └── services/
│       ├── data_service.py   # JSON file read/write
│       └── fuzzy_match.py    # Fuzzy string matching
├── frontend/
│   ├── index.html
│   ├── css/styles.css
│   └── js/
│       ├── app.js            # App init, toast system
│       ├── router.js         # SPA screen router
│       ├── state.js          # Global state management
│       ├── api.js            # API client
│       ├── youtube.js        # YouTube player wrapper
│       ├── i18n.js           # Internationalization (PL/EN)
│       ├── theme.js          # Dark/Light theme toggle
│       └── screens/          # home, lobby, game, roundResults, finalResults, admin
└── data/
    └── categories/           # JSON category files
```

---

## <a id="-beathunter---wersja-polska"></a> BeatHunter - Wersja polska

Webowa gra muzyczna napisana w Pythonie. Posłuchaj fragmentu piosenki i odgadnij tytuł, artystę lub jedno i drugie!

### Funkcje

- **4 tryby odpowiedzi**
  - **ABCD** — Wybierz poprawną odpowiedź z 4 opcji
  - **Wpisz tytuł** — Widzisz artystę, wpisz tytuł utworu
  - **Artysta + Tytuł** — Wpisz oba za podwójne punkty
  - **Skąd ta melodia** — Tryb progresywny: słuchaj fragmentów 0,5s, 1s, 3s, 8s, 15s z malejącą liczbą punktów

- **3 tryby gry**
  - **Solo** — Graj sam
  - **Multiplayer** — 2-8 graczy lokalnie, każdy z unikalnymi utworami
  - **Maraton** — 3 życia, graj do końca

- **Odtwarzanie muzyki** przez YouTube IFrame API — dodaj ID filmów YouTube przez panel admina
- **Fuzzy matching** — literówki i drobne błędy są tolerowane przy wpisywaniu odpowiedzi (biblioteka `thefuzz`)
- **Panel admina** — Pełny CRUD kategorii i utworów, podgląd YouTube, import/eksport JSON
- **Ciemny / Jasny motyw** — Przełącznik na ekranie głównym
- **Polski / Angielski** — Przełącznik języka interfejsu na ekranie głównym
- **Specjalne kategorie** — Kategorie typu "Gry Komputerowe" mogą być skonfigurowane tak, aby głównym celem zgadywania była nazwa gry (pole artysta) zamiast tytułu piosenki

### Wymagania

- Python 3.9+
- pip

### Instalacja

```bash
# Sklonuj repozytorium
git clone https://github.com/Rolaski/BeatHunter.git
cd BeatHunter

# Zainstaluj zależności
pip install -r requirements.txt

# Uruchom aplikację
python app.py
```

Aplikacja otworzy się automatycznie pod adresem `http://localhost:5050`.

### Dodawanie utworów

1. Przejdź do **Panelu admina** (przycisk na ekranie głównym)
2. Utwórz kategorię lub wybierz istniejącą
3. Dodaj utwory z tytułem, artystą i linkiem/ID YouTube
4. Ustaw czas startu i długość fragmentu dla każdego utworu

Możesz też importować/eksportować kategorie jako pliki JSON.

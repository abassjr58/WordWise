
import { useEffect, useState } from "react";
import "./App.css";

const API = "https://api.dictionaryapi.dev/api/v2/entries/en";

function App() {
  const [word, setWord] = useState("");
  const [search, setSearch] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [recent, setRecent] = useState(() => {
    return JSON.parse(localStorage.getItem("wordwise-recent") || "[]");
  });
  const [favorites, setFavorites] = useState(() => {
    return JSON.parse(localStorage.getItem("wordwise-favorites") || "[]");
  });
  const [activePage, setActivePage] = useState("Home");

  useEffect(() => {
    localStorage.setItem("wordwise-recent", JSON.stringify(recent));
  }, [recent]);

  useEffect(() => {
    localStorage.setItem("wordwise-favorites", JSON.stringify(favorites));
  }, [favorites]);

  const searchWord = async (value) => {
    const term = value.trim().toLowerCase();

    if (!term) {
      setError("Please enter a word to search.");
      return;
    }

    setLoading(true);
    setError("");
    setData(null);
    setSearch(term);
    setWord(term);
    setActivePage("Dictionary");

    try {
      const response = await fetch(
        `${API}/${encodeURIComponent(term)}`
      );

      if (!response.ok) {
        throw new Error("Word not found. Please check your spelling.");
      }

      const result = await response.json();
      setData(result[0]);

      setRecent((previous) => [
        term,
        ...previous.filter((item) => item !== term),
      ].slice(0, 8));

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const playAudio = () => {
    if (!data) return;

    const audio = data.phonetics?.find((item) => item.audio)?.audio;

    if (audio) {
      const player = new Audio(audio);
      player.play().catch(() => {
        setError("Audio could not be played.");
      });
    } else {
      setError("Audio pronunciation is not available for this word.");
    }
  };

  const toggleFavorite = (selectedWord) => {
    setFavorites((previous) =>
      previous.includes(selectedWord)
        ? previous.filter((item) => item !== selectedWord)
        : [...previous, selectedWord]
    );
  };

  const phonetic =
    data?.phonetic ||
    data?.phonetics?.find((item) => item.text)?.text ||
    "Not available";

  const meanings = data?.meanings || [];

  const allSynonyms = [
    ...new Set(meanings.flatMap((item) => item.synonyms || [])),
  ];

  const allAntonyms = [
    ...new Set(meanings.flatMap((item) => item.antonyms || [])),
  ];

  const allDefinitions = meanings.flatMap((meaning) =>
    meaning.definitions.map((definition) => ({
      partOfSpeech: meaning.partOfSpeech,
      ...definition,
    }))
  );

  const showHome = () => {
    setActivePage("Home");
    setError("");
  };

  return (
    <div className="app-container">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon">W</div>
          <h2>WordWise</h2>
        </div>

        <p className="menu-title">MENU</p>

        <nav>
          <button
            className={activePage === "Home" ? "nav-item active" : "nav-item"}
            onClick={showHome}
          >
            <span>⌂</span> Home
          </button>

          <button
            className={activePage === "Dictionary" ? "nav-item active" : "nav-item"}
            onClick={() => setActivePage("Dictionary")}
          >
            <span>▤</span> Dictionary
          </button>

          <button
            className={activePage === "Favorites" ? "nav-item active" : "nav-item"}
            onClick={() => {
              setActivePage("Favorites");
              setError("");
            }}
          >
            <span>♡</span> Favorites
          </button>

          <button
            className={activePage === "History" ? "nav-item active" : "nav-item"}
            onClick={() => {
              setActivePage("History");
              setError("");
            }}
          >
            <span>◷</span> History
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <span className="note-icon">✦</span>
            <h4>Keep Learning</h4>
            <p>Every new word brings you closer to better communication.</p>
          </div>

          <p className="sidebar-footer">© 2026 WordWise</p>
        </div>

      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">

        <header className="topbar">
          <div>
            <p className="welcome-small">YOUR PERSONAL DICTIONARY</p>
            <h2>
              {activePage === "Home" && "Welcome to WordWise"}
              {activePage === "Dictionary" && "Dictionary"}
              {activePage === "Favorites" && "Your Favorites"}
              {activePage === "History" && "Search History"}
            </h2>
          </div>

          <div className="top-profile">
            <div className="profile-icon">W</div>
            <span>WordWise User</span>
          </div>
        </header>

        {/* SEARCH SECTION */}
        <section className="search-section">
          <div className="search-text">
            <span>EXPLORE THE WORLD OF WORDS</span>
            <h1>Find the right words.</h1>
            <p>
              Discover meanings, pronunciation and examples.
              Make every word count.
            </p>
          </div>

          <form
            className="search-box"
            onSubmit={(e) => {
              e.preventDefault();
              searchWord(word);
            }}
          >
            <span className="search-icon">⌕</span>

            <input
              type="text"
              placeholder="Search for any English word..."
              value={word}
              onChange={(e) => setWord(e.target.value)}
            />

            <button type="submit" disabled={loading}>
              {loading ? "Searching..." : "Search"}
            </button>
          </form>
        </section>

        {/* ERROR MESSAGE */}
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {/* HOME PAGE */}
        {activePage === "Home" && !data && (
          <>

            <section className="section-heading">
              <div>
                <span className="section-label">DAILY INSPIRATION</span>
                <h2>Word of the Day</h2>
              </div>
            </section>

            <section className="daily-card">
              <div>
                <span className="daily-label">TODAY'S WORD</span>
                <h1>Serendipity</h1>
                <p className="daily-phonetic">/ˌser.ənˈdɪp.ə.ti/</p>
                <p className="daily-meaning">
                  The occurrence of pleasant or valuable discoveries
                  by chance.
                </p>

                <button
                  className="daily-button"
                  onClick={() => searchWord("serendipity")}
                >
                  Explore this word →
                </button>
              </div>

              <div className="daily-decoration">Aa</div>
            </section>

            <section className="section-heading">
              <div>
                <span className="section-label">YOUR LEARNING JOURNEY</span>
                <h2>Quick Overview</h2>
              </div>
            </section>

            <div className="stats-grid">

              <div className="stat-card">
                <div className="stat-icon">▤</div>
                <p>Recent Searches</p>
                <h2>{recent.length}</h2>
              </div>

              <div className="stat-card">
                <div className="stat-icon">♡</div>
                <p>Saved Words</p>
                <h2>{favorites.length}</h2>
              </div>

              <div className="stat-card">
                <div className="stat-icon">✦</div>
                <p>Dictionary</p>
                <h2>English</h2>
              </div>

            </div>

            <section className="section-heading">
              <div>
                <span className="section-label">PICK UP WHERE YOU LEFT OFF</span>
                <h2>Recent Searches</h2>
              </div>
            </section>

            <div className="recent-list">
              {recent.length === 0 ? (
                <p className="empty-message">
                  Your recent searches will appear here.
                </p>
              ) : (
                recent.slice(0, 5).map((item) => (
                  <button
                    key={item}
                    className="recent-item"
                    onClick={() => searchWord(item)}
                  >
                    <span>▤</span>
                    {item}
                    <span className="recent-arrow">→</span>
                  </button>
                ))
              )}
            </div>

          </>
        )}

        {/* DICTIONARY RESULT */}
        {data && activePage === "Dictionary" && (
          <section className="result-section">

            <div className="word-header">
              <div>
                <span className="section-label">SEARCH RESULT</span>
                <h1>{data.word}</h1>
                <p className="phonetic">{phonetic}</p>
              </div>

              <div className="word-actions">
                <button
                  className="audio-button"
                  onClick={playAudio}
                  title="Play pronunciation"
                >
                  ♫
                </button>

                <button
                  className={
                    favorites.includes(data.word)
                      ? "favorite-button saved"
                      : "favorite-button"
                  }
                  onClick={() => toggleFavorite(data.word)}
                >
                  {favorites.includes(data.word) ? "♥ Saved" : "♡ Save Word"}
                </button>
              </div>
            </div>

            <div className="word-info">
              <div className="info-box">
                <span>WORD</span>
                <h3>{data.word}</h3>
              </div>

              <div className="info-box">
                <span>PHONETICS</span>
                <h3>{phonetic}</h3>
              </div>

              <div className="info-box">
                <span>ORIGIN</span>
                <h3>{data.origin || "Not available"}</h3>
              </div>
            </div>

            <div className="definitions-section">
              <h2>Definitions & Meanings</h2>

              {allDefinitions.map((definition, index) => (
                <div className="definition-card" key={index}>
                  <span className="part-of-speech">
                    {definition.partOfSpeech}
                  </span>

                  <h3>Meaning {index + 1}</h3>

                  <p>{definition.definition}</p>

                  {definition.example && (
                    <div className="example-box">
                      <span>EXAMPLE</span>
                      <p>"{definition.example}"</p>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="word-columns">

              <div className="word-list-card">
                <h3>Synonyms</h3>
                {allSynonyms.length > 0 ? (
                  <div className="tag-list">
                    {allSynonyms.slice(0, 15).map((item) => (
                      <button key={item} onClick={() => searchWord(item)}>
                        {item}
                      </button>
                    ))}
                  </div>
                ) : (
                  <p>No synonyms available.</p>
                )}
              </div>

              <div className="word-list-card">
                <h3>Antonyms</h3>
                {allAntonyms.length > 0 ? (
                  <div className="tag-list">
                    {allAntonyms.slice(0, 15).map((item) => (
                      <button key={item} onClick={() => searchWord(item)}>
                        {item}
                      </button>
                    ))}
                  </div>
                ) : (
                  <p>No antonyms available.</p>
                )}
              </div>

            </div>

            <div className="source-note">
              Word information provided by the Free Dictionary API.
            </div>

          </section>
        )}

        {/* FAVORITES */}
        {activePage === "Favorites" && (
          <section className="list-page">
            <span className="section-label">YOUR COLLECTION</span>
            <h2>Saved Vocabulary</h2>

            {favorites.length === 0 ? (
              <p className="empty-message">
                You haven't saved any words yet. Search for a word and
                select Save Word.
              </p>
            ) : (
              favorites.map((item) => (
                <div className="saved-item" key={item}>
                  <button onClick={() => searchWord(item)}>
                    {item}
                  </button>
                  <button
                    className="remove-button"
                    onClick={() => toggleFavorite(item)}
                  >
                    Remove
                  </button>
                </div>
              ))
            )}
          </section>
        )}

        {/* HISTORY */}
        {activePage === "History" && (
          <section className="list-page">
            <span className="section-label">YOUR ACTIVITY</span>
            <h2>Recently Searched Words</h2>

            {recent.length === 0 ? (
              <p className="empty-message">
                No search history available.
              </p>
            ) : (
              recent.map((item) => (
                <button
                  className="history-item"
                  key={item}
                  onClick={() => searchWord(item)}
                >
                  <span>◷</span>
                  {item}
                  <span className="recent-arrow">→</span>
                </button>
              ))
            )}

            {recent.length > 0 && (
              <button
                className="clear-button"
                onClick={() => setRecent([])}
              >
                Clear History
              </button>
            )}
          </section>
        )}

        <footer className="main-footer">
          <p>© 2026 WordWise. Discover the power of words.</p>
          <p>Powered by Free Dictionary API</p>
         <p> Built by Abass Abdulateef</p>
        </footer>

      </main>
    </div>
  );
}

export default App;

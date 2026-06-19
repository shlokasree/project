import {
  useState, useEffect, useRef, useContext,
  createContext, useReducer, useCallback,
  Component
} from 'react';
import './App.css';

// ============================================================
// BOOK DATA
// ============================================================
const BOOKS = [
  { id: 1,  title: 'Clean Code',            author: 'Robert C. Martin',  genre: 'Programming',  rating: 4.7, year: 2008, emoji: '💻', color: '#1E3A5F', description: 'A handbook of agile software craftsmanship. Even bad code can function, but if code isn\'t clean, it can bring a development organization to its knees. Every year, countless hours and significant resources are lost because of poorly written code.' },
  { id: 2,  title: 'Atomic Habits',          author: 'James Clear',       genre: 'Self-Help',    rating: 4.8, year: 2018, emoji: '⚡', color: '#7C3AED', description: 'No matter your goals, Atomic Habits offers a proven framework for improving—every day. James Clear, one of the world\'s leading experts on habit formation, reveals practical strategies that will teach you exactly how to form good habits.' },
  { id: 3,  title: 'Rich Dad Poor Dad',      author: 'Robert Kiyosaki',   genre: 'Finance',      rating: 4.5, year: 1997, emoji: '💰', color: '#B45309', description: 'Rich Dad Poor Dad is Robert\'s story of growing up with two dads — his real father and the father of his best friend, his rich dad — and the ways in which both men shaped his thoughts about money and investing.' },
  { id: 4,  title: 'The Pragmatic Programmer', author: 'David Thomas',   genre: 'Programming',  rating: 4.6, year: 1999, emoji: '🔧', color: '#065F46', description: 'Straight from the programming trenches, The Pragmatic Programmer cuts through the increasing specialization and technicalities of modern software development to examine the core process.' },
  { id: 5,  title: 'Sapiens',                author: 'Yuval Noah Harari', genre: 'History',      rating: 4.7, year: 2011, emoji: '🌍', color: '#1D4ED8', description: 'In Sapiens, Dr. Yuval Noah Harari spans the whole of human history, from the very first humans to walk the earth to the radical — and sometimes devastating — breakthroughs of the Cognitive, Agricultural and Scientific Revolutions.' },
  { id: 6,  title: 'Dune',                   author: 'Frank Herbert',     genre: 'Fiction',      rating: 4.8, year: 1965, emoji: '🏜️', color: '#92400E', description: 'Set in the distant future amidst a feudal interstellar society in which various noble houses control planetary fiefs, Dune tells the story of young Paul Atreides, whose family accepts the stewardship of the planet Arrakis.' },
  { id: 7,  title: 'The Great Gatsby',       author: 'F. Scott Fitzgerald', genre: 'Fiction',    rating: 4.2, year: 1925, emoji: '🥂', color: '#166534', description: 'The story of the mysteriously wealthy Jay Gatsby and his love for the beautiful Daisy Buchanan, of lavish parties on Long Island at a time when the New York Times noted "gin was the national drink and sex the national obsession."' },
  { id: 8,  title: 'A Brief History of Time', author: 'Stephen Hawking', genre: 'Science',      rating: 4.6, year: 1988, emoji: '🔭', color: '#1E3A8A', description: 'Starting from basic ideas about time, space and the universe, Stephen Hawking leads us on a journey through the cosmos, from the Big Bang to black holes, to the possibility of time travel.' },
  { id: 9,  title: 'Steve Jobs',             author: 'Walter Isaacson',   genre: 'Biography',    rating: 4.4, year: 2011, emoji: '🍎', color: '#374151', description: 'Based on more than forty interviews with Jobs conducted over two years—as well as interviews with more than a hundred family members, friends, adversaries, competitors, and colleagues.' },
  { id: 10, title: 'Thinking, Fast and Slow', author: 'Daniel Kahneman', genre: 'Non-Fiction',  rating: 4.5, year: 2011, emoji: '🧠', color: '#5B21B6', description: 'In the highly anticipated Thinking, Fast and Slow, Kahneman takes us on a groundbreaking tour of the mind and explains the two systems that drive the way we think.' },
  { id: 11, title: 'Design Patterns',        author: 'Gang of Four',      genre: 'Programming',  rating: 4.5, year: 1994, emoji: '🏗️', color: '#0F766E', description: 'Capturing a wealth of experience about the design of object-oriented software, four top-notch designers present a catalog of simple and succinct solutions to commonly occurring design problems.' },
  { id: 12, title: '1984',                   author: 'George Orwell',     genre: 'Fiction',      rating: 4.7, year: 1949, emoji: '👁️', color: '#7F1D1D', description: 'Among the seminal texts of the 20th century, Nineteen Eighty-Four is a rare work that grows more haunting as its futuristic purgatory becomes more real. Published in 1949, the book offers political satirist George Orwell\'s nightmare vision of a totalitarian, bureaucratic world.' },
];

const CATEGORIES = [
  { name: 'Fiction',      icon: '📖', description: 'Novels & stories' },
  { name: 'Non-Fiction',  icon: '📰', description: 'Real-world insights' },
  { name: 'Technology',   icon: '💡', description: 'Tech & innovation' },
  { name: 'Programming',  icon: '💻', description: 'Code & software' },
  { name: 'Biography',    icon: '👤', description: 'Life stories' },
  { name: 'Science',      icon: '🔬', description: 'Scientific discovery' },
  { name: 'History',      icon: '🏛️', description: 'The past' },
  { name: 'Finance',      icon: '💰', description: 'Money & wealth' },
  { name: 'Self-Help',    icon: '⚡', description: 'Growth & habits' },
];

// ============================================================
// CONTEXT & REDUCER  (State Management – lifted state / contextAPI)
// ============================================================
const AppContext = createContext(null);

const initialState = {
  user: null,
  favorites: [],
  readingList: [],
  completedBooks: [],
  readingGoal: 12,
  favoriteGenre: 'Fiction',
  searchQuery: '',
  currentPage: 'home',
  selectedBookId: null,
  toasts: [],
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET_USER':         return { ...state, user: action.payload };
    case 'SET_PAGE':         return { ...state, currentPage: action.payload, selectedBookId: null };
    case 'SET_BOOK':         return { ...state, selectedBookId: action.payload, currentPage: 'detail' };
    case 'SET_SEARCH':       return { ...state, searchQuery: action.payload };
    case 'TOGGLE_FAVORITE': {
      const id = action.payload;
      const exists = state.favorites.includes(id);
      return { ...state, favorites: exists ? state.favorites.filter(x => x !== id) : [...state.favorites, id] };
    }
    case 'TOGGLE_READING': {
      const id = action.payload;
      const exists = state.readingList.includes(id);
      return { ...state, readingList: exists ? state.readingList.filter(x => x !== id) : [...state.readingList, id] };
    }
    case 'TOGGLE_COMPLETED': {
      const id = action.payload;
      const exists = state.completedBooks.includes(id);
      return { ...state, completedBooks: exists ? state.completedBooks.filter(x => x !== id) : [...state.completedBooks, id] };
    }
    case 'SET_GOAL':         return { ...state, readingGoal: action.payload };
    case 'SET_FAV_GENRE':    return { ...state, favoriteGenre: action.payload };
    case 'ADD_TOAST':        return { ...state, toasts: [...state.toasts, { id: Date.now(), msg: action.payload }] };
    case 'REMOVE_TOAST':     return { ...state, toasts: state.toasts.filter(t => t.id !== action.payload) };
    case 'HYDRATE':          return { ...state, ...action.payload };
    default:                 return state;
  }
}

// ============================================================
// ERROR BOUNDARY  (Class component – error boundary + fallback)
// ============================================================
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, info) {
    console.error('ErrorBoundary caught:', error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary">
          <div className="error-boundary-icon">📚💥</div>
          <h2>Something went wrong</h2>
          <p>We encountered an unexpected error while loading this section of BookHub.</p>
          {this.state.error && (
            <div className="error-details">{this.state.error.toString()}</div>
          )}
          <button className="btn-primary" onClick={() => this.setState({ hasError: false, error: null })}>
            Try Again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

// ============================================================
// CUSTOM HOOKS
// ============================================================

// useLocalStorage – Browser Storage (localStorage + useEffect)
function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initial;
    } catch { return initial; }
  });
  useEffect(() => {
    try { window.localStorage.setItem(key, JSON.stringify(value)); }
    catch { /* silent */ }
  }, [key, value]);
  return [value, setValue];
}

// ============================================================
// DUMB / PRESENTATIONAL COMPONENTS
// ============================================================

// BookCard – Presenter (Dumb) component – receives all via props
function BookCard({ book, isFav, isReading, onFav, onReading, onOpen }) {
  return (
    <div className="book-card" onClick={() => onOpen(book.id)}>
      <div className="book-cover" style={{ background: `linear-gradient(145deg, ${book.color}cc, ${book.color}66)` }}>
        <span style={{ fontSize: '3.5rem' }}>{book.emoji}</span>
        <div className="book-cover-label">{book.genre}</div>
      </div>
      <div className="book-info">
        <div className="book-title">{book.title}</div>
        <div className="book-author">{book.author}</div>
        <div className="book-meta">
          <span className="book-rating">★ {book.rating}</span>
          <span className="book-genre-tag">{book.year}</span>
        </div>
      </div>
      <div className="book-actions" onClick={e => e.stopPropagation()}>
        <button className={`btn-action btn-fav${isFav ? ' active' : ''}`} onClick={() => onFav(book.id)}>
          {isFav ? '❤️ Saved' : '🤍 Fav'}
        </button>
        <button className={`btn-action btn-reading${isReading ? ' active' : ''}`} onClick={() => onReading(book.id)}>
          {isReading ? '📖 Reading' : '+ Reading'}
        </button>
      </div>
    </div>
  );
}

// BooksGrid – Presenter component
function BooksGrid({ books, favorites, readingList, dispatch }) {
  const { addToast, navigateToBook } = useContext(AppContext);
  return (
    <div className="books-grid">
      {books.map(book => (
        <BookCard
          key={book.id}
          book={book}
          isFav={favorites.includes(book.id)}
          isReading={readingList.includes(book.id)}
          onFav={id => { dispatch({ type: 'TOGGLE_FAVORITE', payload: id }); addToast(favorites.includes(id) ? 'Removed from favorites' : `Added "${book.title}" to favorites ❤️`); }}
          onReading={id => { dispatch({ type: 'TOGGLE_READING', payload: id }); addToast(readingList.includes(id) ? 'Removed from reading list' : `Added "${book.title}" to reading list 📖`); }}
          onOpen={navigateToBook}
        />
      ))}
    </div>
  );
}

// StarRating – Dumb component
function StarRating({ rating }) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  return (
    <span className="stars">
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} style={{ color: i < full || (i === full && half) ? '#F59E0B' : '#CBD5E1' }}>
          {i < full ? '★' : half && i === full ? '½' : '☆'}
        </span>
      ))}
    </span>
  );
}

// ProgressBar – Dumb component
function ProgressBar({ percent }) {
  return (
    <div className="progress-bar-wrap">
      <div className="progress-bar-fill" style={{ width: `${Math.min(100, percent)}%` }} />
    </div>
  );
}

// Toast notification – Dumb presenter
function ToastList({ toasts, dispatch }) {
  useEffect(() => {
    if (!toasts.length) return;
    const timer = setTimeout(() => dispatch({ type: 'REMOVE_TOAST', payload: toasts[0].id }), 2800);
    return () => clearTimeout(timer);
  }, [toasts, dispatch]);
  return (
    <div className="toast-container">
      {toasts.map(t => <div key={t.id} className="toast">✨ {t.msg}</div>)}
    </div>
  );
}

// Footer – Dumb component
function Footer({ dispatch }) {
  return (
    <footer className="footer">
      <div className="footer-brand">📚 BookHub</div>
      <div className="footer-links">
        {['Home','Categories','Recommendations','My Books','Profile'].map(page => (
          <button key={page} className="footer-link" onClick={() => dispatch({ type: 'SET_PAGE', payload: page.toLowerCase().replace(' ', '') })}>
            {page}
          </button>
        ))}
      </div>
      <p className="footer-copy">© 2025 BookHub. Your personal reading companion.</p>
    </footer>
  );
}

// ============================================================
// LOGIN MODAL (Controlled component – useState)
// ============================================================
function LoginModal({ onClose, onLogin }) {
  // Controlled component using useState
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const inputRef = useRef(null); // uncontrolled ref for focus

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  function handleSubmit(e) {
    e.preventDefault();
    if (!username.trim()) { setError('Please enter a username'); return; }
    if (password.length < 4) { setError('Password must be at least 4 characters'); return; }
    onLogin(username.trim());
    onClose();
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>✕</button>
        <h2>Welcome to BookHub</h2>
        <p>Sign in to track your reading journey and get personalized recommendations.</p>
        <form className="modal-form" onSubmit={handleSubmit}>
          <input
            ref={inputRef}
            className="modal-input"
            placeholder="Username"
            value={username}
            onChange={e => { setUsername(e.target.value); setError(''); }}
          />
          <input
            className="modal-input"
            type="password"
            placeholder="Password (min 4 chars)"
            value={password}
            onChange={e => { setPassword(e.target.value); setError(''); }}
          />
          {error && <span style={{ color: 'var(--rose)', fontSize: '0.82rem' }}>{error}</span>}
          <button type="submit" className="modal-submit">Sign In →</button>
        </form>
      </div>
    </div>
  );
}

// ============================================================
// NAVBAR (Smart/Container component – connects to context)
// ============================================================
function Navbar({ state, dispatch, onLoginClick }) {
  const pages = [
    { id: 'home', label: 'Home' },
    { id: 'categories', label: 'Categories' },
    { id: 'recommendations', label: 'Recommendations' },
    { id: 'mybooks', label: 'My Books' },
    { id: 'profile', label: 'Profile' },
  ];
  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <div className="navbar-brand" onClick={() => dispatch({ type: 'SET_PAGE', payload: 'home' })} style={{ cursor: 'pointer' }}>
          📚 Book<span>Hub</span>
        </div>
        <div className="navbar-links">
          {pages.map(p => (
            <button
              key={p.id}
              className={`nav-link${state.currentPage === p.id ? ' active' : ''}`}
              onClick={() => dispatch({ type: 'SET_PAGE', payload: p.id })}
            >{p.label}</button>
          ))}
        </div>
        <div className="navbar-search">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search books..."
            value={state.searchQuery}
            onChange={e => dispatch({ type: 'SET_SEARCH', payload: e.target.value })}
            onFocus={() => state.currentPage !== 'categories' && dispatch({ type: 'SET_PAGE', payload: 'home' })}
          />
        </div>
        {state.user
          ? <button className="navbar-login" onClick={() => dispatch({ type: 'SET_USER', payload: null })}>
              👤 {state.user.slice(0, 10)} ↓
            </button>
          : <button className="navbar-login" onClick={onLoginClick}>Login</button>
        }
      </div>
    </nav>
  );
}

// ============================================================
// HOME PAGE (Smart/Container component)
// ============================================================
function HomePage({ state, dispatch }) {
  // Derived state
  const query = state.searchQuery.toLowerCase();
  const filteredBooks = query
    ? BOOKS.filter(b => b.title.toLowerCase().includes(query) || b.author.toLowerCase().includes(query) || b.genre.toLowerCase().includes(query))
    : null;

  const featured = BOOKS.slice(0, 4);
  const popular = BOOKS.sort((a, b) => b.rating - a.rating).slice(0, 4);
  const recommended = BOOKS.filter(b => b.genre === state.favoriteGenre || state.favorites.includes(b.id)).slice(0, 4);

  return (
    <div className="page">
      {/* Hero – shown only when not searching */}
      {!filteredBooks && (
        <div className="hero">
          <div className="hero-eyebrow">Your Reading Companion</div>
          <h1>Discover Your Next <em>Favourite</em> Book</h1>
          <p>Browse thousands of titles, track your reading progress, and get personalised recommendations.</p>
          <div className="hero-cta">
            <button className="btn-primary" onClick={() => dispatch({ type: 'SET_PAGE', payload: 'categories' })}>Browse Categories</button>
            <button className="btn-outline" onClick={() => dispatch({ type: 'SET_PAGE', payload: 'recommendations' })}>Get Recommendations</button>
          </div>
        </div>
      )}

      <div className="container">
        {filteredBooks ? (
          <div className="section">
            <div className="section-header">
              <h2 className="section-title">🔍 Search Results for "{state.searchQuery}"</h2>
              <button className="section-link" onClick={() => dispatch({ type: 'SET_SEARCH', payload: '' })}>Clear</button>
            </div>
            {filteredBooks.length > 0
              ? <BooksGrid books={filteredBooks} favorites={state.favorites} readingList={state.readingList} dispatch={dispatch} />
              : <div className="empty-state"><div className="empty-state-icon">🔎</div><h3>No results found</h3><p>Try a different title, author, or genre.</p></div>
            }
          </div>
        ) : (
          <>
            <div className="section">
              <div className="section-header">
                <h2 className="section-title">⭐ Featured Books</h2>
                <button className="section-link" onClick={() => dispatch({ type: 'SET_PAGE', payload: 'categories' })}>View all →</button>
              </div>
              <BooksGrid books={featured} favorites={state.favorites} readingList={state.readingList} dispatch={dispatch} />
            </div>
            <div className="section">
              <div className="section-header">
                <h2 className="section-title">🔥 Top Rated</h2>
              </div>
              <BooksGrid books={popular} favorites={state.favorites} readingList={state.readingList} dispatch={dispatch} />
            </div>
            <div className="section">
              <div className="section-header">
                <h2 className="section-title">✨ Recommended For You</h2>
                <button className="section-link" onClick={() => dispatch({ type: 'SET_PAGE', payload: 'recommendations' })}>See more →</button>
              </div>
              <BooksGrid books={recommended} favorites={state.favorites} readingList={state.readingList} dispatch={dispatch} />
            </div>
          </>
        )}
      </div>
      <Footer dispatch={dispatch} />
    </div>
  );
}

// ============================================================
// CATEGORIES PAGE (Smart/Container component)
// ============================================================
function CategoriesPage({ state, dispatch }) {
  const [selectedCat, setSelectedCat] = useState(null);

  const filteredBooks = selectedCat
    ? BOOKS.filter(b => b.genre === selectedCat)
    : BOOKS;

  return (
    <div className="page">
      <div className="categories-hero">
        <h1>Browse by Category</h1>
        <p>Find books across all genres and topics</p>
      </div>
      <div className="container">
        <div className="categories-grid">
          {CATEGORIES.map(cat => (
            <div
              key={cat.name}
              className={`category-card${selectedCat === cat.name ? ' selected' : ''}`}
              onClick={() => setSelectedCat(selectedCat === cat.name ? null : cat.name)}
            >
              <div className="category-icon">{cat.icon}</div>
              <div className="category-name">{cat.name}</div>
              <div className="category-count">{BOOKS.filter(b => b.genre === cat.name).length} books</div>
            </div>
          ))}
        </div>

        <div className="filtered-section">
          <h2 className="section-title" style={{ marginBottom: '1.5rem', paddingBottom: '0.75rem', borderBottom: '2px solid var(--paper-dark)' }}>
            {selectedCat ? `${selectedCat} Books` : 'All Books'}
          </h2>
          <BooksGrid books={filteredBooks} favorites={state.favorites} readingList={state.readingList} dispatch={dispatch} />
        </div>
      </div>
      <Footer dispatch={dispatch} />
    </div>
  );
}

// ============================================================
// BOOK DETAIL PAGE – Dynamic Routing simulation (/book/:id)
// ============================================================
function BookDetailPage({ bookId, state, dispatch }) {
  const book = BOOKS.find(b => b.id === bookId);
  const { addToast } = useContext(AppContext);

  if (!book) return (
    <div className="container">
      <div className="empty-state" style={{ paddingTop: '4rem' }}>
        <div className="empty-state-icon">🔍</div>
        <h3>Book Not Found</h3>
        <p>The book you're looking for doesn't exist.</p>
        <button className="btn-primary" style={{ marginTop: '1rem' }} onClick={() => dispatch({ type: 'SET_PAGE', payload: 'home' })}>Go Home</button>
      </div>
    </div>
  );

  const isFav = state.favorites.includes(book.id);
  const isReading = state.readingList.includes(book.id);
  const isDone = state.completedBooks.includes(book.id);

  const relatedBooks = BOOKS.filter(b => b.genre === book.genre && b.id !== book.id).slice(0, 4);

  return (
    <div className="page">
      <div className="container">
        <div className="book-detail-page">
          <button className="back-btn" onClick={() => dispatch({ type: 'SET_PAGE', payload: 'home' })}>← Back</button>
          <div className="book-detail-grid">
            <div className="book-detail-cover" style={{ background: `linear-gradient(145deg, ${book.color}cc, ${book.color}55)` }}>
              {book.emoji}
            </div>
            <div>
              <span className="book-detail-genre">{book.genre}</span>
              <h1 className="book-detail-title">{book.title}</h1>
              <p className="book-detail-author">by {book.author}</p>
              <div className="book-detail-rating">
                <StarRating rating={book.rating} />
                <span className="rating-score">{book.rating}</span>
                <span className="rating-count">/ 5.0</span>
              </div>
              <div className="book-detail-meta">
                <div className="meta-item"><span className="meta-label">Published</span><span className="meta-value">{book.year}</span></div>
                <div className="meta-item"><span className="meta-label">Genre</span><span className="meta-value">{book.genre}</span></div>
                <div className="meta-item"><span className="meta-label">Rating</span><span className="meta-value">{book.rating} ★</span></div>
              </div>
              <p className="book-detail-desc">{book.description}</p>
              <div className="book-detail-actions">
                <button
                  className={`btn-detail-fav${isFav ? ' active' : ''}`}
                  onClick={() => { dispatch({ type: 'TOGGLE_FAVORITE', payload: book.id }); addToast(isFav ? 'Removed from favorites' : `❤️ Saved to favorites`); }}
                >{isFav ? '❤️ Favorited' : '🤍 Add to Favorites'}</button>
                <button
                  className={`btn-detail-reading${isReading ? ' active' : ''}`}
                  onClick={() => { dispatch({ type: 'TOGGLE_READING', payload: book.id }); addToast(isReading ? 'Removed from reading list' : `📖 Added to reading list`); }}
                >{isReading ? '📖 In Reading List' : '+ Reading List'}</button>
                <button
                  className={`btn-detail-done${isDone ? ' active' : ''}`}
                  onClick={() => { dispatch({ type: 'TOGGLE_COMPLETED', payload: book.id }); addToast(isDone ? 'Marked as unread' : `✅ Marked as completed!`); }}
                >{isDone ? '✅ Completed' : 'Mark as Done'}</button>
              </div>
            </div>
          </div>

          {relatedBooks.length > 0 && (
            <div className="section" style={{ marginTop: '2rem' }}>
              <div className="section-header">
                <h2 className="section-title">More in {book.genre}</h2>
              </div>
              <BooksGrid books={relatedBooks} favorites={state.favorites} readingList={state.readingList} dispatch={dispatch} />
            </div>
          )}
        </div>
      </div>
      <Footer dispatch={dispatch} />
    </div>
  );
}

// ============================================================
// RECOMMENDATIONS PAGE (Smart/Container component)
// ============================================================
function RecommendationsPage({ state, dispatch }) {
  const [activeGenre, setActiveGenre] = useState('All');
  const genres = ['All', ...Array.from(new Set(BOOKS.map(b => b.genre)))];

  // Derived state – recommendations based on favorites and genre selection
  const recommended = BOOKS.filter(b => {
    const genreMatch = activeGenre === 'All' || b.genre === activeGenre;
    return genreMatch;
  }).sort((a, b) => b.rating - a.rating);

  const personalPicks = state.favorites.length > 0
    ? BOOKS.filter(b => {
        const favGenres = state.favorites.map(id => BOOKS.find(bk => bk.id === id)?.genre).filter(Boolean);
        return favGenres.includes(b.genre) && !state.favorites.includes(b.id);
      }).slice(0, 4)
    : BOOKS.slice(0, 4);

  return (
    <div className="page">
      <div className="reco-hero">
        <h1>✨ Recommendations</h1>
        <p>Books curated based on your interests and reading history</p>
      </div>
      <div className="container">
        <div className="genre-filter">
          {genres.map(g => (
            <button key={g} className={`genre-pill${activeGenre === g ? ' active' : ''}`} onClick={() => setActiveGenre(g)}>{g}</button>
          ))}
        </div>

        {state.favorites.length > 0 && activeGenre === 'All' && (
          <div className="section">
            <h3 className="reco-section-title">🎯 Based on Your Favorites</h3>
            <BooksGrid books={personalPicks} favorites={state.favorites} readingList={state.readingList} dispatch={dispatch} />
          </div>
        )}

        <div className="section">
          <h3 className="reco-section-title">
            {activeGenre === 'All' ? '📚 Top Picks For You' : `📚 Best in ${activeGenre}`}
          </h3>
          <BooksGrid books={recommended} favorites={state.favorites} readingList={state.readingList} dispatch={dispatch} />
        </div>
      </div>
      <Footer dispatch={dispatch} />
    </div>
  );
}

// ============================================================
// MY BOOKS PAGE (Smart/Container component)
// ============================================================
function MyBooksPage({ state, dispatch }) {
  const [tab, setTab] = useState('favorites');
  const { addToast, navigateToBook } = useContext(AppContext);

  const favBooks     = BOOKS.filter(b => state.favorites.includes(b.id));
  const readingBooks = BOOKS.filter(b => state.readingList.includes(b.id) && !state.completedBooks.includes(b.id));
  const doneBooks    = BOOKS.filter(b => state.completedBooks.includes(b.id));

  function ReadingListItem({ book, showProgress }) {
    const [progress, setProgress] = useLocalStorage(`progress_${book.id}`, 30);
    return (
      <div className="reading-card">
        <div className="reading-cover" style={{ background: `linear-gradient(145deg, ${book.color}99, ${book.color}44)` }}>
          {book.emoji}
        </div>
        <div className="reading-info">
          <div className="reading-title" style={{ cursor: 'pointer' }} onClick={() => navigateToBook(book.id)}>{book.title}</div>
          <div className="reading-author">{book.author}</div>
          {showProgress && (
            <>
              <ProgressBar percent={progress} />
              <div style={{ display: 'flex', align: 'center', gap: '0.5rem', marginTop: '0.4rem' }}>
                <input
                  type="range" min={0} max={100} value={progress}
                  onChange={e => setProgress(Number(e.target.value))}
                  style={{ flex: 1, accentColor: 'var(--amber)' }}
                />
                <span className="progress-label">{progress}%</span>
              </div>
            </>
          )}
          {!showProgress && <span style={{ fontSize: '0.78rem', color: 'var(--green)', fontWeight: 600 }}>✅ Completed</span>}
        </div>
        <button
          className="remove-btn"
          onClick={() => {
            dispatch({ type: tab === 'favorites' ? 'TOGGLE_FAVORITE' : tab === 'reading' ? 'TOGGLE_READING' : 'TOGGLE_COMPLETED', payload: book.id });
            addToast('Removed from list');
          }}
        >✕</button>
      </div>
    );
  }

  const tabs = [
    { id: 'favorites', label: `❤️ Favorites (${favBooks.length})` },
    { id: 'reading',   label: `📖 Reading (${readingBooks.length})` },
    { id: 'done',      label: `✅ Completed (${doneBooks.length})` },
  ];

  return (
    <div className="page">
      <div className="mybooks-header">
        <h1>📚 My Books</h1>
        <p>Your personal library and reading tracker</p>
      </div>
      <div className="container">
        <div className="section">
          <div className="mybooks-tabs">
            {tabs.map(t => (
              <button key={t.id} className={`tab-btn${tab === t.id ? ' active' : ''}`} onClick={() => setTab(t.id)}>{t.label}</button>
            ))}
          </div>

          {tab === 'favorites' && (
            favBooks.length === 0
              ? <div className="empty-state"><div className="empty-state-icon">🤍</div><h3>No favorites yet</h3><p>Browse books and tap the heart icon to save them here.</p></div>
              : <BooksGrid books={favBooks} favorites={state.favorites} readingList={state.readingList} dispatch={dispatch} />
          )}
          {tab === 'reading' && (
            readingBooks.length === 0
              ? <div className="empty-state"><div className="empty-state-icon">📖</div><h3>Not reading anything yet</h3><p>Add books to your reading list to track your progress.</p></div>
              : readingBooks.map(b => <ReadingListItem key={b.id} book={b} showProgress={true} />)
          )}
          {tab === 'done' && (
            doneBooks.length === 0
              ? <div className="empty-state"><div className="empty-state-icon">✅</div><h3>No completed books yet</h3><p>Mark books as done to see them here.</p></div>
              : doneBooks.map(b => <ReadingListItem key={b.id} book={b} showProgress={false} />)
          )}
        </div>
      </div>
      <Footer dispatch={dispatch} />
    </div>
  );
}

// ============================================================
// PROFILE PAGE (Smart/Container component)
// ============================================================
function ProfilePage({ state, dispatch }) {
  // Controlled form inputs
  const [username, setUsername] = useState(state.user || 'BookLover');
  const [goal, setGoal] = useState(state.readingGoal);
  const [genre, setGenre] = useState(state.favoriteGenre);
  const [saved, setSaved] = useState(false);
  const { addToast } = useContext(AppContext);

  // useRef for uncontrolled input (bio field)
  const bioRef = useRef(null);

  function handleSave() {
    dispatch({ type: 'SET_USER',      payload: username });
    dispatch({ type: 'SET_GOAL',      payload: Number(goal) });
    dispatch({ type: 'SET_FAV_GENRE', payload: genre });
    setSaved(true);
    addToast('Profile updated ✅');
    setTimeout(() => setSaved(false), 2000);
  }

  const booksRead   = state.completedBooks.length;
  const totalFavs   = state.favorites.length;
  const currentlyR  = state.readingList.filter(id => !state.completedBooks.includes(id)).length;
  const goalPercent = Math.round((booksRead / state.readingGoal) * 100);

  return (
    <div className="page">
      <div className="container">
        <div className="profile-page">
          {/* Profile Card */}
          <div className="profile-card">
            <div className="profile-avatar">{(state.user || 'B').charAt(0).toUpperCase()}</div>
            <div className="profile-info-block">
              <div className="profile-username">{state.user || 'Book Lover'}</div>
              <div className="profile-tagline">Avid reader · {state.favoriteGenre} enthusiast</div>
              <div className="profile-badges">
                <span className="badge">📖 Reader</span>
                {booksRead >= 5 && <span className="badge">🏆 5+ Books</span>}
                {totalFavs >= 3 && <span className="badge">❤️ Collector</span>}
                {currentlyR >= 2 && <span className="badge">⚡ Multi-Reader</span>}
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="stats-grid">
            <div className="stat-card"><div className="stat-icon">✅</div><div className="stat-value">{booksRead}</div><div className="stat-label">Books Completed</div></div>
            <div className="stat-card"><div className="stat-icon">❤️</div><div className="stat-value">{totalFavs}</div><div className="stat-label">Favorites</div></div>
            <div className="stat-card"><div className="stat-icon">📖</div><div className="stat-value">{currentlyR}</div><div className="stat-label">Currently Reading</div></div>
            <div className="stat-card"><div className="stat-icon">🎯</div><div className="stat-value">{goalPercent}%</div><div className="stat-label">Goal Progress</div></div>
          </div>

          {/* Reading Goal */}
          <div className="profile-form-card">
            <h3>📅 Reading Goal</h3>
            <div className="reading-goal-row">
              <div className="reading-goal-number">{goal}</div>
              <div className="goal-progress-wrap">
                <input type="range" min={1} max={52} value={goal} onChange={e => setGoal(e.target.value)} style={{ width: '100%', accentColor: 'var(--amber)' }} />
                <ProgressBar percent={goalPercent} />
                <p className="goal-subtitle">{booksRead} of {goal} books read this year · {Math.max(0, goal - booksRead)} to go</p>
              </div>
            </div>
          </div>

          {/* Edit Profile */}
          <div className="profile-form-card">
            <h3>✏️ Edit Profile</h3>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Username</label>
                <input className="form-input" value={username} onChange={e => setUsername(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Favourite Genre</label>
                <select className="form-select" value={genre} onChange={e => setGenre(e.target.value)}>
                  {CATEGORIES.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
                </select>
              </div>
            </div>
            {/* uncontrolled component via useRef */}
            <div className="form-group" style={{ marginBottom: '1rem' }}>
              <label className="form-label">Bio (uncontrolled)</label>
              <textarea ref={bioRef} className="form-input" rows={3} placeholder="Tell us about your reading preferences..." style={{ resize: 'vertical' }} />
            </div>
            <button className={`save-btn${saved ? ' saved' : ''}`} onClick={handleSave}>
              {saved ? '✅ Saved!' : 'Save Changes'}
            </button>
          </div>
        </div>
      </div>
      <Footer dispatch={dispatch} />
    </div>
  );
}

// ============================================================
// APP ROOT (Smart/Container – wires everything together)
// ============================================================
export default function App() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [showLogin, setShowLogin] = useState(false);

  // Browser Storage – persist state via localStorage using useEffect
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('bookhub_state');
      if (saved) {
        const parsed = JSON.parse(saved);
        dispatch({ type: 'HYDRATE', payload: parsed });
      }
    } catch { /* silent */ }
  }, []);

  useEffect(() => {
    try {
      const toSave = {
        user: state.user,
        favorites: state.favorites,
        readingList: state.readingList,
        completedBooks: state.completedBooks,
        readingGoal: state.readingGoal,
        favoriteGenre: state.favoriteGenre,
      };
      window.localStorage.setItem('bookhub_state', JSON.stringify(toSave));
    } catch { /* silent */ }
  }, [state.user, state.favorites, state.readingList, state.completedBooks, state.readingGoal, state.favoriteGenre]);

  // Context helpers (lifted to context)
  const addToast = useCallback((msg) => dispatch({ type: 'ADD_TOAST', payload: msg }), []);
  const navigateToBook = useCallback((id) => dispatch({ type: 'SET_BOOK', payload: id }), []);

  const contextValue = { state, dispatch, addToast, navigateToBook };

  function renderPage() {
    if (state.currentPage === 'detail' && state.selectedBookId) {
      return <BookDetailPage bookId={state.selectedBookId} state={state} dispatch={dispatch} />;
    }
    switch (state.currentPage) {
      case 'home':            return <HomePage state={state} dispatch={dispatch} />;
      case 'categories':      return <CategoriesPage state={state} dispatch={dispatch} />;
      case 'recommendations': return <RecommendationsPage state={state} dispatch={dispatch} />;
      case 'mybooks':         return <MyBooksPage state={state} dispatch={dispatch} />;
      case 'profile':         return <ProfilePage state={state} dispatch={dispatch} />;
      default:                return <HomePage state={state} dispatch={dispatch} />;
    }
  }

  return (
    <AppContext.Provider value={contextValue}>
      <ErrorBoundary>
        <Navbar state={state} dispatch={dispatch} onLoginClick={() => setShowLogin(true)} />
        <main>
          <ErrorBoundary>
            {renderPage()}
          </ErrorBoundary>
        </main>
        {showLogin && (
          <LoginModal
            onClose={() => setShowLogin(false)}
            onLogin={name => { dispatch({ type: 'SET_USER', payload: name }); addToast(`Welcome, ${name}! 👋`); }}
          />
        )}
        <ToastList toasts={state.toasts} dispatch={dispatch} />
      </ErrorBoundary>
    </AppContext.Provider>
  );
}
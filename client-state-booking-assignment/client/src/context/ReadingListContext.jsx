import { createContext, useContext, useReducer, useEffect } from 'react';

const ReadingListContext = createContext(null);

const STORAGE_KEY = 'library_reading_list';

function loadInitialItems() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK': {
      const book = action.payload;
      if (!book || book.id == null) return state;
      if (state.some((item) => item.id === book.id)) {
        return state;
      }
      return [...state, book];
    }
    case 'REMOVE_BOOK': {
      const id = action.payload?.id ?? action.payload;
      return state.filter((item) => item.id !== id);
    }
    case 'CLEAR_LIST': {
      return [];
    }
    case 'SET_LIST': {
      const list = Array.isArray(action.payload) ? action.payload : [];
      const seen = new Set();
      return list.filter((item) => {
        if (!item || item.id == null || seen.has(item.id)) return false;
        seen.add(item.id);
        return true;
      });
    }
    default:
      return state;
  }
}

export function ReadingListProvider({ children }) {
  const [items, dispatch] = useReducer(readingListReducer, [], loadInitialItems);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  const addBook = (book) => dispatch({ type: 'ADD_BOOK', payload: book });
  const removeBook = (bookId) => dispatch({ type: 'REMOVE_BOOK', payload: bookId });
  const clearList = () => dispatch({ type: 'CLEAR_LIST' });

  // Stretch: merge guest localStorage reading list into authenticated account on login
  const syncGuestListOnLogin = async (token, apiUrl) => {
    const baseUrl = apiUrl || import.meta.env.VITE_API_URL || 'http://localhost:3000';
    if (!token) return;

    try {
      const headers = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      };

      // Push current guest books to account if backend supports /reading-list
      if (items.length > 0) {
        await fetch(`${baseUrl}/reading-list/merge`, {
          method: 'POST',
          headers,
          body: JSON.stringify({ bookIds: items.map((b) => b.id), items }),
        }).catch(async () => {
          // Fallback to adding individually if /merge endpoint is not implemented
          await Promise.all(
            items.map((book) =>
              fetch(`${baseUrl}/reading-list`, {
                method: 'POST',
                headers,
                body: JSON.stringify({ bookId: book.id }),
              })
            )
          );
        });
      }

      // Fetch merged server list and update context + localStorage
      const res = await fetch(`${baseUrl}/reading-list`, { headers });
      if (res.ok) {
        const data = await res.json();
        const serverBooks = Array.isArray(data) ? data : data.items || data.books || [];
        const mergedMap = new Map();
        [...items, ...serverBooks].forEach((b) => {
          const bookObj = b.book ? b.book : b;
          if (bookObj && bookObj.id != null) {
            mergedMap.set(bookObj.id, bookObj);
          }
        });
        dispatch({ type: 'SET_LIST', payload: Array.from(mergedMap.values()) });
      }
    } catch {
      // Retain local list gracefully if server sync endpoint is unavailable
    }
  };

  return (
    <ReadingListContext.Provider
      value={{
        items,
        count: items.length,
        dispatch,
        addBook,
        removeBook,
        clearList,
        syncGuestListOnLogin,
      }}
    >
      {children}
    </ReadingListContext.Provider>
  );
}

export function useReadingList() {
  const context = useContext(ReadingListContext);
  if (!context) {
    throw new Error('useReadingList must be used within a ReadingListProvider');
  }
  return context;
}

export default ReadingListContext;

import { createContext, useContext, useEffect, useReducer, useState } from 'react';
import { getUserId } from '../lib/auth';

const GUEST_KEY = 'readingList:guest';
const keyFor = (userId) => (userId ? `readingList:user:${userId}` : GUEST_KEY);

function load(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK':
      if (state.some((b) => b.id === action.payload.id)) return state;
      return [...state, action.payload];
    case 'REMOVE_BOOK':
      return state.filter((b) => b.id !== action.payload);
    case 'CLEAR_LIST':
      return [];
    case 'SET_LIST': // used when the signed-in user changes
      return action.payload;
    default:
      return state;
  }
}

const ReadingListContext = createContext(null);

export function ReadingListProvider({ children }) {
  const [userId, setUserId] = useState(getUserId);
  const [books, dispatch] = useReducer(readingListReducer, userId, (id) => load(keyFor(id)));

  // Persist on every change
  useEffect(() => {
    localStorage.setItem(keyFor(userId), JSON.stringify(books));
  }, [books, userId]);

  // Stretch: on login, merge the guest list into the account's list
  useEffect(() => {
    function onAuthChange() {
      const newId = getUserId();
      if (newId === userId) return;

      if (newId && !userId) {
        const merged = [...load(keyFor(newId))];
        books.forEach((b) => {
          if (!merged.some((m) => m.id === b.id)) merged.push(b);
        });
        localStorage.removeItem(GUEST_KEY);
        dispatch({ type: 'SET_LIST', payload: merged });
      } else {
        dispatch({ type: 'SET_LIST', payload: load(keyFor(newId)) });
      }
      setUserId(newId);
    }
    window.addEventListener('auth-changed', onAuthChange);
    return () => window.removeEventListener('auth-changed', onAuthChange);
  }, [userId, books]);

  const value = {
    books,
    count: books.length,
    addBook: (book) => dispatch({ type: 'ADD_BOOK', payload: book }),
    removeBook: (id) => dispatch({ type: 'REMOVE_BOOK', payload: id }),
    clearList: () => dispatch({ type: 'CLEAR_LIST' }),
  };

  return <ReadingListContext.Provider value={value}>{children}</ReadingListContext.Provider>;
}

export function useReadingList() {
  const ctx = useContext(ReadingListContext);
  if (!ctx) throw new Error('useReadingList must be used inside <ReadingListProvider>');
  return ctx;
}
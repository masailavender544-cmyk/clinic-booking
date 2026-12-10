import { useReadingList } from '../context/ReadingListContext';

export default function AddToReadingListButton({ book }) {
  const { books, addBook, removeBook } = useReadingList();
  const inList = books.some((b) => b.id === book.id);

  function handleClick(e) {
    // stops the click from opening the book if the card is a link
    e.preventDefault();
    e.stopPropagation();
    if (inList) {
      removeBook(book.id);
    } else {
      addBook({ id: book.id, title: book.title, author: book.author });
    }
  }

  return (
    <button type="button" onClick={handleClick}>
      {inList ? 'Remove from reading list' : 'Add to reading list'}
    </button>
  );
}
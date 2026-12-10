import { Link } from 'react-router-dom';
import AddToReadingListButton from './AddToReadingListButton';

function BookCard({ book }) {
  const genreName = book.genre?.name;

  return (
    <Link to={`/books/${book.id}`} className="book-card">
      <div className="book-cover" aria-hidden="true">
        <span>{book.title?.charAt(0)}</span>
      </div>
      <div className="book-info">
        <h3 className="book-title">{book.title}</h3>
        <p className="book-author">{book.author}</p>
        {genreName && <p className="book-genre">{genreName}</p>}
        <AddToReadingListButton book={book} />
      </div>
    </Link>
  );
}

export default BookCard;
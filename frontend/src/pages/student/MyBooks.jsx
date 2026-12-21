import PendingRows from '../../components/PendingRows';
import EmptyArt from '../../components/EmptyArt';
import { BookOpen as PortalIcon } from 'lucide-react';
import { scheduleLoad } from '../../utils/scheduleLoad';
import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import Navbar from '../../components/Navbar';
import API from '../../api/axios';
import toast from 'react-hot-toast';

const MyBooks = () => {
  const [books, setBooks] = useState([]);
  const [allBooks, setAllBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('my');
  const [search, setSearch] = useState('');

  async function fetchMyBooks() {
    try {
      const res = await API.get('/books/my-books');
      setBooks(res.data.data || []);
    } catch {
      toast.error('Failed to fetch');
    } finally {
      setLoading(false);
    }
  }

  async function fetchAllBooks() {
    try {
      const res = await API.get('/books');
      setAllBooks(res.data.data || []);
    } catch {
        console.warn('Unable to load data in MyBooks');
      }
  }

  useEffect(() => {
    return scheduleLoad(fetchMyBooks, fetchAllBooks);
  }, []);

  const filtered = allBooks.filter(b =>
    b.title?.toLowerCase().includes(search.toLowerCase()) ||
    b.author?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Layout>
      <Navbar title="Library" subtitle="Browse and manage your books" />

      <div className="card mb-4 p-2">
        <div className="flex gap-2">
          <button onClick={() => setActiveTab('my')}
            className={`flex-1 px-4 py-2 rounded-lg font-medium ${activeTab === 'my' ? 'record-selected' : 'text-gray-600'}`}>
            My Books ({books.length})
          </button>
          <button onClick={() => setActiveTab('browse')}
            className={`flex-1 px-4 py-2 rounded-lg font-medium ${activeTab === 'browse' ? 'record-selected' : 'text-gray-600'}`}>
            Browse Catalog
          </button>
        </div>
      </div>

      {activeTab === 'my' && (
        loading ? <PendingRows/> :
        books.length === 0 ? (
          <div className="card text-center py-16">
            <EmptyArt><PortalIcon size={18}/></EmptyArt>
            <p className="text-gray-500">No books issued to you</p>
          </div>
        ) : (
          <div className="space-y-3">
            {books.map((book, i) => (
              <div key={i} className="card flex items-center justify-between hover:shadow-md transition-shadow">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <PortalIcon size={18}/>
                  </div>
                  <div>
                    <h3 className="font-bold">{book.title}</h3>
                    <p className="text-sm text-gray-600">{book.author}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      Issued: {new Date(book.issuedDate).toLocaleDateString()} •
                      Due: {new Date(book.dueDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`text-xs px-2 py-1 rounded-full capitalize font-medium ${
                    book.status === 'returned' ? 'bg-green-100 text-green-700' :
                    new Date() > new Date(book.dueDate) ? 'bg-red-100 text-red-700' :
                    'bg-blue-100 text-blue-700'
                  }`}>
                    {book.status === 'returned' ? 'Returned' : new Date() > new Date(book.dueDate) ? 'Overdue' : 'Issued'}
                  </span>
                  {book.fine > 0 && (
                    <p className="text-red-600 font-bold mt-1">Fine: ₹{book.fine}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {activeTab === 'browse' && (
        <>
          <div className="card mb-4">
            <input type="text" aria-label="Search books" placeholder="Search by title or author"
              value={search} onChange={(e) => setSearch(e.target.value)}
              className="input-field max-w-md" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {!loading && !filtered.length && <p className="card erp-muted">{search ? "No books match your search." : "The catalogue is empty."}</p>}
            {filtered.map(book => (
              <div key={book._id} className="card hover:shadow-xl transition-shadow">
                <div className="flex items-start gap-3">
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <PortalIcon size={18}/>
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold line-clamp-1">{book.title}</h3>
                    <p className="text-sm text-gray-600">{book.author}</p>
                    <p className="text-xs text-purple-600 mt-1">{book.category}</p>
                  </div>
                </div>
                <div className="mt-3 bg-gray-50 p-2 rounded text-sm flex justify-between">
                  <span>Available:</span>
                  <span className={`font-bold ${book.availableCopies > 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {book.availableCopies}/{book.totalCopies}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </Layout>
  );
};

export default MyBooks;

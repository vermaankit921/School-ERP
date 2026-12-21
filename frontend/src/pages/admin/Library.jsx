import EmptyArt from '../../components/EmptyArt';
import PendingRows from '../../components/PendingRows';
import { decide } from '../../components/decision';
import { BookOpen as UiBookOpen, MapPin as UiMapPin, Plus as UiPlus, Upload as UiUpload } from 'lucide-react';
import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import Navbar from '../../components/Navbar';
import API from '../../api/axios';
import toast from 'react-hot-toast';

const Library = () => {
  const [books, setBooks] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showIssueModal, setShowIssueModal] = useState(false);
  const [selectedBook, setSelectedBook] = useState(null);
  const [issueData, setIssueData] = useState({ studentId: '', dueDate: '' });

  const [formData, setFormData] = useState({
    title: '', author: '', isbn: '', category: '',
    publisher: '', publishedYear: '', totalCopies: 1,
    shelfLocation: '', description: '',
  });

  useEffect(() => {
    fetchBooks();
    fetchStudents();
  }, []);

  async function fetchBooks() {
    try {
      const res = await API.get('/books');
      setBooks(res.data.data || []);
    } catch {
      toast.error('Failed to fetch books');
    } finally {
      setLoading(false);
    }
  }

  async function fetchStudents() {
    try {
      const res = await API.get('/students');
      setStudents(res.data.data || []);
    } catch {
        console.warn('Unable to load data in Library');
      }
  }

  const handleAddBook = async (e) => {
    e.preventDefault();
    try {
      await API.post('/books', formData);
      toast.success('Book added!');
      setShowAddModal(false);
      fetchBooks();
      setFormData({ title: '', author: '', isbn: '', category: '', publisher: '', publishedYear: '', totalCopies: 1, shelfLocation: '', description: '' });
    } catch {
      toast.error('Failed to add book');
    }
  };

  const handleIssue = async (e) => {
    e.preventDefault();
    try {
      await API.post(`/books/${selectedBook._id}/issue`, issueData);
      toast.success('Book issued!');
      setShowIssueModal(false);
      fetchBooks();
      setIssueData({ studentId: '', dueDate: '' });
    } catch {
      toast.error('Failed to issue book');
    }
  };

  const handleReturn = async (bookId, studentId) => {
    if (!await decide('Return this book?', 'Return book')) return;
    try {
      await API.post(`/books/${bookId}/return`, { studentId });
      toast.success('Book returned!');
      fetchBooks();
    } catch {
      toast.error('Failed to return');
    }
  };

  const filtered = books.filter(b =>
    b.title.toLowerCase().includes(search.toLowerCase()) ||
    b.author.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Layout>
      <Navbar title="Library Management" subtitle={`Total: ${books.length} books`} />

      <div className="card mb-4">
        <div className="flex justify-between gap-4 flex-wrap">
          <input
            type="text"
            placeholder="Search books..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field max-w-md"
          />
          <button onClick={() => setShowAddModal(true)} className="btn-primary flex items-center gap-2">
            <UiPlus className="erp-icon" aria-hidden="true"/> Add Book
          </button>
        </div>
      </div>

      {loading ? (
        <PendingRows/>
      ) : filtered.length === 0 ? (
        <div className="card text-center py-16">
          <EmptyArt><UiBookOpen className="erp-icon" aria-hidden="true"/></EmptyArt>
          <p className="text-gray-500">No books found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(book => (
            <div key={book._id} className="card hover:shadow-xl transition-shadow">
              <div className="flex items-start gap-3 mb-3">
                <div className="p-3 bg-blue-50 rounded-lg">
                  <span className="text-3xl"><UiBookOpen className="erp-icon" aria-hidden="true"/></span>
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-gray-800 line-clamp-1">{book.title}</h3>
                  <p className="text-sm text-gray-600">{book.author}</p>
                  <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full mt-1 inline-block">
                    {book.category}
                  </span>
                </div>
              </div>

              <div className="flex justify-between items-center bg-gray-50 p-2 rounded">
                <span className="text-sm text-gray-600">Available:</span>
                <span className={`font-bold ${book.availableCopies > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {book.availableCopies}/{book.totalCopies}
                </span>
              </div>

              {book.shelfLocation && (
                <p className="text-xs text-gray-500 mt-2"><UiMapPin className="erp-icon" aria-hidden="true"/> Shelf: {book.shelfLocation}</p>
              )}

              <button
                onClick={() => { setSelectedBook(book); setShowIssueModal(true); }}
                disabled={book.availableCopies === 0}
                className="w-full btn-primary text-sm mt-3 disabled:opacity-50"
              >
                <UiUpload className="erp-icon" aria-hidden="true"/> Issue Book
              </button>

              {book.issuedTo?.filter(i => i.status === 'issued').length > 0 && (
                <div className="mt-3 pt-3 border-t">
                  <p className="text-xs font-medium text-gray-700 mb-2">Currently Issued:</p>
                  {book.issuedTo.filter(i => i.status === 'issued').map((issue, i) => (
                    <div key={i} className="flex justify-between items-center text-xs py-1">
                      <span className="text-gray-600">Student #{issue.student?.toString().slice(-4)}</span>
                      <button
                        onClick={() => handleReturn(book._id, issue.student)}
                        className="text-blue-600 hover:underline"
                      >
                        Return
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Add Book Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between mb-6">
              <h3 className="text-lg font-semibold"><UiBookOpen className="erp-icon" aria-hidden="true"/> Add New Book</h3>
              <button onClick={() => setShowAddModal(false)} className="text-2xl">×</button>
            </div>
            <form onSubmit={handleAddBook} className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Title *</label>
                <input aria-label="Title" type="text" value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  className="input-field" required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Author *</label>
                <input aria-label="Author" type="text" value={formData.author}
                  onChange={(e) => setFormData({...formData, author: e.target.value})}
                  className="input-field" required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">ISBN</label>
                <input aria-label="ISBN" type="text" value={formData.isbn}
                  onChange={(e) => setFormData({...formData, isbn: e.target.value})}
                  className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Category</label>
                <input aria-label="Category" type="text" value={formData.category}
                  onChange={(e) => setFormData({...formData, category: e.target.value})}
                  className="input-field" placeholder="Fiction, Science, etc." />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Publisher</label>
                <input aria-label="Publisher" type="text" value={formData.publisher}
                  onChange={(e) => setFormData({...formData, publisher: e.target.value})}
                  className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Published Year</label>
                <input aria-label="Published Year" type="number" value={formData.publishedYear}
                  onChange={(e) => setFormData({...formData, publishedYear: e.target.value})}
                  className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Total Copies *</label>
                <input aria-label="Total Copies" type="number" value={formData.totalCopies}
                  onChange={(e) => setFormData({...formData, totalCopies: e.target.value})}
                  className="input-field" min="1" required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Shelf Location</label>
                <input aria-label="Shelf Location" type="text" value={formData.shelfLocation}
                  onChange={(e) => setFormData({...formData, shelfLocation: e.target.value})}
                  className="input-field" placeholder="A-12" />
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea aria-label="Description" value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="input-field" rows={3} />
              </div>
              <div className="col-span-2 flex justify-end gap-2 pt-4 border-t">
                <button type="button" onClick={() => setShowAddModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Add Book</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Issue Modal */}
      {showIssueModal && selectedBook && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <div className="flex justify-between mb-4">
              <h3 className="text-lg font-semibold"><UiUpload className="erp-icon" aria-hidden="true"/> Issue Book</h3>
              <button onClick={() => setShowIssueModal(false)} className="text-2xl">×</button>
            </div>
            <p className="text-sm bg-blue-50 p-2 rounded mb-4">
              <strong>Book:</strong> {selectedBook.title}
            </p>
            <form onSubmit={handleIssue} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Select Student *</label>
                <select aria-label="Select Student" value={issueData.studentId}
                  onChange={(e) => setIssueData({...issueData, studentId: e.target.value})}
                  className="input-field" required>
                  <option value="">Select</option>
                  {students.map(s => <option key={s._id} value={s._id}>{s.user?.name} ({s.enrollmentNumber})</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Due Date *</label>
                <input aria-label="Due Date" type="date" value={issueData.dueDate}
                  onChange={(e) => setIssueData({...issueData, dueDate: e.target.value})}
                  min={new Date().toISOString().split('T')[0]}
                  className="input-field" required />
              </div>
              <div className="flex justify-end gap-2 pt-4 border-t">
                <button type="button" onClick={() => setShowIssueModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary"><UiUpload className="erp-icon" aria-hidden="true"/> Issue Book</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Library;

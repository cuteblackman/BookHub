const API_URL = 'http://localhost:5000/api/books';
const bookList = document.getElementById('bookList');
const addBookBtn = document.getElementById('addBookBtn');
const modal = document.getElementById('bookModal');
const closeBtn = document.querySelector('.close');
const bookForm = document.getElementById('bookForm');
const modalTitle = document.getElementById('modalTitle');
const submitBtn = document.getElementById('submitBtn');
const searchInput = document.getElementById('searchInput');
const emptyState = document.getElementById('emptyState');
const totalBooksSpan = document.getElementById('totalBooks');

let allBooks = [];
let editingBookId = null;

// Toast notification system
function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
    ${message}
  `;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('exit');
    setTimeout(() => toast.remove(), 400);
  }, 3000);
}

// Fetch and display all books
async function fetchBooks() {
  try {
    const response = await fetch(API_URL);
    const books = await response.json();
    allBooks = books;
    displayBooks(books);
    updateStats(books);
  } catch (error) {
    console.error('Error fetching books:', error);
    showToast('Failed to load books', 'error');
  }
}

// Update stats with animation
function updateStats(books) {
  const currentCount = parseInt(totalBooksSpan.textContent);
  const newCount = books.length;
  
  if (currentCount !== newCount) {
    totalBooksSpan.textContent = newCount;
    totalBooksSpan.style.animation = 'none';
    setTimeout(() => {
      totalBooksSpan.style.animation = 'bounce 0.6s ease';
    }, 10);
  }
}

// Display books in the UI with card layout
function displayBooks(books) {
  bookList.innerHTML = '';

  if (books.length === 0) {
    emptyState.classList.remove('hidden');
    return;
  } else {
    emptyState.classList.add('hidden');
  }

  books.forEach((book, index) => {
    const bookItem = document.createElement('div');
    bookItem.className = 'book-item';

    // Generate a color gradient for each book
    const gradients = [
      'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
      'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
      'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
      'linear-gradient(135deg, #30cfd0 0%, #330867 100%)',
    ];

    const gradientIndex = Math.abs(book._id.charCodeAt(0)) % gradients.length;
    const gradient = gradients[gradientIndex];

    bookItem.innerHTML = `
      <div class="book-cover" style="background: ${gradient};">
        <i class="fas fa-book"></i>
      </div>
      <div class="book-content">
        <h3>${escapeHtml(book.title)}</h3>
        <div class="book-meta">
          <div class="book-meta-item">
            <i class="fas fa-pen-fancy"></i>
            <span>${escapeHtml(book.author)}</span>
          </div>
          <div class="book-meta-item">
            <i class="fas fa-tag"></i>
            <span>${escapeHtml(book.genre)}</span>
          </div>
          <div class="book-meta-item">
            <i class="fas fa-calendar"></i>
            <span>${book.year}</span>
          </div>
        </div>
        ${
          book.description
            ? `<p class="book-description">${escapeHtml(book.description)}</p>`
            : '<p class="book-description"><em>No description provided</em></p>'
        }
        <div class="book-actions">
          <button class="edit-btn" onclick="editBook('${book._id}')">
            <i class="fas fa-edit"></i> Edit
          </button>
          <button class="delete-btn" onclick="deleteBook('${book._id}')">
            <i class="fas fa-trash"></i> Delete
          </button>
        </div>
      </div>
    `;
    bookList.appendChild(bookItem);
  });
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  };
  return text.replace(/[&<>"']/g, (m) => map[m]);
}

// Search functionality with animation
searchInput.addEventListener('input', (e) => {
  const searchTerm = e.target.value.toLowerCase();

  const filteredBooks = allBooks.filter((book) => {
    return (
      book.title.toLowerCase().includes(searchTerm) ||
      book.author.toLowerCase().includes(searchTerm) ||
      book.genre.toLowerCase().includes(searchTerm) ||
      (book.description && book.description.toLowerCase().includes(searchTerm))
    );
  });

  displayBooks(filteredBooks);
});

// Open modal for adding a new book
addBookBtn.addEventListener('click', () => {
  editingBookId = null;
  modalTitle.textContent = 'Add Book';
  submitBtn.innerHTML = '<i class="fas fa-save"></i> Add Book';
  bookForm.reset();
  modal.classList.add('show');
  modal.style.display = 'flex';
});

// Close modal
closeBtn.addEventListener('click', () => {
  modal.classList.remove('show');
  modal.style.display = 'none';
});

// Close modal when clicking outside
window.addEventListener('click', (event) => {
  if (event.target === modal) {
    modal.classList.remove('show');
    modal.style.display = 'none';
  }
});

// Handle form submission
bookForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const bookData = {
    title: document.getElementById('title').value.trim(),
    author: document.getElementById('author').value.trim(),
    genre: document.getElementById('genre').value.trim(),
    year: parseInt(document.getElementById('year').value),
    description: document.getElementById('description').value.trim(),
  };

  // Validation
  if (!bookData.title || !bookData.author || !bookData.genre || !bookData.year) {
    showToast('⚠️ Please fill in all required fields', 'error');
    return;
  }

  try {
    // Add loading state to button
    submitBtn.disabled = true;
    submitBtn.style.opacity = '0.7';
    submitBtn.innerHTML = '<i class="fas fa-spinner" style="animation: spin 1s linear infinite;"></i> Saving...';

    let response;
    if (editingBookId) {
      response = await fetch(`${API_URL}/${editingBookId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bookData),
      });
    } else {
      response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bookData),
      });
    }

    if (response.ok) {
      const actionText = editingBookId ? 'updated' : 'added';
      showToast(`✨ Book ${actionText} successfully!`, 'success');
      modal.classList.remove('show');
      modal.style.display = 'none';
      fetchBooks();
      searchInput.value = '';
    } else {
      showToast('❌ Error saving book. Please try again!', 'error');
    }
  } catch (error) {
    console.error('Error saving book:', error);
    showToast('❌ Error saving book', 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.style.opacity = '1';
    submitBtn.innerHTML = editingBookId 
      ? '<i class="fas fa-save"></i> Update Book'
      : '<i class="fas fa-save"></i> Add Book';
  }
});

// Edit book
async function editBook(id) {
  try {
    const response = await fetch(`${API_URL}/${id}`);
    const book = await response.json();
    document.getElementById('title').value = book.title;
    document.getElementById('author').value = book.author;
    document.getElementById('genre').value = book.genre;
    document.getElementById('year').value = book.year;
    document.getElementById('description').value = book.description || '';
    editingBookId = id;
    modalTitle.textContent = 'Edit Book';
    submitBtn.innerHTML = '<i class="fas fa-save"></i> Update Book';
    modal.classList.add('show');
    modal.style.display = 'flex';
  } catch (error) {
    console.error('Error fetching book:', error);
    showToast('❌ Error loading book details', 'error');
  }
}

// Delete book
async function deleteBook(id) {
  if (confirm('🗑️ Are you sure you want to delete this book? This action cannot be undone.')) {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        showToast('✓ Book deleted successfully', 'success');
        fetchBooks();
        searchInput.value = '';
      } else {
        showToast('❌ Error deleting book', 'error');
      }
    } catch (error) {
      console.error('Error deleting book:', error);
      showToast('❌ Error deleting book', 'error');
    }
  }
}

// Load books on page load
window.addEventListener('load', () => {
  fetchBooks();
  
  // Add scroll animation for page load
  document.body.style.animation = 'fadeIn 0.6s ease';
});

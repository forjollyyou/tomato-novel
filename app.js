const App = (function() {
    let currentUser = null;
    let novelsIndex = [];
    let dramasIndex = [];
    let userShelf = null;

    async function loadNovelsIndex() {
        const response = await fetch('novels_index.json');
        const data = await response.json();
        novelsIndex = data.novels;
        return novelsIndex;
    }

    async function loadDramasIndex() {
        const response = await fetch('dramas_index.json');
        const data = await response.json();
        dramasIndex = data.dramas;
        return dramasIndex;
    }

    async function loadUsers() {
        const usersData = localStorage.getItem('users');
        if (usersData) {
            return JSON.parse(usersData);
        }
        
        try {
            const response = await fetch('users.txt');
            const text = await response.text();
            const lines = text.split('\n').filter(line => line.trim());
            const users = lines.map(line => {
                const [userId, userName, password] = line.split('|');
                return { userId, userName, password };
            });
            localStorage.setItem('users', JSON.stringify(users));
            return users;
        } catch {
            return [];
        }
    }

    async function saveUsers(users) {
        localStorage.setItem('users', JSON.stringify(users));
    }

    async function loadUserShelf(userId) {
        const cached = localStorage.getItem(`userShelf_${userId}`);
        if (cached) {
            userShelf = JSON.parse(cached);
            return userShelf;
        }
        
        try {
            const response = await fetch(`users_data/${userId}/bookshelf.json`);
            userShelf = await response.json();
            localStorage.setItem(`userShelf_${userId}`, JSON.stringify(userShelf));
            return userShelf;
        } catch {
            userShelf = {
                userId,
                userName: '',
                collectedBooks: [],
                readingProgress: {},
                readingHistory: []
            };
            return userShelf;
        }
    }

    async function register(phone, userName, password) {
        const users = await loadUsers();
        
        const existingUser = users.find(u => u.userId === phone);
        if (existingUser) {
            return { success: false, message: '该手机号已被注册' };
        }
        
        const newUser = { userId: phone, userName, password };
        
        users.push(newUser);
        await saveUsers(users);
        
        currentUser = newUser;
        userShelf = {
            userId: phone,
            userName,
            collectedBooks: [],
            readingProgress: {},
            readingHistory: []
        };
        localStorage.setItem('currentUser', JSON.stringify(newUser));
        localStorage.setItem(`userShelf_${phone}`, JSON.stringify(userShelf));
        return { success: true, userId: phone };
    }

    async function login(userId, password) {
        const users = await loadUsers();
        const user = users.find(u => u.userId === userId && u.password === password);
        if (user) {
            currentUser = user;
            await loadUserShelf(userId);
            localStorage.setItem('currentUser', JSON.stringify(user));
            return true;
        }
        return false;
    }

    function logout() {
        currentUser = null;
        userShelf = null;
        localStorage.removeItem('currentUser');
    }

    async function updateUserProfile(userName, newPassword) {
        if (!currentUser) {
            return { success: false, message: '用户未登录' };
        }
        
        const users = await loadUsers();
        const userIndex = users.findIndex(u => u.userId === currentUser.userId);
        if (userIndex > -1) {
            users[userIndex].userName = userName;
            if (newPassword) {
                users[userIndex].password = newPassword;
            }
            await saveUsers(users);
        }
        
        currentUser.userName = userName;
        if (newPassword) {
            currentUser.password = newPassword;
        }
        
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        
        if (userShelf) {
            userShelf.userName = userName;
            await saveUserShelf();
        }
        
        return { success: true };
    }

    function getCurrentUser() {
        return currentUser;
    }

    function getBooksIndex() {
        return [...novelsIndex, ...dramasIndex];
    }

    function getNovelsIndex() {
        return novelsIndex;
    }

    function getDramasIndex() {
        return dramasIndex;
    }

    function getUserShelf() {
        return userShelf;
    }

    function getBookById(bookId) {
        const normalBook = novelsIndex.find(book => book.id === bookId) || dramasIndex.find(book => book.id === bookId);
        if (normalBook) return normalBook;
        return getImportedBook(bookId);
    }

    function getImportedBook(bookId) {
        if (!currentUser) return null;
        const key = `importedBooks_${currentUser.userId}`;
        const importedBooks = JSON.parse(localStorage.getItem(key) || '[]');
        return importedBooks.find(book => book.id === bookId) || null;
    }

    function getRecommendedNovels(count = 12) {
        return [...novelsIndex].sort((a, b) => b.hot - a.hot).slice(0, count);
    }

    function getRecommendedDramas(count = 6) {
        return [...dramasIndex].sort((a, b) => b.hot - a.hot).slice(0, count);
    }

    function searchBooks(keyword) {
        if (!keyword.trim()) return [];
        const allBooks = [...novelsIndex, ...dramasIndex];
        return allBooks.filter(book =>
            book.title.includes(keyword) ||
            book.author.includes(keyword) ||
            book.category.includes(keyword)
        );
    }

    function searchNovels(keyword) {
        if (!keyword.trim()) return [];
        return novelsIndex.filter(book =>
            book.title.includes(keyword) ||
            book.author.includes(keyword) ||
            book.category.includes(keyword)
        );
    }

    function searchDramas(keyword) {
        if (!keyword.trim()) return [];
        return dramasIndex.filter(book =>
            book.title.includes(keyword) ||
            book.author.includes(keyword) ||
            book.category.includes(keyword)
        );
    }

    function isBookCollected(bookId) {
        if (!userShelf) return false;
        return userShelf.collectedBooks.includes(bookId);
    }

    async function toggleCollect(bookId) {
        if (!userShelf || !currentUser) return false;
        
        const index = userShelf.collectedBooks.indexOf(bookId);
        if (index > -1) {
            userShelf.collectedBooks.splice(index, 1);
        } else {
            userShelf.collectedBooks.push(bookId);
        }
        
        await saveUserShelf();
        return userShelf.collectedBooks.includes(bookId);
    }

    async function saveUserShelf() {
        if (!userShelf || !currentUser) return;
        localStorage.setItem(`userShelf_${currentUser.userId}`, JSON.stringify(userShelf));
    }

    function getReadingProgress(bookId) {
        if (!userShelf) return null;
        return userShelf.readingProgress[bookId] || null;
    }

    async function updateReadingProgress(bookId, chapterIndex) {
        if (!userShelf || !currentUser) return;
        
        if (!userShelf.readingProgress[bookId]) {
            userShelf.readingProgress[bookId] = {};
        }
        userShelf.readingProgress[bookId].currentChapter = chapterIndex;
        userShelf.readingProgress[bookId].lastReadTime = new Date().toISOString().replace('T', ' ').slice(0, 19);
        
        if (!userShelf.readingHistory.includes(bookId)) {
            userShelf.readingHistory.unshift(bookId);
            if (userShelf.readingHistory.length > 20) {
                userShelf.readingHistory.pop();
            }
        } else {
            const idx = userShelf.readingHistory.indexOf(bookId);
            if (idx > -1) {
                userShelf.readingHistory.splice(idx, 1);
            }
            userShelf.readingHistory.unshift(bookId);
        }
        
        await saveUserShelf();
    }

    async function init() {
        await Promise.all([loadNovelsIndex(), loadDramasIndex()]);
        
        const savedUser = localStorage.getItem('currentUser');
        if (savedUser) {
            currentUser = JSON.parse(savedUser);
            await loadUserShelf(currentUser.userId);
        }
    }

    return {
        init,
        login,
        register,
        logout,
        getCurrentUser,
        getBooksIndex,
        getNovelsIndex,
        getDramasIndex,
        getUserShelf,
        getBookById,
        getRecommendedNovels,
        getRecommendedDramas,
        searchBooks,
        searchNovels,
        searchDramas,
        isBookCollected,
        toggleCollect,
        getReadingProgress,
        updateReadingProgress,
        updateUserProfile
    };
})();

if (typeof module !== 'undefined' && module.exports) {
    module.exports = App;
}
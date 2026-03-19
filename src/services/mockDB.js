// src/services/mockDB.js
const DB_KEY = 'editorsChoiceDB';
const DB_VERSION = 1;

export const initDB = () => {
    const currentVersion = localStorage.getItem('dbVersion');
    const existingDB = localStorage.getItem(DB_KEY);

    if (!existingDB || currentVersion !== String(DB_VERSION)) {
        const initialDB = {
            users: [
                {
                    id: 1,
                    name: "Editor's Choice",
                    email: 'admin@editor.com',
                    password: 'admin',
                    role: 'ADMIN',
                    avatar: 'https://i.pravatar.cc/150?u=admin',
                    city: 'Mumbai',
                    verified: true
                },
                {
                    id: 2,
                    name: 'Creator One',
                    email: 'creator@editor.com',
                    password: 'password',
                    role: 'CREATOR',
                    avatar: 'https://i.pravatar.cc/150?u=creator1',
                    city: 'Bangalore',
                    verified: true
                },
                {
                    id: 3,
                    name: 'Client Business',
                    email: 'client@editor.com',
                    password: 'client',
                    role: 'CLIENT',
                    avatar: 'https://i.pravatar.cc/150?u=client1',
                    city: 'Delhi',
                    verified: true
                }
            ],
            creators: [], // extended profile data
            portfolios: [],
            hireRequests: [],
            gigs: [
                { id: 1, title: 'Need Sr. Video Editor for Tech Startup', client: 'TechFlow', budget: '₹50,000 - ₹1,00,000', type: 'Contract', duration: '2 Weeks', remote: true, tags: ['Premiere Pro', 'After Effects'], createdAt: new Date().toISOString() },
                { id: 2, title: 'Colorist for Indie Feature Film', client: 'Nova Pictures', budget: '₹2,00,000', type: 'Fixed', duration: '1 Month', remote: false, tags: ['Davinci Resolve', 'Cinematic'], createdAt: new Date().toISOString() },
                { id: 3, title: 'Ongoing YouTube Vlog Editor', client: 'Sarah Jenkins', budget: '₹1,500/hr', type: 'Hourly', duration: 'Ongoing', remote: true, tags: ['Vlogs', 'Fast-paced'], createdAt: new Date().toISOString() }
            ],
            applications: [],
            messages: [],
            contactMessages: [], // Support queries
            notifications: [],
            follows: [],
            saves: []
        };
        localStorage.setItem(DB_KEY, JSON.stringify(initialDB));
        localStorage.setItem('dbVersion', DB_VERSION);
    }
};

export const getDB = () => {
    return JSON.parse(localStorage.getItem(DB_KEY)) || {};
};

export const saveDB = (data) => {
    localStorage.setItem(DB_KEY, JSON.stringify(data));
};

export const getCollection = (collectionName) => {
    const db = getDB();
    return db[collectionName] || [];
};

export const saveCollection = (collectionName, data) => {
    const db = getDB();
    db[collectionName] = data;
    saveDB(db);
};

export const generateId = (collection) => {
    return collection.length > 0 ? Math.max(...collection.map(c => c.id)) + 1 : 1;
};

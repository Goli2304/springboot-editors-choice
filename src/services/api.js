import axios from 'axios';

const API_URL = 'http://localhost:5000';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

const SPRING_BOOT_URL = 'http://localhost:8080/api';

const apiSpringBoot = axios.create({
    baseURL: SPRING_BOOT_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

apiSpringBoot.interceptors.request.use((config) => {
    const token = sessionStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Helper to notify other tabs/components of data changes
const triggerSync = () => {
    localStorage.setItem('admin_sync_timestamp', Date.now().toString());
};

// --- USERS ---
export const getUsers = () => apiSpringBoot.get('/users');
export const getUserById = (id) => apiSpringBoot.get(`/users/${id}`);
export const getUserByEmail = async (email) => {
    // Basic array filter since backend currently returns all users for GET /users
    const { data } = await apiSpringBoot.get(`/users`);
    return { data: data.filter(u => u.email === email) };
};
export const getUserByEmailOrUsername = async (identifier) => {
    const { data } = await apiSpringBoot.get(`/users`);
    return { data: data.filter(u => u.email === identifier || u.username === identifier) };
};
export const createUser = (data) => api.post('/users', data); // Deprecated by Spring Boot Auth
export const updateUser = (id, data) => apiSpringBoot.patch(`/users/${id}`, data);

export const deleteUser = async (id) => {
    // Cascading delete simulation for json-server

    // 1. Delete all posts by this user
    const { data: posts } = await getPostsByUserId(id);
    for (const post of posts) {
        await deletePost(post.id); // This will also delete likes for the post
    }

    // 2. Delete all likes by this user
    const { data: userLikes } = await api.get(`/likes?userId=${id}`);
    for (const like of userLikes) {
        await api.delete(`/likes/${like.id}`);
    }

    // 3. Delete all followers/following records involving this user
    const { data: followsAsFollower } = await api.get(`/followers?followerId=${id}`);
    for (const f of followsAsFollower) {
        await api.delete(`/followers/${f.id}`);
    }
    const { data: followsAsFollowing } = await api.get(`/followers?followingId=${id}`);
    for (const f of followsAsFollowing) {
        await api.delete(`/followers/${f.id}`);
    }

    // 4. Delete user's portfolios
    const { data: portfolios } = await api.get(`/portfolios?userId=${id}`);
    for (const p of portfolios) {
        await deletePortfolio(p.id);
    }

    // 5. Finally, delete the user from Spring Boot
    const response = await apiSpringBoot.delete(`/users/${id}`);
    triggerSync();
    return response;
};

// --- POSTS ---
export const getPosts = () => api.get('/posts?_sort=createdAt&_order=desc');
export const getPostsByUserId = (userId) => api.get(`/posts?userId=${userId}&_sort=createdAt&_order=desc`);
export const createPost = (data) => api.post('/posts', { ...data, createdAt: new Date().toISOString() });
export const updatePost = (id, data) => api.patch(`/posts/${id}`, data);
export const deletePost = async (id) => {
    // Delete all likes associated with this post first
    const { data: likes } = await api.get(`/likes?postId=${id}`);
    for (const like of likes) {
        await api.delete(`/likes/${like.id}`);
    }
    const response = await api.delete(`/posts/${id}`);
    triggerSync();
    return response;
};

// --- COMMENTS ---
export const getCommentsByPost = (postId) => api.get(`/comments?postId=${postId}&_sort=createdAt&_order=desc`);
export const getAllComments = () => api.get('/comments?_sort=createdAt&_order=desc');
export const createComment = (data) => api.post('/comments', { ...data, createdAt: new Date().toISOString() });
export const deleteComment = async (id) => {
    const response = await api.delete(`/comments/${id}`);
    triggerSync(); // Signal other components to refresh
    return response;
};

// --- FOLLOWERS ---
export const getFollowers = (userId) => api.get(`/followers?followingId=${userId}`);
export const getFollowing = (userId) => api.get(`/followers?followerId=${userId}`);
export const followUser = (followerId, followingId) => api.post('/followers', { followerId, followingId });
export const unfollowUser = async (followerId, followingId) => {
    const { data } = await api.get(`/followers?followerId=${followerId}&followingId=${followingId}`);
    if (data.length > 0) {
        return api.delete(`/followers/${data[0].id}`);
    }
};

// --- LIKES ---
export const getPostLikes = (postId) => api.get(`/likes?postId=${postId}`);
export const checkUserLikedPost = (postId, userId) => api.get(`/likes?postId=${postId}&userId=${userId}`);
export const likePost = (postId, userId) => api.post('/likes', { postId, userId });
export const unlikePost = async (postId, userId) => {
    const { data } = await api.get(`/likes?postId=${postId}&userId=${userId}`);
    if (data.length > 0) {
        return api.delete(`/likes/${data[0].id}`);
    }
};

// --- PORTFOLIOS ---
export const getPortfolios = () => api.get('/portfolios');
export const getPortfolioById = (id) => api.get(`/portfolios/${id}`);
export const getPortfolioByUserId = (userId) => api.get(`/portfolios?userId=${userId}`);
export const getTrendingPortfolios = () => api.get('/portfolios?_sort=stats.views&_order=desc&_limit=10');
export const getNewestPortfolios = () => api.get('/portfolios?_sort=createdAt&_order=desc&_limit=10');
export const updatePortfolio = (id, data) => api.patch(`/portfolios/${id}`, { ...data, updatedAt: new Date().toISOString() });
export const createPortfolio = (data) => api.post('/portfolios', { ...data, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
export const deletePortfolio = async (id) => {
    const response = await api.delete(`/portfolios/${id}`);
    triggerSync();
    return response;
};

// --- REFLECTIONS ---
export const getReflections = () => api.get('/reflections?_sort=createdAt&_order=desc');
export const getReflectionsByUser = (userId) => api.get(`/reflections?userId=${userId}&_sort=createdAt&_order=desc`);
export const getReflectionsByPortfolio = (portfolioId) => api.get(`/reflections?portfolioId=${portfolioId}&_sort=createdAt&_order=desc`);
export const createReflection = (data) => api.post('/reflections', { ...data, createdAt: new Date().toISOString(), isVisible: true, flagged: false });
export const updateReflection = (id, data) => api.patch(`/reflections/${id}`, data);
export const deleteReflection = async (id) => {
    const response = await api.delete(`/reflections/${id}`);
    triggerSync();
    return response;
};

// --- MESSAGES & CHAT ---
export const getConversations = (userId) => api.get(`/conversations?participantIds_like=${userId}&_sort=lastTimestamp&_order=desc`);
export const getMessages = (conversationId) => api.get(`/messages?conversationId=${conversationId}&_sort=timestamp&_order=asc`);
export const sendMessage = (data) => api.post('/messages', { ...data, timestamp: new Date().toISOString(), read: false });
export const updateMessage = (id, data) => api.patch(`/messages/${id}`, data);
export const deleteMessage = (id) => api.delete(`/messages/${id}`);
export const createConversation = (data) => api.post('/conversations', { ...data, lastTimestamp: new Date().toISOString() });
export const updateConversation = (id, data) => api.patch(`/conversations/${id}`, { ...data, lastTimestamp: new Date().toISOString() });

// --- CONTACT US MESSAGES ---
export const getContactMessages = () => api.get('/contactMessages?_sort=createdAt&_order=desc');
export const createContactMessage = (data) => api.post('/contactMessages', { ...data, createdAt: new Date().toISOString(), status: 'pending' });
export const updateContactMessage = (id, data) => api.patch(`/contactMessages/${id}`, data);

// --- GIGS & HIRING ---
export const getGigs = () => api.get('/gigs?_sort=createdAt&_order=desc');
export const createGig = (data) => api.post('/gigs', { ...data, createdAt: new Date().toISOString() });
export const updateGig = (id, data) => api.patch(`/gigs/${id}`, data);
export const deleteGig = async (id) => {
    const response = await api.delete(`/gigs/${id}`);
    triggerSync();
    return response;
};
export const createHireRequest = (data) => api.post('/hireRequests', { ...data, createdAt: new Date().toISOString() });
export const getGigApplications = () => api.get('/gigApplications');
export const createGigApplication = (data) => api.post('/gigApplications', { ...data, createdAt: new Date().toISOString(), status: 'pending' });
export const deleteGigApplication = (id) => api.delete(`/gigApplications/${id}`);
export const updateGigApplication = (id, data) => api.patch(`/gigApplications/${id}`, data);

// --- NOTIFICATIONS ---
export const getNotifications = (userId) => api.get(`/notifications?userId=${userId}&_sort=createdAt&_order=desc`);
export const createNotification = (data) => api.post('/notifications', { ...data, createdAt: new Date().toISOString(), read: false });
export const markNotificationRead = (id) => api.patch(`/notifications/${id}`, { read: true });
export const updateNotification = (id, data) => api.patch(`/notifications/${id}`, data);

// --- MASTERCLASSES & CHALLENGES ---
export const getMasterclasses = () => api.get('/masterclasses');
export const saveMasterclass = (data) => api.post('/masterclasses', data);
export const updateMasterclass = (id, data) => api.patch(`/masterclasses/${id}`, data);
export const deleteMasterclass = (id) => api.delete(`/masterclasses/${id}`);

export const getChallenges = () => api.get('/challenges');
export const saveChallenge = (data) => api.post('/challenges', data);
export const updateChallenge = (id, data) => api.patch(`/challenges/${id}`, data);
export const deleteChallenge = (id) => api.delete(`/challenges/${id}`);

// --- CHALLENGE PARTICIPATIONS ---
export const getChallengeParticipations = () => api.get('/challengeParticipations');
export const getParticipationsByUserId = (userId) => api.get(`/challengeParticipations?userId=${userId}`);
export const getParticipationsByChallenge = (challengeId) => api.get(`/challengeParticipations?challengeId=${challengeId}`);
export const createParticipation = (data) => api.post('/challengeParticipations', { ...data, joinedAt: new Date().toISOString() });
export const updateParticipation = (id, data) => api.patch(`/challengeParticipations/${id}`, data);

// --- ACTIVITY LOGS ---
export const getActivityLogs = () => api.get('/activityLogs?_sort=timestamp&_order=desc');
export const logActivity = (userId, action, target) => api.post('/activityLogs', { userId, action, target, timestamp: new Date().toISOString() });

// --- SETTINGS ---
export const getSettings = () => api.get('/settings');
export const updateSettings = (data) => api.patch('/settings', data);

// --- RATINGS ---
export const getRatings = () => api.get('/ratings');
export const getRatingsByCreator = (creatorId) => api.get(`/ratings?creatorId=${creatorId}`);
export const createRating = (data) => api.post('/ratings', { ...data, createdAt: new Date().toISOString() });
export const updateRating = (id, data) => api.patch(`/ratings/${id}`, data);
export const deleteRating = (id) => api.delete(`/ratings/${id}`);

export default api;

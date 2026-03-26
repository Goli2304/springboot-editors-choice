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
    withCredentials: true, // This forces Axios to include the HttpOnly cookie in every request!
    headers: {
        'Content-Type': 'application/json'
    }
});

// Helper to notify other tabs/components of data changes
const triggerSync = () => {
    localStorage.setItem('admin_sync_timestamp', Date.now().toString());
};

// --- AUTH ---
export const forgotPassword = (email) => apiSpringBoot.post('/auth/forgot-password', { email });
export const resetPassword = (data) => apiSpringBoot.post('/auth/reset-password', data);

// --- USERS ---
export const getUsers = () => apiSpringBoot.get('/users');
export const getCurrentUser = () => apiSpringBoot.get('/users/me');
export const getUserById = (id) => apiSpringBoot.get(`/users/${id}`);
export const getUserByEmail = async (email) => {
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
    // Direct deletion from Spring Boot Database
    const response = await apiSpringBoot.delete(`/users/${id}`);
    triggerSync();
    return response;
};

// --- POSTS ---
export const getPosts = () => apiSpringBoot.get('/posts');
export const getPostsByUserId = (userId) => apiSpringBoot.get(`/posts?userId=${userId}`);
export const createPost = (data) => apiSpringBoot.post('/posts', data);
export const updatePost = (id, data) => apiSpringBoot.patch(`/posts/${id}`, data);
export const deletePost = async (id) => {
    // Delete all likes associated with this post first
    const { data: likes } = await apiSpringBoot.get(`/likes?postId=${id}`);
    for (const like of likes) {
        await apiSpringBoot.delete(`/likes/${like.id}`);
    }
    const response = await apiSpringBoot.delete(`/posts/${id}`);
    triggerSync();
    return response;
};

// --- COMMENTS ---
export const getCommentsByPost = (postId) => apiSpringBoot.get(`/comments?postId=${postId}`);
export const getAllComments = () => apiSpringBoot.get('/comments');
export const createComment = (data) => apiSpringBoot.post('/comments', data);
export const deleteComment = async (id) => {
    const response = await apiSpringBoot.delete(`/comments/${id}`);
    triggerSync(); // Signal other components to refresh
    return response;
};

// --- FOLLOWERS ---
export const getFollowers = (userId) => apiSpringBoot.get(`/followers?followingId=${userId}`);
export const getFollowing = (userId) => apiSpringBoot.get(`/followers?followerId=${userId}`);
export const followUser = (followerId, followingId) => apiSpringBoot.post('/followers', { followerId, followingId });
export const unfollowUser = async (followerId, followingId) => {
    const { data } = await apiSpringBoot.get(`/followers?followerId=${followerId}&followingId=${followingId}`);
    if (data.length > 0) {
        return apiSpringBoot.delete(`/followers/${data[0].id}`);
    }
};

// --- LIKES ---
export const getPostLikes = (postId) => apiSpringBoot.get(`/likes?postId=${postId}`);
export const checkUserLikedPost = (postId, userId) => apiSpringBoot.get(`/likes?postId=${postId}&userId=${userId}`);
export const likePost = (postId, userId) => apiSpringBoot.post('/likes', { postId, userId });
export const unlikePost = async (postId, userId) => {
    const { data } = await apiSpringBoot.get(`/likes?postId=${postId}&userId=${userId}`);
    if (data.length > 0) {
        return apiSpringBoot.delete(`/likes/${data[0].id}`);
    }
};

// --- PORTFOLIOS ---
export const getPortfolios = () => apiSpringBoot.get('/portfolios');
export const getPortfolioById = (id) => apiSpringBoot.get(`/portfolios/${id}`);
export const getPortfolioByUserId = (userId) => apiSpringBoot.get(`/portfolios?userId=${userId}`);
export const getTrendingPortfolios = async () => {
    // Basic sorting stub since backend currently returns all for GET /portfolios
    const { data } = await apiSpringBoot.get('/portfolios');
    return { data: data.sort((a, b) => (b.stats?.views || 0) - (a.stats?.views || 0)).slice(0, 10) };
};
export const getNewestPortfolios = async () => {
    const { data } = await apiSpringBoot.get('/portfolios');
    return { data: data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 10) };
};
export const updatePortfolio = (id, data) => apiSpringBoot.patch(`/portfolios/${id}`, data);
export const createPortfolio = (data) => apiSpringBoot.post('/portfolios', data);
export const deletePortfolio = async (id) => {
    const response = await apiSpringBoot.delete(`/portfolios/${id}`);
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
export const getConversations = (userId) => apiSpringBoot.get(`/conversations?participantIds_like=${userId}`);
export const getMessages = (conversationId) => apiSpringBoot.get(`/messages?conversationId=${conversationId}`);
export const sendMessage = (data) => apiSpringBoot.post('/messages', { ...data, timestamp: new Date().toISOString(), read: false });
export const updateMessage = (id, data) => apiSpringBoot.patch(`/messages/${id}`, data);
export const deleteMessage = (id) => apiSpringBoot.delete(`/messages/${id}`);
export const createConversation = (data) => apiSpringBoot.post('/conversations', { ...data, lastTimestamp: new Date().toISOString() });
export const updateConversation = (id, data) => apiSpringBoot.patch(`/conversations/${id}`, data);

// --- CONTACT US MESSAGES ---
export const getContactMessages = () => apiSpringBoot.get('/contactMessages');
export const createContactMessage = (data) => apiSpringBoot.post('/contactMessages', data);
export const updateContactMessage = (id, data) => apiSpringBoot.patch(`/contactMessages/${id}`, data);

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
export const getNotifications = (userId) => apiSpringBoot.get(`/notifications?userId=${userId}`);
export const createNotification = (data) => apiSpringBoot.post('/notifications', { ...data, createdAt: new Date().toISOString(), read: false });
export const markNotificationRead = (id) => apiSpringBoot.patch(`/notifications/${id}`, { read: true });
export const updateNotification = (id, data) => apiSpringBoot.patch(`/notifications/${id}`, data);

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
export const getRatings = () => apiSpringBoot.get('/ratings');
export const getRatingsByCreator = (creatorId) => apiSpringBoot.get(`/ratings?creatorId=${creatorId}`);
export const createRating = (data) => apiSpringBoot.post('/ratings', data);
export const updateRating = (id, data) => apiSpringBoot.patch(`/ratings/${id}`, data);
export const deleteRating = (id) => apiSpringBoot.delete(`/ratings/${id}`);

export default api;

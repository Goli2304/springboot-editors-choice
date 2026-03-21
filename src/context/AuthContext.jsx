import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { getCurrentUser, getUserById, getSettings, logActivity } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [activeRole, setActiveRole] = useState(null);
    const [loading, setLoading] = useState(true);

    // Initialize auth state by checking the HttpOnly Cookie securely
    useEffect(() => {
        const checkSession = async () => {
            try {
                // If the user has a valid HttpOnly cookie, this will return their info
                const res = await getCurrentUser();
                if (res.data) {
                    const authenticatedUser = res.data;
                    setUser(authenticatedUser);
                    
                    const storedRole = sessionStorage.getItem('activeRole');
                    if (storedRole) {
                        setActiveRole(storedRole);
                    } else if (authenticatedUser.role) {
                        setActiveRole(authenticatedUser.role);
                    } else if (authenticatedUser.roles && authenticatedUser.roles.length > 0) {
                        setActiveRole(authenticatedUser.roles[0]);
                    }
                }
            } catch (err) {
                // Ignore 401s, just means the cookie isn't present
                sessionStorage.removeItem('activeRole');
            } finally {
                setLoading(false);
            }
        };

        checkSession();

        const interval = setInterval(() => {
            if (user && user.id) {
                refreshUser();
            }
        }, 15000); // Poll every 15s to check if account is disabled by admin

        return () => clearInterval(interval);
    }, [user?.id]);

    const login = async (credentials) => {
        try {
            // Send exact credentials securely over POST withCredentials
            const res = await axios.post('http://localhost:8080/api/auth/login', {
                identifier: credentials.identifier,
                password: credentials.password
            }, { withCredentials: true });

            // Spring Boot successfully validated credentials, attached a secure Set-Cookie, and returned User object
            const foundUser = res.data.user;
            
            // Validate Maintenance Mode (Requires admin privileges)
            try {
                const settingsRes = await getSettings();
                const settings = Array.isArray(settingsRes.data) ? settingsRes.data[0] : settingsRes.data;
                const maintenanceMode = settings?.maintenanceMode;

                // Robust Admin Check
                const isAdmin = foundUser.role?.toUpperCase() === 'ADMIN' ||
                    (Array.isArray(foundUser.roles) && foundUser.roles.some(r => r.toUpperCase() === 'ADMIN'));

                if (maintenanceMode && !isAdmin) {
                    return {
                        success: false,
                        status: 403,
                        message: "System is under maintenance. Please try after 24 hrs."
                    };
                }
            } catch (e) {
                console.warn("Could not fetch maintenance settings", e);
            }

            // Successfully Authenticated! The true JWT is now safely hidden in an HttpOnly cookie flag
            const defaultRole = foundUser.role?.toLowerCase() || (foundUser.roles ? foundUser.roles[0].toLowerCase() : 'creator');
            if (defaultRole) {
                sessionStorage.setItem('activeRole', defaultRole);
                setActiveRole(defaultRole);
            }

            setUser(foundUser);

            // Mock logActivity since it still uses json-server for logs
            try {
                logActivity(foundUser.id, 'LOGIN', 'USER_ACCOUNT');
            } catch (e) {}

            return { success: true };

        } catch (error) {
            console.error("Login failed:", error);
            const errBody = error.response?.data?.message || "Invalid credentials.";
            return { success: false, status: error.response?.status || 500, message: errBody };
        }
    };

    const logout = async () => {
        if (user) {
            try {
                logActivity(user.id, 'LOGOUT', 'USER_ACCOUNT');
            } catch(e) {}
        }
        
        // Command Spring Boot to explicitly destroy the active secure Cookie Session
        try {
            await axios.post('http://localhost:8080/api/auth/logout', {}, { withCredentials: true });
        } catch (e) {
            console.error("Error clearing cookie on logout", e);
        }
        
        sessionStorage.removeItem('activeRole');
        setUser(null);
        setActiveRole(null);
    };

    const switchRole = (newRole) => {
        sessionStorage.setItem('activeRole', newRole);
        setActiveRole(newRole);
    };

    const refreshUser = async () => {
        if (!user) return;

        try {
            const settingsRes = await getSettings();
            const settings = Array.isArray(settingsRes.data) ? settingsRes.data[0] : settingsRes.data;
            const maintenanceMode = settings?.maintenanceMode;

            // Robust Admin Check
            const isAdmin = user.role?.toUpperCase() === 'ADMIN' ||
                (Array.isArray(user.roles) && user.roles.some(r => r.toUpperCase() === 'ADMIN'));

            console.log(`[Auth] Maintenance Mode: ${maintenanceMode}, User Admin: ${isAdmin}`);

            // Force logout if Maintenance Mode is enabled and user is not Admin
            if (maintenanceMode && !isAdmin) {
                console.warn("System entered maintenance mode. Logging out non-admin user.");
                logout();
                return;
            }

            const res = await getCurrentUser();

            if (res.data) {
                const updatedUser = res.data;

                // If user is disabled by admin, force logout
                if (updatedUser.isEnabled === false) {
                    console.warn("User account disabled by admin. Logging out.");
                    logout();
                    return;
                }

                setUser(updatedUser); 
            } else {
                // User not found in DB (deleted by admin)
                console.warn("User record not found. Account may have been deleted by admin. Logging out.");
                logout();
            }
        } catch (err) {
            if (err.response?.status === 404) {
                console.warn("User record missing. Logging out.");
                logout();
            } else {
                console.error("Failed to refresh user auth state", err);
            }
        }
    };

    const googleLogin = async (response, role = 'creator') => {
        try {
            // Decode Google JWT
            const base64Url = response.credential.split('.')[1];
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
            const jsonPayload = decodeURIComponent(atob(base64).split('').map(function (c) {
                return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
            }).join(''));

            const googleUser = JSON.parse(jsonPayload);
            console.log("Google User Data:", googleUser);

            // POST to backend
            const res = await axios.post('http://localhost:8080/api/auth/google', {
                email: googleUser.email,
                firstName: googleUser.given_name || '',
                lastName: googleUser.family_name || '',
                name: googleUser.name,
                googleId: googleUser.sub,
                profileImage: googleUser.picture,
                role: role.toUpperCase()
            }, { withCredentials: true });

            const foundUser = res.data.user;

            // Check Maintenance Mode
            try {
                const settingsRes = await getSettings();
                const settings = Array.isArray(settingsRes.data) ? settingsRes.data[0] : settingsRes.data;
                const maintenanceMode = settings?.maintenanceMode;

                const isAdmin = foundUser.role?.toUpperCase() === 'ADMIN' ||
                    (Array.isArray(foundUser.roles) && foundUser.roles.some(r => r.toUpperCase() === 'ADMIN'));

                if (maintenanceMode && !isAdmin) {
                    return {
                        success: false,
                        message: "System is under maintenance. Please try after 24 hrs."
                    };
                }
            } catch (e) {
                console.warn("Could not fetch maintenance settings", e);
            }

            // Perform Login, token securely generated and attached via HttpOnly cookie implicitly!
            const defaultRole = foundUser.role || (foundUser.roles ? foundUser.roles[0] : 'creator');
            if (defaultRole) {
                const roleStr = typeof defaultRole === 'string' ? defaultRole.toLowerCase() : 'creator';
                sessionStorage.setItem('activeRole', roleStr);
                setActiveRole(roleStr);
            }
            setUser(foundUser);

            try {
                logActivity(foundUser.id, 'LOGIN', 'USER_ACCOUNT');
            } catch (e) {}
            
            return { success: true };
        } catch (error) {
            console.error("Google Login Failed:", error);
            const errBody = error.response?.data?.message || "Google authentication failed.";
            return { success: false, message: errBody };
        }
    };

    if (loading) return <div>Loading...</div>;

    return (
        <AuthContext.Provider value={{
            user,
            activeRole,
            switchRole,
            login,
            logout,
            refreshUser,
            googleLogin, // Export googleLogin
            isAuthenticated: !!user
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);

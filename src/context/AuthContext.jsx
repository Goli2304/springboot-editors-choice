import { createContext, useContext, useState, useEffect } from 'react';
import { getUserByEmail, getUserByEmailOrUsername, getSettings, logActivity } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [activeRole, setActiveRole] = useState(null);
    const [loading, setLoading] = useState(true);

    // Initialize auth state and setup sync polling
    useEffect(() => {
        const token = sessionStorage.getItem('token');
        const authUser = sessionStorage.getItem('authUser');
        const storedRole = sessionStorage.getItem('activeRole');

        if (token && authUser) {
            const parsedUser = JSON.parse(authUser);
            setUser(parsedUser);
            if (storedRole) {
                setActiveRole(storedRole);
            } else if (parsedUser.role) {
                setActiveRole(parsedUser.role);
            } else if (parsedUser.roles && parsedUser.roles.length > 0) {
                setActiveRole(parsedUser.roles[0]);
            }
        }
        setLoading(false);

        // Setup periodic check to ensure user still exists/is enabled
        const interval = setInterval(() => {
            if (sessionStorage.getItem('token')) {
                refreshUser();
            }
        }, 10000); // Check every 10 seconds

        return () => clearInterval(interval);
    }, []);

    const login = async (credentials) => {
        try {
            // First hit the Spring Boot Auth Endpoint
            const res = await fetch('http://localhost:8080/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    identifier: credentials.identifier,
                    password: credentials.password
                })
            });

            const data = await res.json();

            if (!res.ok) {
                // Return structured error as expected by Login.jsx
                return { success: false, status: res.status, message: data.message || "Invalid credentials." };
            }

            // Spring Boot returns { token, user }
            const foundUser = data.user;
            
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

            // Successfully Authenticated: Save User State
            sessionStorage.setItem('token', data.token); // Save real JWT token
            sessionStorage.setItem('authUser', JSON.stringify(foundUser));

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
            return { success: false, status: 500, message: "Internal server error. Cannot connect to backend." };
        }
    };

    const logout = () => {
        if (user) {
            logActivity(user.id, 'LOGOUT', 'USER_ACCOUNT');
        }
        sessionStorage.removeItem('token');
        sessionStorage.removeItem('authUser');
        sessionStorage.removeItem('activeRole');
        setUser(null);
        setActiveRole(null);
    };

    const switchRole = (newRole) => {
        sessionStorage.setItem('activeRole', newRole);
        setActiveRole(newRole);
    };

    const refreshUser = async () => {
        const authUser = sessionStorage.getItem('authUser');
        if (!authUser) return;

        try {
            const settingsRes = await getSettings();
            const settings = Array.isArray(settingsRes.data) ? settingsRes.data[0] : settingsRes.data;
            const maintenanceMode = settings?.maintenanceMode;

            const currentUser = JSON.parse(authUser);

            // Robust Admin Check
            const isAdmin = currentUser.role?.toUpperCase() === 'ADMIN' ||
                (Array.isArray(currentUser.roles) && currentUser.roles.some(r => r.toUpperCase() === 'ADMIN'));

            console.log(`[Auth] Maintenance Mode: ${maintenanceMode}, User Admin: ${isAdmin}`);

            // Force logout if Maintenance Mode is enabled and user is not Admin
            if (maintenanceMode && !isAdmin) {
                console.warn("System entered maintenance mode. Logging out non-admin user.");
                logout();
                return;
            }

            const res = await getUserByEmail(currentUser.email);

            if (res.data.length > 0) {
                const updatedUser = res.data[0];

                // If user is disabled by admin, force logout
                if (updatedUser.isEnabled === false) {
                    console.warn("User account disabled by admin. Logging out.");
                    logout();
                    return;
                }

                const { password, ...userWithoutPassword } = updatedUser;
                sessionStorage.setItem('authUser', JSON.stringify(userWithoutPassword));
                setUser(userWithoutPassword);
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
            const res = await fetch('http://localhost:8080/api/auth/google', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email: googleUser.email,
                    firstName: googleUser.given_name || '',
                    lastName: googleUser.family_name || '',
                    name: googleUser.name,
                    googleId: googleUser.sub,
                    profileImage: googleUser.picture,
                    role: role.toUpperCase()
                })
            });

            const data = await res.json();

            if (!res.ok) {
                return { success: false, status: res.status, message: data.message || "Google authentication failed." };
            }

            const foundUser = data.user;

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

            // Perform Login
            sessionStorage.setItem('token', data.token); // Save real JWT token
            sessionStorage.setItem('authUser', JSON.stringify(foundUser));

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
            return { success: false, message: "Google authentication failed." };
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

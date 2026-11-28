import { createContext, useContext, useState } from "react";
import MyAxios from "../MyAxios";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(null);

    const login = async (email, password) => {
        const response = await MyAxios.post("/login", {
            email,
            password,
        });

        setUser(response.data.user);

        return response.data;
    };

    const logout = async () => {
        await MyAxios.post("/logout");

        setUser(null);
    };

    return (
         <AuthContext.Provider
            value={{
                user,
                setUser,
                login,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    return useContext(AuthContext);
};
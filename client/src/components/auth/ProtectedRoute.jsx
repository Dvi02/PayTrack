import { Navigate, Outlet } from 'react-router-dom';
import { clearSession, isTokenExpired } from '../../utils/authSession';

const ProtectedRoute = () => {
    const token = localStorage.getItem('token');

    if (!token || isTokenExpired(token)) {
        clearSession();
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
};

export default ProtectedRoute;
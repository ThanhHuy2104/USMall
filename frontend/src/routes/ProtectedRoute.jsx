import {
    Navigate,
    Outlet,
    useLocation
} from 'react-router-dom';

import { useAuth } from '../hooks/useAuth.js';

import ErrorPage from '../pages/ErrorPage.jsx';

export default function ProtectedRoute({
    allowedRoles
}) {
    const {
        user,
        isAuthenticated,
        isLoading
    } = useAuth();

    const location = useLocation();

    if (isLoading) {
        return (
            <div className="py-12 text-center text-zinc-500">
                Đang kiểm tra quyền truy cập...
            </div>
        );
    }

    if (!isAuthenticated) {
        return (
            <Navigate
                to="/signin"
                state={{
                    from:
                        location.pathname +
                        location.search
                }}
                replace
            />
        );
    }

    if (
        allowedRoles &&
        !allowedRoles.includes(user.role)
    ) {
        return (
            <ErrorPage
                type="forbidden"
                description="Tài khoản của bạn không có quyền truy cập trang này."
            />
        );
    }

    return <Outlet />;
}
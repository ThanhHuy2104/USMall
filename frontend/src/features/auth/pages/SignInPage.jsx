import { useState } from 'react';

import {
    Link,
    Navigate,
    useLocation,
    useNavigate
} from 'react-router-dom';

import { toast } from 'sonner';

import { useAuth } from '../../../hooks/useAuth.js';

export default function SignInPage() {
    const {
        SignIn,
        isAuthenticated,
        isLoading
    } = useAuth();

    const navigate = useNavigate();
    const location = useLocation();

    const [form, setForm] = useState({
        email: '',
        password: ''
    });

    const [submitting, setSubmitting] =
        useState(false);

    const [error, setError] = useState('');

    const [showPassword, setShowPassword] =
        useState(false);

    const destination =
        location.state?.from || '/';

    const safeDestination =
        typeof destination === 'string' &&
        destination.startsWith('/') &&
        !destination.startsWith('//')
            ? destination
            : '/';

    function handleChange(event) {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));

        setError('');
    }

    async function handleSubmit(event) {
        event.preventDefault();

        if (submitting) {
            return;
        }

        if (
            !form.email.trim() ||
            !form.password
        ) {
            setError(
                'Vui lòng nhập đầy đủ email và mật khẩu.'
            );
            return;
        }

        setSubmitting(true);
        setError('');

        try {
            await SignIn({
                email: form.email.trim(),
                password: form.password
            });

            toast.success(
                'Đăng nhập thành công!'
            );

            navigate(safeDestination, {
                replace: true
            });
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Không thể đăng nhập. Vui lòng thử lại.'
            );
        } finally {
            setSubmitting(false);
        }
    }

    if (isLoading) {
        return (
            <p className="py-12 text-center text-zinc-500">
                Đang kiểm tra phiên đăng nhập...
            </p>
        );
    }

    if (isAuthenticated) {
        return (
            <Navigate
                to={safeDestination}
                replace
            />
        );
    }

    return (
        <section className="flex justify-center py-8 sm:py-14">
            <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm">

                <div className="mb-8 text-center">
                    <Link
                        to="/"
                        className="text-2xl font-bold text-[#1859bd]"
                    >
                        USMall
                    </Link>

                    <h1 className="mt-5 text-2xl font-bold">
                        Đăng nhập
                    </h1>

                    <p className="mt-2 text-sm text-zinc-500">
                        Đăng nhập để tiếp tục mua sắm.
                    </p>
                </div>

                {error && (
                    <div
                        role="alert"
                        className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                    >
                        {error}
                    </div>
                )}

                <form
                    onSubmit={handleSubmit}
                    className="space-y-5"
                >
                    <div>
                        <label
                            htmlFor="email"
                            className="mb-2 block text-sm font-medium"
                        >
                            Email
                        </label>

                        <input
                            id="email"
                            type="email"
                            name="email"
                            value={form.email}
                            onChange={handleChange}
                            autoComplete="email"
                            maxLength={254}
                            required
                            disabled={submitting}
                            placeholder="example@email.com"
                            className="w-full rounded-lg border border-zinc-300 px-4 py-3 text-sm outline-none focus:border-[#1859bd] focus:ring-2 focus:ring-blue-100"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="password"
                            className="mb-2 block text-sm font-medium"
                        >
                            Mật khẩu
                        </label>

                        <div className="flex rounded-lg border border-zinc-300 focus-within:border-[#1859bd] focus-within:ring-2 focus-within:ring-blue-100">

                            <input
                                id="password"
                                type={
                                    showPassword
                                        ? 'text'
                                        : 'password'
                                }
                                name="password"
                                value={form.password}
                                onChange={handleChange}
                                autoComplete="current-password"
                                required
                                disabled={submitting}
                                placeholder="Nhập mật khẩu"
                                className="min-w-0 flex-1 rounded-lg px-4 py-3 text-sm outline-none"
                            />

                            <button
                                type="button"
                                onClick={() =>
                                    setShowPassword(
                                        (previous) => !previous
                                    )
                                }
                                className="px-3 text-xs font-medium text-[#1859bd]"
                            >
                                {showPassword
                                    ? 'Ẩn'
                                    : 'Hiện'}
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full rounded-lg bg-[#203f91] px-5 py-3 font-semibold text-white hover:bg-[#193477] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {submitting
                            ? 'Đang đăng nhập...'
                            : 'Đăng nhập'}
                    </button>
                </form>

                <p className="mt-6 text-center text-sm text-zinc-600">
                    Chưa có tài khoản?{' '}

                    <Link
                        to="/signup"
                        className="font-semibold text-[#1859bd] hover:underline"
                    >
                        Đăng ký ngay
                    </Link>
                </p>
            </div>
        </section>
    );
}
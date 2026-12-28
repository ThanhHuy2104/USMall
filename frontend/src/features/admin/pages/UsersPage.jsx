import {
    useEffect,
    useState
} from 'react';

import api from '../../../services/api.js';

export default function UsersPage() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [reload, setReload] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        async function loadUsers() {
            setLoading(true);
            setError('');

            try {
                const { data } = await api.get(
                    '/users',
                    {
                        signal: controller.signal
                    }
                );

                if (!controller.signal.aborted) {
                    setUsers(data.users);
                }
            } catch (err) {
                if (!controller.signal.aborted) {
                    setError(
                        err.response?.data?.message ||
                        'Không thể tải danh sách người dùng.'
                    );
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        loadUsers();

        return () => controller.abort();
    }, [reload]);

    const keyword = search.trim().toLowerCase();

    const filteredUsers = users.filter(
        (user) =>
            user.fullName.toLowerCase()
                .includes(keyword) ||
            user.email.toLowerCase()
                .includes(keyword)
    );

    return (
        <section className="space-y-6">

            <div className="flex flex-wrap items-center justify-between gap-4">

                <div>
                    <h1 className="text-2xl font-bold">
                        Quản lý người dùng
                    </h1>

                    <p className="mt-1 text-sm text-zinc-500">
                        Danh sách tài khoản trong hệ thống USMall.
                    </p>
                </div>

                <button
                    onClick={() =>
                        setReload((value) => value + 1)
                    }
                    disabled={loading}
                    className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium hover:bg-zinc-50 disabled:opacity-50"
                >
                    Làm mới
                </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

                <div className="rounded-xl border border-zinc-200 p-5">
                    <p className="text-sm text-zinc-500">
                        Tổng tài khoản
                    </p>

                    <p className="mt-2 text-2xl font-bold">
                        {users.length}
                    </p>
                </div>

                <div className="rounded-xl border border-zinc-200 p-5">
                    <p className="text-sm text-zinc-500">
                        Người dùng
                    </p>

                    <p className="mt-2 text-2xl font-bold">
                        {
                            users.filter(
                                (user) => user.role === 'USER'
                            ).length
                        }
                    </p>
                </div>

                <div className="rounded-xl border border-zinc-200 p-5">
                    <p className="text-sm text-zinc-500">
                        Quản trị viên
                    </p>

                    <p className="mt-2 text-2xl font-bold">
                        {
                            users.filter(
                                (user) => user.role === 'ADMIN'
                            ).length
                        }
                    </p>
                </div>
            </div>

            <input
                value={search}
                onChange={(event) =>
                    setSearch(event.target.value)
                }
                placeholder="Tìm theo tên hoặc email..."
                className="w-full max-w-md rounded-lg border border-zinc-300 px-4 py-3 text-sm outline-none focus:border-[#1859bd]"
            />

            {loading && (
                <div className="py-10 text-center text-zinc-500">
                    Đang tải dữ liệu...
                </div>
            )}

            {!loading && error && (
                <div
                    role="alert"
                    className="rounded-lg bg-red-50 p-4 text-red-700"
                >
                    {error}
                </div>
            )}

            {!loading && !error && (
                <div className="overflow-x-auto rounded-xl border border-zinc-200">
                    <table className="w-full text-left text-sm">

                        <thead className="bg-zinc-50">
                            <tr>
                                <th className="px-5 py-4">ID</th>
                                <th className="px-5 py-4">Họ tên</th>
                                <th className="px-5 py-4">Email</th>
                                <th className="px-5 py-4">Vai trò</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredUsers.map((user) => (
                                <tr
                                    key={user.id}
                                    className="border-t border-zinc-100 hover:bg-zinc-50"
                                >
                                    <td className="px-5 py-4">
                                        {user.id}
                                    </td>

                                    <td className="px-5 py-4 font-medium">
                                        {user.fullName}
                                    </td>

                                    <td className="px-5 py-4">
                                        {user.email}
                                    </td>

                                    <td className="px-5 py-4">
                                        <span
                                            className={
                                                user.role === 'ADMIN'
                                                    ? 'rounded-full bg-purple-100 px-3 py-1 text-xs font-medium text-purple-700'
                                                    : 'rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700'
                                            }
                                        >
                                            {user.role}
                                        </span>
                                    </td>
                                </tr>
                            ))}

                            {filteredUsers.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={4}
                                        className="py-12 text-center text-zinc-500"
                                    >
                                        Không tìm thấy người dùng.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    );
}